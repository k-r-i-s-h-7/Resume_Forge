
from fastapi import APIRouter, Form, Depends, UploadFile, File, HTTPException, WebSocket, WebSocketDisconnect, WebSocketException 
from app.database import fetch_review_by_session_id, fetch_reviews_by_user_id, insert_interview_session, fetch_interview_session , insert_resume
from app.classes import ConnectionManager, InterviewSessions, Resume_Builder
from app.config import config, get_logger
import json
import traceback
import uuid
logger = get_logger(__name__)

session_manager = InterviewSessions(ttl=1800)
manager = ConnectionManager()
router = APIRouter(tags=["resume builder"])

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    resume_builder = Resume_Builder(websocket)
    session_id = uuid.uuid4()
    try:
        while True:
            user_msg = await websocket.receive_text()
            msg = json.loads(user_msg)
            content = msg.get("content")
            await resume_builder.get_response(content,session_id=session_id)
    except Exception as e:
        print(f"WebSocket error: {type(e).__name__}: {e}")
        traceback.print_exc()

