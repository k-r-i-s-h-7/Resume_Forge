import time
from app.config import setup_logging,get_logger
from fastapi import HTTPException, WebSocket,Request,Depends
from app.middleware import get_current_user
from app.utils.Supabase_tool import fetch_user_tier_info
import redis.asyncio as redis 
from redis.asyncio import ConnectionPool 

from app.config import config
redis_pool = ConnectionPool.from_url(config.REDIS_URL, decode_responses=True)
redis_client = redis.Redis(connection_pool=redis_pool)
import json
from datetime import datetime,timedelta
setup_logging()
logger = get_logger(__name__)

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
        logger.error(f"Rate limiter failed: {e}")
        return False, {}
    
# async def rate_limiter_dependency(
#     request: Request,
#     user: dict = Depends(get_current_user),
    
# ):
#     endpoint = request.url.path
#     logger.info(f"[ENDPOINT] : {endpoint}")
#     # logger.info(user)
    
#     tier_info = await fetch_user_tier_info(user["sub"])
#     allowed, meta = await is_request_allowed(redis_client, user["sub"], endpoint, tier_info["rate_limits"])

#     if not allowed:
#         raise HTTPException(429, "Rate limit exceeded", headers={"X-RateLimit-Reset": str(meta.get("reset_time", ""))})
#     return {"user": user, "meta": meta}

async def rate_limiter_dependency(
        request: Request, 
        user: dict = Depends(get_current_user)
):
    endpoint = request.url.path
    logger.info(f"[ENDPOINT] : {endpoint}")

    user_id = user["sub"]
    redis_key = f"user_tier:{user_id}"

    # Try fetching from Redis cache first
    tier_info_raw = await redis_client.get(redis_key)
    if tier_info_raw:
        tier_info = json.loads(tier_info_raw)
        logger.info(f"Using cached tier info for user {user_id}")
    else:
        # Cache miss, fetch from DB
        tier_info = await fetch_user_tier_info(user_id)

        # Calculate seconds until end of day
        now = datetime.utcnow()
        end_of_day = datetime.combine(now.date() + timedelta(days=1), datetime.min.time())
        seconds_until_eod = int((end_of_day - now).total_seconds())

        # Store in Redis with expiry
        await redis_client.set(redis_key, json.dumps(tier_info), ex=seconds_until_eod)
        logger.info(f"Cached tier info for user {user_id} for {seconds_until_eod} seconds")

    # Check rate limits
    allowed, meta = await is_request_allowed(redis_client, user_id, endpoint, tier_info["rate_limits"])
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded",
            headers={"X-RateLimit-Reset": str(meta.get("reset_time", ""))}
        )

    return {"user": user, "meta": meta}

async def shutdown():
    redis_client.close()
    redis_pool.disconnect()