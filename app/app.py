from fastapi import FastAPI, File, UploadFile, HTTPException, WebSocket, Header, Form,Request,Depends
from fastapi.responses import Response,JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel
from typing import Dict,Any
from langchain_cerebras import ChatCerebras
import redis
import os
from cartesia import Cartesia
import io
from google.oauth2 import service_account
import openai
import traceback
from google.cloud import speech
import json
import time
# from google.cloud import speech
from murf import Murf
from app.utils.DB_Tools import fetch_reviews,insert_interview_review
from app.classes import ResumeProcessor, PDFConverter, Resume_Builder, ResumeChecker,InterviewSessions, Reviewer
from app.auth import sign_in,sign_up,get_user
from app.utils import Prompts
# from docling.document_converter import DocumentConverter


# Load environment variables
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
    allow_headers=["*"],
)

# ---------- Environment Variables ----------
MURF_API_KEY = os.getenv("MURF_API_KEY")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
CEREBRAS_API_KEY = os.getenv("CEREBRAS_API_KEY")
CARTESIA_API_KEY = os.getenv("CARTESIA_API_KEY")

# ---------- Clients ----------
murf_client = Murf(api_key=MURF_API_KEY)
client = Cartesia(api_key="sk_car_HVmAdUt2Po1kE5kLc1RK3L")
redis_client = redis.from_url(REDIS_URL, decode_responses=True)
openai_client = openai.OpenAI(api_key=OPENAI_API_KEY)
model = ChatGoogleGenerativeAI(model="gemini-2.5-flash")
model_speed = ChatCerebras(model="llama-3.3-70b",api_key="csk-6rvv6pvyjn8phym6whep4cr2p25erkn8pk5ntxnvp4pr464k",temperature=0.2,max_tokens=60)
# qwen-3-coder-480b qwen-3-32b llama-3.3-70b gpt-oss-120b
session_manager = InterviewSessions(ttl=1800)
reviewer = Reviewer()
# ---------- Prompt ----------

prompt_speed = Prompts.interview_prompt_base


# ---------- Resume Processor ----------
# converter = DocumentConverter()
# pdf_converter = PDFConverter(converter)
resume_processor = ResumeProcessor()
resume = resume_processor.process_resume("Resume.pdf")

chain = prompt_speed | model
chain_speed =prompt_speed| model_speed
chain_review = Prompts.Interview_review_prompt | model
# ---------- Utility Functions ----------
def add_message(session_id: str, speaker: str, text: str):
    redis_client.rpush(session_id, f"{speaker}: {text}")
    redis_client.expire(session_id, 3600)

def get_history(session_id: str) -> str:
    return "\n".join(redis_client.lrange(session_id, 0, -1))

def delete_session(session_id: str):
    redis_client.delete(session_id)

def get_session(request: Request) -> Dict[str, Any]:
    if not hasattr(request.state, 'session'):
        raise HTTPException(status_code=401, detail="Session required")
    return request.state.session

# ---------- API Models ----------
class SessionDeleteRequest(BaseModel):
    session_id: str

# ---------- Routes ----------
@app.post("/upload_resume")
async def upload_resume(session_id:str= Form(...),resume:UploadFile=File(...)):
    file_bytes = await resume.read()
    # file_path = f"uploads/{resume.filename}"
    resume_processor = ResumeProcessor()
    text = await resume_processor.process_resume(file_bytes)
    session_manager.add_resume(session_id=session_id,resume=text)

@app.post("/upload_desc")
async def upload_desc(session_id:str= Form(...),job_desc:str=Form(...)):
    session_manager.add_jobdescription(session_id=session_id,job_desc=job_desc)
    

@app.post("/create_session")
async def create_session(user_id:str=Form(...)):
    session_id = session_manager.create_session(user_id=user_id)
    return JSONResponse({"session_id":session_id})
    

@app.post("/process_audio")
async def process_audio(
    audio: UploadFile = File(...),
    session_id:str = Form(...)
    # session: Dict[str, Any] = Depends(get_session),
    # request: Request = None
    ):
    start_time = time.perf_counter()
    
    try:
        audio_data = await audio.read()
        read_time = time.perf_counter()
        print(f"[TIME] File read: {read_time - start_time:.3f}s")

        processed_audio = await process_audio_data(session_id,audio_data)
        end_time = time.perf_counter()
        print(f"[TIME] Total response time: {end_time - start_time:.3f}s")
        # return JSONResponse(content=processed_audio)
        return Response(
            content=processed_audio["audio"],
            media_type="audio/wav",
            headers={"Content-Disposition": "attachment; filename=response.wav"}
        )
    except Exception as e:
        print(str(e))
        raise HTTPException(status_code=500, detail=f"Error processing audio: {str(e)}")


async def process_audio_data(session_id,audio_data):
    timings = {}
    start_time = time.perf_counter()

    try:
        audio_file = io.BytesIO(audio_data)
        audio_file.name = "audio.wav"
        

        t1 = time.perf_counter()
        '''
        # Google Cloud STT
        '''
        credentials = service_account.Credentials.from_service_account_file("to-do-456216-c86b2440f8b5.json")
        # resume = await resume_processor.process_resume("Resume.pdf")
        client = speech.SpeechClient(credentials=credentials)
        config = speech.RecognitionConfig(
            # encoding=speech.RecognitionConfig.AudioEncoding.LINEAR16,
            # sample_rate_hertz=48000,
            language_code="en-US"
        )
        audio = speech.RecognitionAudio(content=audio_data)
        transcribed_text = client.recognize( config=config,audio=audio)
        
        """
        # OpenAI
        transcribed_text = await transcribe_with_deepgram(audio_data) # Deepgram
        
        transcription = openai_client.audio.transcriptions.create(  # OpenAI
            model="whisper-1",
            file=audio_file

        )
        transcribed_text = transcription.text
        """
        '''
        # Assembly AI
        transcriber = aai.Transcriber()
        transcribed_text = transcriber.transcribe(audio_file)  
        '''
        t2 = time.perf_counter()
        timings["transcription"] = t2 - t1
        print(f"Transcription time:{timings['transcription']}")
        # print(transcribed_text)
        text = transcribed_text.results[0].alternatives[0].transcript
        # print(text)
        t3 = time.perf_counter()
        data = session_manager.get_session(session_id=session_id)
        # print(data)
        resume = data["resume"]
        history=data["conversation_history"]
        res = chain_speed.invoke({
            "last_text": text,
            "history": history,
            "resume": resume
        })
        t4 = time.perf_counter()
        timings["response_generation"] = t4 - t3
        print(f"Response time:{timings['response_generation']}")

        # print(res)

        response_text = res.content
        print(f"LLM Response:{res.content}")
        session_manager.append_conversation(session_id=session_id,role="candidate",message=text)
        session_manager.append_conversation(session_id=session_id,role="interviewer",message=response_text)

        audio_buffer = io.BytesIO()
        # Murf TTS
        t5=time.perf_counter()
        tts_res = murf_client.text_to_speech.stream(
            text=response_text,
            voice_id="en-IN-aarav",
            format="MP3"
        )
        for chunk in tts_res:
              # take the actual bytes
            audio_buffer.write(chunk)
        t6 = time.perf_counter()
        tts_time = t6-t5
        print(f"[TIME]:TTS time - {tts_time}")
        return {"text": text, "audio": audio_buffer.getvalue()}

    except Exception as e:
        print(f"Error: {str(e.with_traceback(None))}")
        print(traceback.format_exc())
        return {"text": "Error occurred", "audio": audio_data}
    

@app.post("/end_session")
async def end_session(session_id:str=Form(...)):
    data = session_manager.get_session(session_id=session_id)
    review = reviewer.get_review(data)
    confidence = review.get("Confidence")
    Rating = review.get("Rating")
    Feedback = review.get("Feedback")
    Selected = review.get("Selected")
    
    return JSONResponse(review)



# ---------------------------- STT APIs -----------------------------

# ============================= TTS APIs ===============================
@app.get("/")
async def root():
    return {"message": "Voice Chat Server is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/delete_session")
async def del_session(req: SessionDeleteRequest):
    delete_session(session_id=req.session_id)
    return {"message": "Deleted Successfully"}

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


@app.post("/signup")
def signup(email: str, password: str):
    return sign_up(email, password)

@app.post("/login")
def login(email: str, password: str):
    return sign_in(email, password)

@app.get("/profile")
def profile(authorization: str = Header(...)):
    token = authorization.replace("Bearer ", "")
    user = get_user(token)
    return user
# ---------- Entry Point ----------
if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))  # Railway provides PORT
    uvicorn.run("app:app", host="0.0.0.0", port=port, ws_ping_interval=20,ws_ping_timeout=20)
