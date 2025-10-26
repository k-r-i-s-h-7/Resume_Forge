from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse , Response
from fastapi.middleware.cors import CORSMiddleware 
import time 
from app.config import config,setup_logging,get_logger
from contextlib import asynccontextmanager
from fastapi import FastAPI
from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST
from app.routes import Interview_routes, payments,utility, manager
from app.middleware import shutdown
# from app.database import conn_manager
import uuid

@asynccontextmanager
async def lifespan(app: FastAPI):
    
    yield
    await manager.shutdown()
    await shutdown()
    # await conn_manager.close()
    

app = FastAPI(
    lifespan=lifespan,
    title="Resume Forge",
    description="API for managing medicines, distributors, and pharmacists.",
    version="1.0.0",
    ) 

origins = [ 
    "http://localhost:5173", 
    "http://127.0.0.1:5173", 
    
] 

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*","OPTIONS"],
    allow_headers=["*","Authorization"],
)

logger = get_logger(__name__)


app.include_router(Interview_routes.router)
app.include_router(payments.router)
app.include_router(utility.router)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception(f"Unhandled error in {request.url.path}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"}
    )

REQUEST_COUNT = Counter('requests_total', 'Total requests', ['method', 'endpoint', 'status'])
REQUEST_DURATION = Histogram('request_duration_seconds', 'Request duration')

@app.get("/metrics")
async def metrics():
    from prometheus_client import generate_latest
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)

@app.middleware("http")
async def monitor_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    duration = time.time() - start_time
    
    REQUEST_COUNT.labels(
        method=request.method,
        endpoint=request.url.path,
        status=response.status_code
    ).inc()
    REQUEST_DURATION.observe(duration)
    
    return response

@app.middleware("http")
async def add_request_id(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response

# ==========  Interviewer Routes ============

# @app.websocket("/ws")
# async def websocket_endpoint(websocket: WebSocket):
#     await websocket.accept()
#     resume_builder = Resume_Builder(websocket)
    
#     try:
#         while True:
#             user_msg = await websocket.receive_text()
#             msg = json.loads(user_msg)
#             content = msg.get("content")
#             await resume_builder.get_response(content)
#     except Exception as e:
#         print(f"WebSocket error: {type(e).__name__}: {e}")
#         traceback.print_exc()

