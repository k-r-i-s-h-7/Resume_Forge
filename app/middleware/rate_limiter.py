
import time
from collections import defaultdict
from app.config import setup_logging,get_logger
from fastapi import HTTPException, WebSocket,Request,Depends
from app.middleware import get_current_user
from app.database import fetch_user_tier_info, redis_manager
import redis.asyncio as redis 
from redis.asyncio import ConnectionPool  
import json
from datetime import datetime,timedelta

from app.config import config

redis_client = redis_manager.get_client()

logger = get_logger(__name__)

# ---------------------------------------------------------------------------
# In-memory fallback rate limiter
# Used ONLY when Redis is unavailable. Not synced across workers, but
# prevents runaway abuse of expensive LLM/TTS APIs during a Redis outage.
# Conservative limit: 10 requests per hour per user.
# ---------------------------------------------------------------------------
_FALLBACK_LIMIT = 10
_FALLBACK_WINDOW = 3600  # 1 hour in seconds
_fallback_store: dict[str, list[float]] = defaultdict(list)

def _is_allowed_fallback(user_id: str) -> tuple[bool, dict]:
    """Sliding-window in-memory rate check. Not thread-safe across workers."""
    now = time.time()
    window_start = now - _FALLBACK_WINDOW
    timestamps = _fallback_store[user_id]

    # Evict timestamps outside the window
    _fallback_store[user_id] = [t for t in timestamps if t > window_start]

    if len(_fallback_store[user_id]) >= _FALLBACK_LIMIT:
        reset_at = int(_fallback_store[user_id][0] + _FALLBACK_WINDOW)
        logger.warning(f"[FALLBACK LIMITER] User {user_id} hit in-memory limit")
        return False, {"reset_time": reset_at, "limit": _FALLBACK_LIMIT}

    _fallback_store[user_id].append(now)
    remaining = _FALLBACK_LIMIT - len(_fallback_store[user_id])
    return True, {"remaining": remaining}

async def is_request_allowed(redis_client, user_id, endpoint, rate_limits):
    try:
        now = int(time.time())
        key = f"rate_limit:{user_id}:{endpoint}"
        config = rate_limits.get(endpoint, rate_limits.get("default"))
        req_limit, window = config["requests"], config["window"]
        window_start = now - window

        pipe = redis_client.pipeline()
        pipe.zremrangebyscore(key, 0, window_start)  
        pipe.zcard(key)                             
        results = await pipe.execute()
        current = results[1]
        logger.info(f"[CURRENT REQUESTS] : {current}")
        logger.info(f"[TIER LIMIT] : {req_limit}")
        logger.info(f"[REMAINING REQUESTS] : {req_limit-current}")
        if current >= req_limit:
            return False, {"reset_time": window_start + window, "limit": req_limit}
        await redis_client.zadd(key, {str(now): now})
        await redis_client.expire(key, window)
        return True, {"remaining": req_limit - current - 1}
    except Exception as e:
        logger.error(f"Redis rate limiter unavailable, using in-memory fallback: {e}")
        return _is_allowed_fallback(user_id)
    

async def rate_limiter_dependency(
        request: Request, 
        user: dict = Depends(get_current_user)
):
    endpoint = request.url.path
    logger.info(f"[ENDPOINT] : {endpoint}")

    user_id = user["sub"]
    redis_key = f"user_tier:{user_id}"

    # Try fetching tier info from Redis cache first, fall back to DB on Redis failure
    tier_info = None
    try:
        tier_info_raw = await redis_client.get(redis_key)
        if tier_info_raw:
            tier_info = json.loads(tier_info_raw)
            logger.info(f"Using cached tier info for user {user_id}")
    except Exception as e:
        logger.warning(f"Redis unavailable for tier cache lookup, falling back to DB: {e}")

    if tier_info is None:
        # Cache miss or Redis down — fetch from DB
        tier_info = await fetch_user_tier_info(user_id)

        try:
            now = datetime.utcnow()
            end_of_day = datetime.combine(now.date() + timedelta(days=1), datetime.min.time())
            seconds_until_eod = int((end_of_day - now).total_seconds())
            await redis_client.set(redis_key, json.dumps(tier_info), ex=seconds_until_eod)
            logger.info(f"Cached tier info for user {user_id} for {seconds_until_eod} seconds")
        except Exception as e:
            logger.warning(f"Redis unavailable for tier cache write, continuing without cache: {e}")

    # Check rate limits
    allowed, meta = await is_request_allowed(redis_client, user_id, endpoint, tier_info["rate_limits"])
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded",
            headers={"X-RateLimit-Reset": str(meta.get("reset_time", ""))}
        )

    if tier_info["tier_name"]!="free":

        return {"user": user, "meta": meta, "advanced":True}
    
    return {"user": user, "meta": meta, "advanced":False}

async def shutdown():
    await redis_client.close()
    