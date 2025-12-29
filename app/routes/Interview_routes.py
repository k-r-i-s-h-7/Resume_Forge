
import io
import traceback
from fastapi import APIRouter, Form, Depends, UploadFile, File, HTTPException, WebSocket, WebSocketDisconnect
import httpx 
from app.database import fetch_reviews_by_user_id, fetch_interview_session , get_latest_resume
from app.classes import  InterviewSessions, ResumeProcessor, Reviewer 
from app.database.Interview import fetch_review_by_session_id, insert_interview_session, insert_resume
from app.middleware import rate_limiter_dependency  
from app.config import config, get_logger 
from app.utils import Prompts 
from fastapi.responses import JSONResponse 
from langchain_cerebras import ChatCerebras 
from groq import AsyncGroq
from langchain_groq import ChatGroq
from langchain_google_genai import ChatGoogleGenerativeAI
from app.utils import Interviewer
from langchain_anthropic import ChatAnthropic
from asyncio import timeout
import asyncio
from datetime import datetime
import time
from pydantic import BaseModel
from app.classes.ConnectionManager import ConnectionManager


# from app.utils.Audio_processing import process_audio_data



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
    temperature=0.8,
    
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
audio_handler = Interviewer()
# from fastapi import UploadFile, File, Form, Depends, HTTPException

@router.post("/upload_resume")
async def upload_resume(
    session_id: str = Form(...),
    resume: UploadFile = File(...),
    resp=Depends(rate_limiter_dependency)
):
    try:
        
        user = resp["user"]
        user_id = user["sub"]

        session_user = await session_manager.get_session_user_id(session_id)
        if session_user != user_id:
            raise HTTPException(status_code=403, detail="Not authorized to access this session")

        file_bytes = await resume.read()
        await resume.close()

        if len(file_bytes) > config.MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail="File too large. Maximum allowed size is 2MB."
            )

        if resume.content_type != "application/pdf":
            raise HTTPException(
                status_code=400,
                detail="Only PDF files are allowed."
            )

        resume_processor = ResumeProcessor()
        resume_text = await resume_processor.process_resume(file_bytes)

        await insert_resume(
            user_id=user_id,
            resume_text=resume_text,
            resume_file_bytes=file_bytes,
            resume_filename=resume.filename
        )
        # latest_resume = await get_latest_resume(user_id)

        # Optional: attach resume text to session
        await session_manager.add_resume(
            session_id=session_id,
            resume=resume_text
        )

    except HTTPException:
        raise

    except Exception:
        logger.exception("Error occurred while uploading resume")
        raise HTTPException(
            status_code=500,
            detail="Internal server error"
        )

@router.get("/resume")
async def get_latest_resume_endpoint(
    session_id: str,
    resp=Depends(rate_limiter_dependency)
):
    try:
        user = resp["user"]
        user_id = user["sub"]

        session_user = await session_manager.get_session_user_id(session_id)
        if session_user != user_id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized to access this session"
            )
        resume = await get_latest_resume(user_id)

        if not resume:
            raise HTTPException(
                status_code=404,
                detail="No resume found for this user"
            )

        await session_manager.cache_resume(
            session_id=session_id,
            resid=resume["res_id"],
            
            resume=resume["resume_text"]
        )
        # logger.info(f"Resume retrieved : {resume}")
        response = {
            "res_id": resume["res_id"],
            "resume_url":resume["signed_url"]
        }
        logger.info(f"Response sent : {response}")
        return response
    except HTTPException:
        raise
    except Exception:
        logger.exception("Error occurred while fetching latest resume")
        raise HTTPException(
            status_code=500,
            detail="Internal server error"
        )


@router.post("/use_resume")
async def use_previous_resume(
    session_id:str = Form(...),
    res_id:str = Form(...),
    # resume_text:str = Form(...),
    resp = Depends(rate_limiter_dependency)
    ):
    try:
        user = resp["user"]
        # logger.info(f"\n==========\nUser ID is: {user}\n=============")
        user_id = user["sub"]
        session_user = await session_manager.get_session_user_id(session_id)
        if session_user!=user_id:
            raise HTTPException(403, "Not authorized to access this session")
        data = await session_manager.get_cache_resume(session_id,res_id)
        await session_manager.add_resume(session_id=session_id,resume=data)
    except Exception as e:
        logger.exception(f"Error occured:{e}",exc_info=True)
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
    except Exception as e:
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
    text = "Hello, Good morning"
    await audio_handler.store_redis(session_id=session_id,response=text,text=" - ")
    response = await audio_handler.generate_audio(session_id=session_id,text=text)
    response = await response.read()
    await manager.send_to_client(session_id, response)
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
                processed_audio = await audio_handler.process_audio_data(session_id, data)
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

            # await insert_resume(user_id=user_id_actual,resume_text=data.get("resume"))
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


@router.get("/user-summary")
async  def get_summary():
    pass
