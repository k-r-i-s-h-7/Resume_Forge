# Add to app/app.py
from fastapi import APIRouter
from fastapi.responses import JSONResponse
from langchain_cerebras import ChatCerebras 
from groq import AsyncGroq
from app.config import config, get_logger
from app.database import redis_manager

logger = get_logger(__name__)

redis_client = redis_manager.get_client()
router = APIRouter(tags=["health"])
@router.get("/ai")
async def ai_health_check():
    try:
        # Test Groq API
        test_client = AsyncGroq(api_key=config.GROQ_API_KEY)
        await test_client.models.list()
        
        # Test Cerebras API
        test_model = ChatCerebras(api_key=config.CEREBRAS_API_KEY)
        # Add basic test call
        
        return {"status": "healthy", "services": ["groq", "cerebras"]}
    except Exception as e:
        logger.error(f"AI health check failed: {e}")
        return JSONResponse(status_code=503, content={"status": "unhealthy"})

@router.get("/")
async def root():
    return {"message": "Voice Chat Server is running"}

@router.get("/api/health")
async def health_check():
    return {"status": "healthy"}

@router.get("/redis")
async def redis_health():
    try:
        await redis_client.ping()
        return {"status": "healthy"}
    except Exception as e:
        # logger.error(f"Redis health check failed: {str(e)}")
        return {"status": "unhealthy"}, 503

# @router.websocket("/ws")
# async def websocket_endpoint(websocket: WebSocket):
#     await websocket.accept()
#     resume_builder = Resume_Builder(websocket)