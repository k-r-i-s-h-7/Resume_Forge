import json
from fastapi import WebSocket
from fastapi.routing import APIRouter
from app.classes import ResumeChecker
from app.classes import ConnectionManager
import uuid
from fastapi import HTTPException
from fastapi.responses import JSONResponse


router = APIRouter(tags=["resume-analysis"])
manager = ConnectionManager()

@router.post("/resume_analysis/session")
async def create_session():
    """
    Creates a new session ID for resume analysis WebSocket connection.
    """
    try:
        session_id = str(uuid.uuid4())
        return JSONResponse(
            status_code=201,
            content={
                "session_id": session_id,
                "message": "Session created successfully"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@router.websocket("/resume_analysis")
async def websocket_endpoint(
    websocket: WebSocket,
    session_id:str
    ):
    # await manager.connect(session_id=session_id,  websocket=websocket)
    await websocket.accept()
    resume_checker = ResumeChecker(websocket=websocket)
    
    try:
        
        user_msg = await websocket.receive_text()
        msg = json.loads(user_msg)
        content = msg.get("content")
        await resume_checker.analyse()
    except Exception as e:
        print(f"WebSocket error: {type(e).__name__}: {e}")
        # traceback.print_exc()
