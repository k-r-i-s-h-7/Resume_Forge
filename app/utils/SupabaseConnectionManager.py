import os
import logging
import uuid
from supabase import create_async_client, AsyncClient
from datetime import datetime
from typing import Optional, List, Dict, Any
import asyncio
from functools import wraps
from app.config import get_logger, setup_logging, config


setup_logging()
logger = get_logger(__name__)

class SupabaseConnectionManager:
    _instance = None
    _client: Optional[AsyncClient] = None
    _lock = asyncio.Lock()
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    async def get_client(self) -> AsyncClient:
        """Get or create Supabase client (singleton pattern)"""
        if self._client is None:
            async with self._lock:
                if self._client is None:  # Double-check locking
                    url = config.SUPABASE_URL
                    key = config.SUPABASE_ANON_KEY
                    
                    if not url or not key:
                        raise ValueError("SUPABASE_URL and SUPABASE_ANON_KEY must be set")
                    
                    self._client = await create_async_client(url, key)
                    logger.info("Supabase client created successfully")
        
        return self._client
    
    async def close(self):
        """Close the connection"""
        if self._client:
            await self._client.close()
            self._client = None
            logger.info("Supabase client closed")

conn_manager = SupabaseConnectionManager()