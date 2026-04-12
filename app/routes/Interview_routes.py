
from fastapi import APIRouter, Form, Depends, UploadFile, File, HTTPException, WebSocket, WebSocketDisconnect
from app.database import get_latest_resume
from app.classes import  InterviewSessions, ResumeProcessor, Reviewer , SpeechAnalyzer
from app.database.Interview import fetch_review_by_session_id, insert_interview_session, insert_resume
from app.middleware import rate_limiter_dependency  
from app.middleware.rate_limiter import is_request_allowed
from app.database import redis_manager
from app.config import config, get_logger 
from fastapi.responses import JSONResponse 
from app.classes import Interviewer
from asyncio import timeout
import asyncio
from datetime import datetime
import time
from pydantic import BaseModel
from app.classes.ConnectionManager import ConnectionManager
import librosa

# from app.utils.Audio_processing import process_audio_data



logger = get_logger(__name__)

session_manager = InterviewSessions(ttl=1800)
manager = ConnectionManager()
router = APIRouter(tags=["interview"])
analyzer = SpeechAnalyzer()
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
        resume_text:str = await resume_processor.process_resume(file=file_bytes)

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
    session_id: str = None,
    resp=Depends(rate_limiter_dependency)
):
    try:
        user = resp["user"]
        user_id = user["sub"]

        # If session_id is provided, validate access to that session
        if session_id:
            session_user = await session_manager.get_session_user_id(session_id)
            if session_user != user_id:
                raise HTTPException(
                    status_code=403,
                    detail="Not authorized to access this session"
                )

        # Fetch the user's own resume (JWT-protected)
        resume = await get_latest_resume(user_id)

        if not resume:
            raise HTTPException(
                status_code=404,
                detail="No resume found for this user"
            )

        # Cache resume if session_id is provided
        if session_id:
            await session_manager.cache_resume(
                session_id=session_id,
                resid=resume["res_id"],
                resume=resume["resume_text"]
            )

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
    interview_type:str=Form(default="technical"),
    resp = Depends(rate_limiter_dependency)
    ):
    user = resp["user"]
    user_id_jwt = user["sub"]
    remain = resp["meta"]
    remaining_amount = remain["remaining"]
    session_id = await session_manager.create_session(user_id=user_id_jwt, interview_type=interview_type)
    return JSONResponse({"session_id":session_id,"remaining":remaining_amount})

@router.websocket("/interview/{session_id}")
async def websocket_interview(
    websocket: WebSocket, 
    session_id: str,
):
    await manager.connect(session_id, websocket)

    # Retrieve authenticated user identity from the WebSocket state (set during auth handshake)
    ws_user = getattr(websocket.state, "user", None)
    if not ws_user:
        await websocket.close(code=4401)
        return
    user_id = ws_user["sub"]

    # Fetch tier rate limits from Redis cache (avoids DB hit inside the loop)
    redis_client = redis_manager.get_client()
    import json as _json
    tier_info = None
    try:
        tier_raw = await redis_client.get(f"user_tier:{user_id}")
        if tier_raw:
            tier_info = _json.loads(tier_raw)
    except Exception:
        pass
    if not tier_info:
        from app.database.User import fetch_user_tier_info
        tier_info = await fetch_user_tier_info(user_id)

    # Per-session budget limits for audio turns (applied within the WebSocket loop)
    AUDIO_TURNS_ENDPOINT = "websocket_audio_turns"
    ws_rate_limits = dict(tier_info.get("rate_limits", {}))
    # Override with a strict per-session audio chunk limit if not already defined
    if AUDIO_TURNS_ENDPOINT not in ws_rate_limits:
        tier_name = tier_info.get("tier_name", "free")
        ws_rate_limits[AUDIO_TURNS_ENDPOINT] = {
            "free":       {"requests": 30,  "window": 900},
            "pro":        {"requests": 150, "window": 900},
            "enterprise": {"requests": 500, "window": 900},
        }.get(tier_name, {"requests": 30, "window": 900})

    await audio_handler.send_first(session_id=session_id, manager=manager)
    try:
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

                # --- Per-chunk rate limit gate ---
                allowed, meta = await is_request_allowed(
                    redis_client, user_id, AUDIO_TURNS_ENDPOINT, ws_rate_limits
                )
                if not allowed:
                    reset_time = meta.get("reset_time", "")
                    logger.warning(f"[WS RATE LIMIT] User {user_id} exceeded audio turn limit. Disconnecting.")
                    try:
                        import json as _j
                        await websocket.send_text(_j.dumps({
                            "type": "error",
                            "message": "Rate limit exceeded. Please wait or upgrade your plan.",
                            "reset_time": reset_time
                        }))
                    except Exception:
                        pass
                    await websocket.close(code=1008)  # 1008 = Policy Violation
                    await manager.disconnect(session_id)
                    break

                start_time = time.perf_counter()
                processed_audio = await audio_handler.process_audio_data(session_id, data, manager)
                end_time = time.perf_counter()
                logger.info(f"Total time taken : {end_time - start_time}")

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
            review_obj = await reviewer.create_review(data, resp["advanced"])
            if isinstance(review_obj,BaseModel):
                review_obj= review_obj.model_dump()
            await reviewer.store_DB(user_id=user_id_actual,session_id=session_id,review=review_obj)

            if data:
                from app.database.Interview import fetch_interview_session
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
            review_json = review_obj
            review_json["Job"] = data.get("job_description", "")
        else:
            review_json = review[0] if isinstance(review, list) else review
            advanced_data = review_json.pop("advanced_data", None)
            if advanced_data:
                for key in ["Current_readiness", "Job_readiness", "Skills_Score", "Next_Steps"]:
                    if key in advanced_data:
                        review_json[key] = advanced_data[key]
        return JSONResponse(review_json)
        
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

class SessionDeleteRequest(BaseModel):
    session_id: str

# @router.post("/delete_session")
# async def del_session(req: SessionDeleteRequest):
#     await session_manager.delete_session(session_id=req.session_id)

