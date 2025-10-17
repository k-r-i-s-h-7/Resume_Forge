from app.middleware import rate_limiter_dependency
from fastapi import APIRouter, Form, Depends, UploadFile, File, HTTPException, WebSocket, WebSocketDisconnect, WebSocketException
from fastapi.responses import JSONResponse
from app.config import config, get_logger, setup_logging
from app.classes import ConnectionManager, InterviewSessions, ResumeProcessor, Reviewer
from app.utils import Prompts, insert_resume
import time
from asyncio import timeout
import io
import httpx
from groq import AsyncGroq
from langchain_cerebras import ChatCerebras
import traceback
from pydantic import BaseModel

setup_logging()
logger = get_logger(__name__)



session_manager = InterviewSessions(ttl=1800)
manager = ConnectionManager()
router = APIRouter(tags=["interview"])

groq_client = AsyncGroq(api_key=config.GROQ_API_KEY)

model_speed = ChatCerebras(
    model="llama-3.3-70b",
    api_key=config.CEREBRAS_API_KEY,
    temperature=0.2,
    max_tokens=60)

chain_speed = Prompts.interview_prompt_base | model_speed

reviewer = Reviewer()

@router.post("/upload_resume")
async def upload_resume(
    session_id:str= Form(...),
    resume:UploadFile=File(...),
    resp = Depends(rate_limiter_dependency)
    ):
    user = resp["user"]
    user_id = user["sub"]
    session_user = await session_manager.get_session_user_id(session_id)
    if session_user!=user_id:
        raise HTTPException(403, "Not authorized to access this session")
    file_bytes = await resume.read()
    await resume.close()

    if len(file_bytes) > config.MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Maximum allowed size is 2MB.")

    
    if resume.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are allowed.")
    resume_processor = ResumeProcessor()
    text = await resume_processor.process_resume(file_bytes)
    await session_manager.add_resume(session_id=session_id,resume=text)


@router.post("/upload_desc")
async def upload_desc(
    session_id:str= Form(...),
    job_desc:str=Form(...),
    resp = Depends(rate_limiter_dependency)
    ):
    user = resp["user"]
    user_id = user["sub"]
    session_user = await session_manager.get_session_user_id(session_id)
    if session_user!=user_id:
        raise HTTPException(403, "Not authorized to access this session")
    await session_manager.add_jobdescription(session_id=session_id,job_desc=job_desc) 


@router.post("/get_remaining_sessions")
async def remain_sessions(
    resp = Depends(rate_limiter_dependency)
):
    remain = resp["meta"]
    remaining_sessions = remain["remaining"]
    return JSONResponse({"remaining":remaining_sessions})

@router.post("/create_session")
async def create_session(
    user_id:str=Form(...),
    resp = Depends(rate_limiter_dependency)
    ):
    user = resp["user"]
    user_id_jwt = user["sub"]
    remain = resp["meta"]
    remaining_amount = remain["remaining"]
    session_id = await session_manager.create_session(user_id=user_id_jwt)
    return JSONResponse({"session_id":session_id,"remaining":remaining_amount})

@router.websocket("/interview/{session_id}")
async def websocket_interview(
    websocket: WebSocket, 
    session_id: str,
    ):
    await manager.connect(session_id, websocket)
    
    try:
        while True:
            try:
                data = await websocket.receive_bytes()
            except WebSocketDisconnect:
                await manager.disconnect(session_id)
                break
            except Exception as e:
                logger.exception(f"Error in WebSocket loop: {e}")
                await websocket.close()
                break
            finally:
                await manager.disconnect(session_id)

            start_time = time.perf_counter()
            processed_audio = await process_audio_data(session_id, data)
            end_time = time.perf_counter()

            logger.info(f"[TIME] Total Time -> {end_time - start_time:.3f}s")

            await manager.send_to_client(session_id, processed_audio["audio"])

    except WebSocketDisconnect:
        await manager.disconnect(session_id)

async def process_audio_data(session_id,audio_data):
    timings = {}
    start_time = time.perf_counter()

    try:

        audio_file = io.BytesIO(audio_data)
        audio_file.name = "audio.mp3"
        
        t1 = time.perf_counter()
        async with timeout(30):

            transcription = await groq_client.audio.transcriptions.create(
                file=audio_file, 
                model="whisper-large-v3-turbo", 
                timeout=httpx.Timeout(10.0)
                )
        text = transcription.text
        
        t2 = time.perf_counter()
        timings["transcription"] = t2 - t1
        logger.info(f"Transcription time:{timings['transcription']}")
        # logger.info(transcribed_text)
        
        logger.info(f"The text is:{text}")
        t3 = time.perf_counter()
        data = await session_manager.get_session(session_id=session_id)
        # logger.info(data)
        resume = data["resume"]
        history=data["conversation_history"]
        desc = data["job_description"]
        async with timeout(30):
            res = await chain_speed.ainvoke({
                "last_text": text,
                "history": history,
                "resume": resume,
                "desc": desc
            })
        t4 = time.perf_counter()
        timings["response_generation"] = t4 - t3
        logger.info(f"Response time:{timings['response_generation']}")

        # logger.info(res)

        response_text = res.content
        # logger.info(f"LLM Response:{res.content}")
        
        await session_manager.append_conversation(session_id=session_id,role="candidate",message=text)
        await session_manager.append_conversation(session_id=session_id,role="interviewer",message=response_text)

        # audio_buffer = io.BytesIO()
        
        t5=time.perf_counter()
        async with timeout(30):
            response = await groq_client.audio.speech.create(
                model="playai-tts",
                voice="Quinn-PlayAI",
                input=response_text,
                response_format="mp3",
                timeout=httpx.Timeout(10)
            )

        t6 = time.perf_counter()
        tts_time = t6-t5
        logger.info(f"[TIME]:TTS time - {tts_time}")
        return {"text": text, "audio": await response.read()}

    except Exception as e:
        # logger.exception(f"Error: {str(e.with_traceback(None))}")
        logger.exception(traceback.format_exc())
        return {"text": "Error occurred", "audio": audio_data}
    

@router.post("/end_session")
async def end_session(
    session_id:str=Form(...), 
    user_id:str=Form(...),
    resp:dict = Depends(rate_limiter_dependency)
    ):
    user = resp["user"]
    user_id = user["sub"]
    session_user = await session_manager.get_session_user_id(session_id)
    if session_user!=user_id:
        raise HTTPException(403, "Not authorized to access this session")
    data = await session_manager.get_session(session_id=session_id)
    # logger.info(data)
    review = await reviewer.get_review(data)
    await reviewer.store_DB(user_id=user_id,session_id=session_id)
    insert_resume(user_id=user_id,resume_text=data.get("resume"))
    return JSONResponse(review)


class SessionDeleteRequest(BaseModel):
    session_id: str



@router.post("/delete_session")
async def del_session(req: SessionDeleteRequest):
    session_manager.delete_session(session_id=req.session_id)
