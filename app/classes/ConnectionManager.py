from fastapi import WebSocket

from app.config import setup_logging,get_logger
from typing import Dict,Any 
from app.middleware import verify_jwt_token
from app.classes import InterviewSessions

setup_logging()
logger = get_logger(__name__)

session_manager = InterviewSessions(ttl=1800)
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.session_manager = session_manager

    async def connect(self, session_id: str, websocket: WebSocket):
        token = websocket.query_params.get("token")
        if not token:
            await websocket.close(code=4401)
            return
        
        try:
            user = verify_jwt_token(token)
            logger.info("User verified")
            user_id = await self.session_manager.get_session_user_id(session_id)
            if not user_id:
                await websocket.close(code=4403)  # Forbidden
                return
            if user_id != user["sub"]:
                await websocket.close(code=4403)  # Forbidden
                return
            websocket.state.user = user
        except ValueError:
            await websocket.close(code=4401)
            return

        await websocket.accept()
        # await websocket.accept()
        self.active_connections[session_id] = websocket
        logger.info(f"[INFO] Client connected: {session_id}")

    async def disconnect(self, session_id: str):
        self.active_connections.pop(session_id, None)
        await self.session_manager.delete_session(session_id)
        logger.info(f"[INFO] Client disconnected: {session_id}")

    async def send_to_client(self, session_id: str, data: bytes):
        websocket = self.active_connections.get(session_id)
        if websocket:
            await websocket.send_bytes(data)