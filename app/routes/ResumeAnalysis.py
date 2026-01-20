import json
from fastapi import WebSocket
from fastapi.routing import APIRouter
from app.classes import ResumeChecker
from app.classes import ConnectionManager

router = APIRouter(tags=["resume-analysis"])
manager = ConnectionManager()
@router.websocket("/resume_analysis")
async def websocket_endpoint(
    websocket: WebSocket,
    session_id:str
    ):
    await manager.connect(session_id,  websocket=WebSocket)
    resume_checker = ResumeChecker(websocket=websocket)
    
    try:
        
        user_msg = await websocket.receive_text()
        msg = json.loads(user_msg)
        content = msg.get("content")
        await resume_checker.get_response(content)
    except Exception as e:
        print(f"WebSocket error: {type(e).__name__}: {e}")
        traceback.print_exc()
