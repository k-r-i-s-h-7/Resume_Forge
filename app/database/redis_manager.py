# app/database/redis_manager.py
import redis.asyncio as redis
from redis.asyncio import ConnectionPool
from app.config import config, get_logger

logger = get_logger(__name__)

class RedisManager:
    _instance = None
    _pool = None
    _client = None
    _binary_pool = None
    _binary_client = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def get_client(self):
        """Get Redis client with connection pooling and decoded responses"""
        if self._pool is None:
            # Create connection pool with proper settings
            self._pool = ConnectionPool.from_url(
                config.REDIS_URL,
                decode_responses=True,
                max_connections=20,  # Max connections in pool
                retry_on_timeout=True,
                socket_keepalive=True,
                socket_keepalive_options={}
            )
            
        if self._client is None:
            self._client = redis.Redis(connection_pool=self._pool)
            
        return self._client
        
    def get_binary_client(self):
        """Get Redis client explicitly without decoding for binary data streams (like Audio)"""
        if self._binary_pool is None:
            self._binary_pool = ConnectionPool.from_url(
                config.REDIS_URL,
                decode_responses=False,
                max_connections=20,
                retry_on_timeout=True,
                socket_keepalive=True,
                socket_keepalive_options={}
            )
            
        if self._binary_client is None:
            self._binary_client = redis.Redis(connection_pool=self._binary_pool)
            
        return self._binary_client
    
    async def close(self):
        """Properly close all connections"""
        if self._client:
            await self._client.close()
        if self._pool:
            await self._pool.disconnect()
        if self._binary_client:
            await self._binary_client.close()
        if self._binary_pool:
            await self._binary_pool.disconnect()
        logger.info("Redis connections closed")

# Singleton instance
redis_manager = RedisManager()