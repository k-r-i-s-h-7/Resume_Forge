from fastapi import WebSocket

from app.config import setup_logging, get_logger
from typing import Dict, Any
from app.middleware import verify_jwt_token
from app.classes import InterviewSessions
from app.database.redis_manager import redis_manager
import json
import asyncio

logger = get_logger(__name__)

session_manager = InterviewSessions(ttl=1800)


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.pubsub_tasks: Dict[str, asyncio.Task] = {}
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
            
        # Spawn a background task listening for redis pub/sub messages globally
        self.pubsub_tasks[session_id] = asyncio.create_task(self._pubsub_listener(session_id))
        logger.info(f"[INFO] Client attached locally and PubSub started: {session_id}")

    async def _pubsub_listener(self, session_id: str):
        redis_client = redis_manager.get_binary_client()
        pubsub = redis_client.pubsub()
        channel = f"ws_session:{session_id}"
        await pubsub.subscribe(channel)
        
        try:
            async for message in pubsub.listen():
                if message["type"] == "message":
                    data = message["data"]
                    websocket = self.active_connections.get(session_id)
                    if websocket:
                        try:
                            # Safely route the raw audio chunks (or payload bytes)
                            await websocket.send_bytes(data)
                        except RuntimeError:
                            # Websocket may have unexpectedly disconnected
                            break
                        except Exception as e:
                            logger.error(f"Error sending bytes via WS for {session_id}: {e}")
        except asyncio.CancelledError:
            pass
        finally:
            await pubsub.unsubscribe(channel)
            await pubsub.close()

    async def disconnect(self, session_id: str):
        async with self._lock:
            self.active_connections.pop(session_id, None)
            task = self.pubsub_tasks.pop(session_id, None)
            if task:
                task.cancel()
        logger.info(f"[INFO] Client disconnected locally: {session_id}")

    async def send_to_client(self, session_id: str, data: bytes):
        # Always publish to distributed Redis bus instead of attempting local memory dispatch
        try:
            redis_client = redis_manager.get_binary_client()
            await redis_client.publish(f"ws_session:{session_id}", data)
        except Exception as e:
            logger.error(f"Error publishing to {session_id}: {e}")

    async def shutdown(self):
        await self.session_manager.shutdown()
        for session_id in list(self.active_connections.keys()):
            await self.active_connections[session_id].close(code=1001)
        for task in self.pubsub_tasks.values():
            task.cancel()
