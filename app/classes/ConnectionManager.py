from fastapi import WebSocket

from app.config import setup_logging,get_logger
from typing import Dict,Any 
from app.middleware import verify_jwt_token
from app.classes import InterviewSessions
import json
import asyncio

logger = get_logger(__name__)

session_manager = InterviewSessions(ttl=1800)
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.session_manager = session_manager
        self._lock = asyncio.Lock()

    async def connect(self, session_id: str, websocket: WebSocket):
        # Accept connection first without authentication
        await websocket.accept()
        
        # Wait for authentication message as first message
        try:
            # Receive first message which should be auth
            auth_data = await websocket.receive_text()
            auth_message = json.loads(auth_data)
            
            if auth_message.get("type") != "auth" or not auth_message.get("token"):
                logger.warning(f"Invalid auth message from {session_id}")
                await websocket.close(code=4401)
                return
                
            token = auth_message["token"]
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
            
            # Send auth success confirmation
            await websocket.send_text(json.dumps({"type": "auth_success"}))
            logger.info(f"[INFO] Client authenticated: {session_id}")
            
        except (ValueError, json.JSONDecodeError, KeyError) as e:
            logger.error(f"Authentication failed: {e}")
            await websocket.close(code=4401)
            return
            
        async with self._lock:
            self.active_connections[session_id] = websocket
        logger.info(f"[INFO] Client connected: {session_id}")

    async def disconnect(self, session_id: str):
        async with self._lock:
            self.active_connections.pop(session_id, None)
        logger.info(f"[INFO] Client disconnected: {session_id}")

    async def send_to_client(self, session_id: str, data: bytes):
        websocket = self.active_connections.get(session_id)
        if websocket:
            await websocket.send_bytes(data=data)
    
    async def shutdown(self):
        await self.session_manager.shutdown()
        for session_id in list(self.active_connections.keys()):
            await self.active_connections[session_id].close(code=1001)