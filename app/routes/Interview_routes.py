
from fastapi import APIRouter, Form, Depends, UploadFile, File, HTTPException, WebSocket, WebSocketDisconnect, WebSocketException 
from app.database import fetch_review_by_session_id, fetch_reviews_by_user_id, insert_interview_session, fetch_interview_session , insert_resume 
from app.classes import ConnectionManager, InterviewSessions, ResumeProcessor, Reviewer, ResumeChecker 
from app.middleware import rate_limiter_dependency, verify_jwt_token  
from app.config import config, get_logger, setup_logging 
from app.utils import Prompts 
from fastapi.responses import JSONResponse 
from langchain_cerebras import ChatCerebras 
from datetime import datetime
from groq import AsyncGroq
from langchain_groq import ChatGroq
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_anthropic import ChatAnthropic
from asyncio import timeout
import asyncio
import httpx
import time
import io
import traceback
from pydantic import BaseModel
import json


logger = get_logger(__name__)

session_manager = InterviewSessions(ttl=1800)
manager = ConnectionManager()
router = APIRouter(tags=["interview"])

groq_client = AsyncGroq(api_key=config.GROQ_API_KEY)

model_2 = ChatGroq(
    model="openai/gpt-oss-120b",
    api_key=config.GROQ_API_KEY,
    temperature=0.95
)
model_smart = ChatGoogleGenerativeAI(
    model="gemini-3-flash-preview",
    api_key = config.GEMINI_API_KEY,
    temperature=0.8
)
model_claude = ChatAnthropic(
    model = "claude-haiku-4-5",
    api_key = config.CLAUDE_API_KEY,
    temperature=0.8
)
model_speed = ChatCerebras(
    model="gpt-oss-120b",
    api_key=config.CEREBRAS_API_KEY,
    temperature=0.8
    )

# llama-3.3-70b
chain_2 = Prompts.interview_prompt_base | model_2
chain_speed = Prompts.interview_prompt_base | model_2
chain_smart = Prompts.interview_prompt_base | model_smart
chain_claude = Prompts.interview_prompt_base | model_claude
reviewer = Reviewer()

@router.post("/upload_resume")
async def upload_resume(
    session_id:str= Form(...),
    resume:UploadFile=File(...),
    resp = Depends(rate_limiter_dependency)
    ):
    try:
        user = resp["user"]
        # logger.info(f"\n==========\nUser ID is: {user}\n=============")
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
    except Exception as e:
        logger.exception("Error occured:{e}",exc_info=True)
        raise HTTPException(status_code=500,detail="Internal server error")

@router.post("/use_resume")
async def use_previous_resume(
    session_id:str = Form(...),
    resume_text:str = Form(...),
    resp = Depends(rate_limiter_dependency)
    ):
    try:
        user = resp["user"]
        # logger.info(f"\n==========\nUser ID is: {user}\n=============")
        user_id = user["sub"]
        session_user = await session_manager.get_session_user_id(session_id)
        if session_user!=user_id:
            raise HTTPException(403, "Not authorized to access this session")
        await session_manager.add_resume(session_id=session_id,resume=resume_text)
    except:
        logger.exception("Error occured:{e}",exc_info=True)
        raise HTTPException(status_code=500,detail="Internal server error")
        
@router.post("/upload_desc")
async def upload_desc(
    session_id:str= Form(...),
    job_desc:str=Form(...),
    resp = Depends(rate_limiter_dependency)
    ):
    try:
        user = resp["user"]
        user_id = user["sub"]
        session_user = await session_manager.get_session_user_id(session_id)
        if session_user!=user_id:
            raise HTTPException(403, "Not authorized to access this session")
        if len(job_desc)>2000:
            raise HTTPException(400,"Job description too large")
        await session_manager.add_jobdescription(session_id=session_id,job_desc=job_desc) 
    except:
        return JSONResponse(
            status_code=500,
            content = {"detail":"Internal server error"}
        )


@router.post("/get_remaining_sessions")
async def remain_sessions(
    resp = Depends(rate_limiter_dependency)
):
    try:
        remain = resp["meta"]
        remaining_sessions = remain["remaining"]
        return JSONResponse({"remaining":remaining_sessions})
    except Exception as e:
        logger.exception("Error occured:{e}",exc_info=True)
        raise HTTPException(status_code=500,detail="Internal server error")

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
        # Start a 15-minute (900 seconds) timeout context
        async with timeout(900):  # 900 seconds = 15 minutes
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

                start_time = time.perf_counter()
                processed_audio = await process_audio_data(session_id, data)
                end_time = time.perf_counter()
                if processed_audio["text"]=="Completed":
                    response = {
                        "type":"Session_Complete"
                    }
                    await websocket.send_json(response)

                    await websocket.close()
                    await manager.disconnect(session_id=session_id)
                    break
                logger.info(f"[TIME] Total Time -> {end_time - start_time:.3f}s")
                await manager.send_to_client(session_id, processed_audio["audio"])

    except asyncio.TimeoutError:
        # Triggered automatically after 15 minutes
        logger.info(f"[TIMEOUT] Session {session_id} disconnected after 15 minutes.")
        await websocket.close()
        await manager.disconnect(session_id)

    except WebSocketDisconnect:
        await manager.disconnect(session_id)



# ==========  Interviewer Routes ============

# @router.websocket("/resume_analysis")
# async def websocket_endpoint(
#     websocket: WebSocket,
#     session_id:str
#     ):
#     await manager.connect(session_id,  websocket=WebSocket)
    
    
#     try:
        
#         user_msg = await websocket.receive_text()
#         msg = json.loads(user_msg)
#         content = msg.get("content")
#         await resume_builder.get_response(content)
#     except Exception as e:
#         print(f"WebSocket error: {type(e).__name__}: {e}")
#         traceback.print_exc()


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
            res = await chain_claude.ainvoke({
                "last_text": text,
                "history": history,
                "resume": resume,
                "desc": desc
            })
        t4 = time.perf_counter()
        timings["response_generation"] = t4 - t3
        logger.info(f"Response time:{timings['response_generation']}")

        logger.info(f"The LLM Response is:{res}")

        response_text = res.content
        # logger.info(f"LLM Response:{res.content}")
        if not response_text:
            return {"text":"Completed","audio":None}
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
    try:
        user = resp["user"]
        user_id_actual = user["sub"]
        session_user = await session_manager.get_session_user_id(session_id)
        if not session_user:
            return JSONResponse(
                status_code=404,
                content={"detail":"Session time is over, cannot get review now"}
            )
        if session_user!=user_id_actual:
            raise HTTPException(403, "Not authorized to access this session")
        
        review = await fetch_review_by_session_id(session_id=session_id)
        if not review:

            data = await session_manager.get_session(session_id=session_id)
            
            review = await reviewer.create_review(data)
            await reviewer.store_DB(user_id=user_id_actual,session_id=session_id,review=review)

            await insert_resume(user_id=user_id_actual,resume_text=data.get("resume"))
            if data:
                await insert_interview_session(
                    session_id=session_id,
                    user_id=user_id_actual,
                    meta={
                        "resume": data.get("resume", ""),
                        "job_description": data.get("job_description", ""),
                        "created_at": datetime.now().isoformat()
                    },
                    conversation_history=data["conversation_history"]
                )

        return JSONResponse(review)
        
    except Exception as e:
        logger.error(f"Error :{e}",exc_info=True)
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error"}
        )

class GetReviews(BaseModel):
    user_id:str

@router.post("/get_reviews")
async def get_reviews(
    request:GetReviews,
    # resp:dict = Depends(verify_jwt_token)
):
    user_id = request.user_id
    reviews = await fetch_reviews_by_user_id(user_id=user_id)
    return JSONResponse(
        reviews
    )

class GetConversation(BaseModel):
    session_id:str

@router.post("/get_conversation")
async def get_conversation(
    request:GetConversation
):
    data = await fetch_interview_session(session_id=request.session_id)
    return JSONResponse(data)

class SessionDeleteRequest(BaseModel):
    session_id: str




@router.post("/delete_session")
async def del_session(req: SessionDeleteRequest):
    await session_manager.delete_session(session_id=req.session_id)
