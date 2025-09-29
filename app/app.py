from fastapi import FastAPI, File, UploadFile, HTTPException, WebSocket, Header, Form,Request,Depends, WebSocketDisconnect 
from fastapi.responses import Response,JSONResponse 
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer 
from dotenv import load_dotenv 
from langchain_google_genai import ChatGoogleGenerativeAI 
from pydantic import BaseModel 
from typing import Dict,Any 
from langchain_cerebras import ChatCerebras 
import redis.asyncio as redis 
import os 
import io 
from groq import AsyncGroq 
import traceback 
import json 
import time 
import jwt 
from jwt import PyJWTError 
from app.utils.Supabase_tool import fetch_reviews,insert_interview_review, insert_resume, fetch_user_tier_info
from app.classes import ResumeProcessor, Resume_Builder, ResumeChecker,InterviewSessions, Reviewer 
from app.auth import sign_in,sign_up,get_user 
from app.utils import Prompts 
# import logging

# =============   Set Middleware opeartions   ==================================================================

load_dotenv()

app = FastAPI()

# Allow CORS
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    # add your production frontend URL here
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*","OPTIONS"],
    allow_headers=["*","Authorization"],
)

# ==============   Environment Variables   ================================================================

MURF_API_KEY = os.getenv("MURF_API_KEY")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
CEREBRAS_API_KEY = os.getenv("CEREBRAS_API_KEY")
CARTESIA_API_KEY = os.getenv("CARTESIA_API_KEY")
os.environ["SUPABASE_URL"] = os.getenv("SUPABASE_URL")
os.environ["SUPABASE_ANON_KEY"] = os.getenv("SUPABASE_ANON_KEY")
SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET")
DEEPGRAM_API_KEY = os.getenv("DEEPGRAM_API_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# ==============   Authorization Functionality   ===========================================================

SUPABASE_JWT_SECRET = os.environ.get("SUPABASE_JWT_SECRET")

oauth2_scheme=HTTPBearer()
def verify_jwt_token(token: str) -> dict:
    """
    Verifies a Supabase JWT signed with HS256 (service_role secret or anon secret).
    Returns the decoded payload if valid.
    Raises an exception if invalid or expired.
    """
    if not SUPABASE_JWT_SECRET:
        raise RuntimeError("SUPABASE_JWT_SECRET not set in environment")

    try:
        # decode and verify signature
        payload = jwt.decode(
            token,
            SUPABASE_JWT_SECRET,
            algorithms=["HS256"],
            options={"verify_aud": False}  # disable audience check if needed
        )
        return payload
    except PyJWTError as e:
        raise ValueError(f"Invalid token: {str(e)}")


async def get_current_user(token = Depends(oauth2_scheme)):
    
    # print("Token received by FastAPI:", token)
    try:
        user = verify_jwt_token(token.credentials)
        return user
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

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
            print("User verified")
            user_id = await self.session_manager.get_session_user_id(session_id)
            if not user_id:
                raise HTTPException(404, "Session not found")
            if user_id != user["sub"]:
                raise HTTPException(403, "Not authorized")
            websocket.state.user = user
        except ValueError:
            await websocket.close(code=4401)
            return

        await websocket.accept()
        # await websocket.accept()
        self.active_connections[session_id] = websocket
        print(f"[INFO] Client connected: {session_id}")

    def disconnect(self, session_id: str):
        self.active_connections.pop(session_id, None)
        print(f"[INFO] Client disconnected: {session_id}")

    async def send_to_client(self, session_id: str, data: bytes):
        websocket = self.active_connections.get(session_id)
        if websocket:
            await websocket.send_bytes(data)


# ============    Rate Limiting functionality ==================================================================


async def is_request_allowed(redis_client, user_id, endpoint, rate_limits):
    now = int(time.time())
    key = f"rate_limit:{user_id}:{endpoint}"
    config = rate_limits.get(endpoint, rate_limits.get("default"))
    req_limit, window = config["requests"], config["window"]
    window_start = now - window

    # Remove old entries, count current, then add new
    pipe = redis_client.pipeline()
    pipe.zremrangebyscore(key, 0, window_start)  # Remove expired
    pipe.zcard(key)                             # Count current
    results = await pipe.execute()
    current = results[1]
    print(f"[CURRENT REQUESTS] : {current}")
    print(f"[TIER LIMIT] : {req_limit}")
    print(f"[REMAINING REQUESTS] : {req_limit-current}")
    if current >= req_limit:
        return False, {"reset_time": window_start + window, "limit": req_limit}
    await redis_client.zadd(key, {str(now): now})
    await redis_client.expire(key, window)
    return True, {"remaining": req_limit - current - 1}

from fastapi import Depends, Request

from fastapi import Request

async def rate_limiter_dependency(
    request: Request,
    user: dict = Depends(get_current_user),
    
):
    endpoint = request.url.path
    print(f"[ENDPOINT] : {endpoint}")
    # print(user)
    tier_info = await fetch_user_tier_info(user["sub"])
    allowed, meta = await is_request_allowed(redis_client, user["sub"], endpoint, tier_info["rate_limits"])

    if not allowed:
        raise HTTPException(429, "Rate limit exceeded", headers={"X-RateLimit-Reset": str(meta.get("reset_time", ""))})
    return {"user": user, "meta": meta}


# =============    Clients   ===============================================================================


# murf_client = AsyncMurf(api_key=MURF_API_KEY)
redis_client = redis.from_url(REDIS_URL, decode_responses=True)

model = ChatGoogleGenerativeAI(model="gemini-2.5-flash")
model_speed = ChatCerebras(
    model="llama-3.3-70b",
    api_key=CEREBRAS_API_KEY,
    temperature=0.2,
    max_tokens=60)
# qwen-3-coder-480b qwen-3-32b llama-3.3-70b gpt-oss-120b

session_manager = InterviewSessions(ttl=1800)
reviewer = Reviewer()
groq_client = AsyncGroq(api_key=GROQ_API_KEY)

manager = ConnectionManager()

# ===============        ======================================================================
# =============   Prompts  ======================================================================
# ===============        ======================================================================

prompt_speed = Prompts.interview_prompt_base
chain = prompt_speed | model
chain_speed =prompt_speed| model_speed

# =============  API Models  ======================================================================

class SessionDeleteRequest(BaseModel):
    session_id: str

# ==============   Routes   =========================================================================


# ==========  Interviewer Routes ============

@app.post("/upload_resume")
async def upload_resume(
    session_id:str= Form(...),
    resume:UploadFile=File(...),
    resp = Depends(rate_limiter_dependency)
    ):
    user = resp["user"]
    user_id = user["sub"]
    session_user = await session_manager.get_session_user_id(session_id)
    if session_user!=user_id:
        raise HTTPException(403, "Not authorized to access this session")
    file_bytes = await resume.read()
    resume_processor = ResumeProcessor()
    text = await resume_processor.process_resume(file_bytes)
    await session_manager.add_resume(session_id=session_id,resume=text)

@app.post("/upload_desc")
async def upload_desc(
    session_id:str= Form(...),
    job_desc:str=Form(...),
    resp = Depends(rate_limiter_dependency)
    ):
    user = resp["user"]
    user_id = user["sub"]
    session_user = await session_manager.get_session_user_id(session_id)
    if session_user!=user_id:
        raise HTTPException(403, "Not authorized to access this session")
    await session_manager.add_jobdescription(session_id=session_id,job_desc=job_desc) 

@app.post("/create_session")
async def create_session(
    user_id:str=Form(...),
    resp = Depends(rate_limiter_dependency)
    ):
    user = resp["user"]
    user_id_jwt = user["sub"]
    session_id = await session_manager.create_session(user_id=user_id_jwt)
    return JSONResponse({"session_id":session_id})

@app.websocket("/interview/{session_id}")
async def websocket_interview(
    websocket: WebSocket, 
    session_id: str,
    # resp = Depends(rate_limiter_dependency)
    ):
    await manager.connect(session_id, websocket)
    
    try:
        while True:
            # Receive binary audio data
            data = await websocket.receive_bytes()

            start_time = time.perf_counter()
            processed_audio = await process_audio_data(session_id, data)
            end_time = time.perf_counter()

            print(f"[TIME] {session_id} -> {end_time - start_time:.3f}s")

            await manager.send_to_client(session_id, processed_audio["audio"])

    except WebSocketDisconnect:
        manager.disconnect(session_id)

async def process_audio_data(session_id,audio_data):
    timings = {}
    start_time = time.perf_counter()

    try:

        audio_file = io.BytesIO(audio_data)
        audio_file.name = "audio.mp3"
        
        t1 = time.perf_counter()
        transcription = await groq_client.audio.transcriptions.create(
            file=audio_file, 
            model="whisper-large-v3-turbo", 
            )
        text = transcription.text
        
        t2 = time.perf_counter()
        timings["transcription"] = t2 - t1
        print(f"Transcription time:{timings['transcription']}")
        # print(transcribed_text)
        
        print(f"The text is:{text}")
        t3 = time.perf_counter()
        data = await session_manager.get_session(session_id=session_id)
        # print(data)
        resume = data["resume"]
        history=data["conversation_history"]
        desc = data["job_description"]
        res = await chain_speed.ainvoke({
            "last_text": text,
            "history": history,
            "resume": resume,
            "desc": desc
        })
        t4 = time.perf_counter()
        timings["response_generation"] = t4 - t3
        print(f"Response time:{timings['response_generation']}")

        # print(res)

        response_text = res.content
        # print(f"LLM Response:{res.content}")
        await session_manager.append_conversation(session_id=session_id,role="candidate",message=text)
        await session_manager.append_conversation(session_id=session_id,role="interviewer",message=response_text)

        # audio_buffer = io.BytesIO()
        
        t5=time.perf_counter()
        
        response = await groq_client.audio.speech.create(
            model="playai-tts",
            voice="Quinn-PlayAI",
            input=response_text,
            response_format="mp3"
        )

        t6 = time.perf_counter()
        tts_time = t6-t5
        print(f"[TIME]:TTS time - {tts_time}")
        return {"text": text, "audio": await response.read()}

    except Exception as e:
        print(f"Error: {str(e.with_traceback(None))}")
        print(traceback.format_exc())
        return {"text": "Error occurred", "audio": audio_data}
    

@app.post("/end_session")
async def end_session(
    session_id:str=Form(...), 
    user_id:str=Form(...),
    resp:dict = Depends(rate_limiter_dependency)
    ):
    user = resp["user"]
    user_id = user["sub"]
    session_user = await session_manager.get_session_user_id(session_id)
    if session_user!=user_id:
        raise HTTPException(403, "Not authorized to access this session")
    data = await session_manager.get_session(session_id=session_id)
    # print(data)
    review = await reviewer.get_review(data)
    await reviewer.store_DB(user_id=user_id,session_id=session_id)
    insert_resume(user_id=user_id,resume_text=data.get("resume"))
    return JSONResponse(review)


@app.post("/delete_session")
async def del_session(req: SessionDeleteRequest):
    session_manager.delete_session(session_id=req.session_id)

@app.post("/grade_resume")
async def grade_resume(
    resume:UploadFile=File(...),
    user:dict = Depends(get_current_user)
    ):
    pass

@app.post("/resume_chat")
async def resume_chat():
    pass

@app.get("/")
async def root():
    return {"message": "Voice Chat Server is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    resume_builder = Resume_Builder(websocket)
    
    try:
        while True:
            user_msg = await websocket.receive_text()
            msg = json.loads(user_msg)
            content = msg.get("content")
            await resume_builder.get_response(content)
    except Exception as e:
        print(f"WebSocket error: {type(e).__name__}: {e}")
        traceback.print_exc()

