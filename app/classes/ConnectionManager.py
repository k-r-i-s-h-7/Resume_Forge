import redis.asyncio as redis
from fastapi import WebSocket
import asyncio
import json
class ConnectionManager:
    def __init__(self, redis_url: str = "redis://localhost:6379/0"):
        self.active_connections: dict[str, WebSocket] = {}
        self.redis = redis.from_url(redis_url, decode_responses=True)
        self.pubsub = self.redis.pubsub()

    async def connect(self, session_id: str, websocket: WebSocket):
        await websocket.accept()
        self.active_connections[session_id] = websocket
        print(f"[INFO] Client connected: {session_id}")

        # subscribe to this session's redis channel
        await self.pubsub.subscribe(f"session:{session_id}")

        # start background listener for Redis messages
        asyncio.create_task(self.listen_to_redis(session_id))

    def disconnect(self, session_id: str):
        self.active_connections.pop(session_id, None)
        print(f"[INFO] Client disconnected: {session_id}")

    async def send_to_client(self, session_id: str, data: dict):
        """
        Publishes the message to Redis. Any worker with that WebSocket will forward it.
        """
        channel = f"session:{session_id}"
        await self.redis.publish(channel, json.dumps(data))

    async def listen_to_redis(self, session_id: str):
        """
        Listen for messages from Redis and forward them to the WebSocket if connected.
        """
        async for message in self.pubsub.listen():
            if message["type"] != "message":
                continue

            try:
                payload = json.loads(message["data"])
            except json.JSONDecodeError:
                payload = {"error": "Invalid JSON from Redis"}

            ws = self.active_connections.get(session_id)
            if ws:
                await ws.send_json(payload)