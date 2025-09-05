from fastapi import FastAPI, File, UploadFile, HTTPException, WebSocket
from fastapi.responses import Response
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel
import redis
import os
import io
import wave
import numpy as np
import requests
import openai
import traceback

from murf import Murf
from app.classes import ResumeProcessor, PDFConverter, Resume_Builder, ResumeChecker
from docling.document_converter import DocumentConverter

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

# ---------- Clients ----------
client = Murf(api_key=MURF_API_KEY)
redis_client = redis.from_url(REDIS_URL, decode_responses=True)
openai_client = openai.OpenAI(api_key=OPENAI_API_KEY)
model = ChatGoogleGenerativeAI(model="gemini-2.5-flash")

# ---------- Prompt ----------
prompt = ChatPromptTemplate.from_messages([
    ("system", """You are the HR of a company, you are recruiting employees for your company
    Your task is to ask relevant questions to the interviewee candidate. 
    You are given the conversation history of you and the interviewee
    and the last text spoken by the interviewee along with his resume.
    Give the relevant question to be asked.
    """),
    ("user", "Last chat:{last_text}, Conversation history:{history}, Resume:{resume}")
])

# ---------- Resume Processor ----------
converter = DocumentConverter()
pdf_converter = PDFConverter(converter)
resume_processor = ResumeProcessor(pdf_converter)
resume = resume_processor.process_resume("Resume.pdf")

chain = prompt | model

# ---------- Utility Functions ----------
def add_message(session_id: str, speaker: str, text: str):
    redis_client.rpush(session_id, f"{speaker}: {text}")
    redis_client.expire(session_id, 3600)

def get_history(session_id: str) -> str:
    return "\n".join(redis_client.lrange(session_id, 0, -1))

def delete_session(session_id: str):
    redis_client.delete(session_id)

# ---------- API Models ----------
class SessionDeleteRequest(BaseModel):
    session_id: str

# ---------- Routes ----------
@app.post("/process_audio")
async def process_audio(audio: UploadFile = File(...)):
    try:
        audio_data = await audio.read()
        processed_audio = await process_audio_data(audio_data)

        return Response(
            content=processed_audio["audio"],
            media_type="audio/wav",
            headers={"Content-Disposition": "attachment; filename=response.wav"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing audio: {str(e)}")

async def process_audio_data(audio_data):
    try:
        audio_file = io.BytesIO(audio_data)
        audio_file.name = "audio.wav"

        # Transcription
        transcription = openai_client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file
        )
        transcribed_text = transcription.text

        # Generate interviewer response
        history = get_history("sess_1")
        res = chain.invoke({
            "last_text": transcribed_text,
            "history": history,
            "resume": resume
        })

        add_message("sess_1", "candidate", transcribed_text)
        add_message("sess_1", "interviewer", res.content)

        text = res.content

        # Murf TTS
        tts_res = client.text_to_speech.generate(
            text=text,
            voice_id="en-IN-aarav",
        )
        audio_url = tts_res.audio_file
        response = requests.get(audio_url)

        if response.status_code == 200:
            return {"text": text, "audio": response.content}
        return {"text": text, "audio": audio_data}

    except Exception as e:
        print(f"Error: {str(e)}")
        return {"text": "Error occurred", "audio": audio_data}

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
            print(user_msg)
            await resume_builder.get_response(user_msg)
    except Exception as e:
        print(f"WebSocket error: {type(e).__name__}: {e}")
        traceback.print_exc()

# ---------- Entry Point ----------
if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))  # Railway provides PORT
    uvicorn.run("app:app", host="0.0.0.0", port=port)
