from fastapi import FastAPI, File, UploadFile, HTTPException,WebSocket
from fastapi.responses import Response
import io
import wave
from langchain_core.prompts import ChatPromptTemplate
from dotenv import load_dotenv
import os
from langchain_google_genai import ChatGoogleGenerativeAI
import io
import numpy as np
import redis
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI()
from murf import Murf
from Classes import ResumeProcessor,PDFConverter
import requests
import openai
from docling.document_converter import DocumentConverter
from pydantic import BaseModel

import uvicorn
import traceback

load_dotenv()
os.environ["GOOGLE_API_KEY"] = os.getenv("GOOGLE_API_KEY")

app = FastAPI()

from Classes import Resume_Builder,ResumeProcessor,ResumeChecker
# Allow specific origins
origins = [
    "http://localhost:5173",   # React frontend
    "http://127.0.0.1:5173",
    # add your production domain here
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,          # or ["*"] to allow all
    allow_credentials=True,
    allow_methods=["*","OPTIONS"],            # GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],            # all headers
)

class SessionDeleteRequest(BaseModel):
    session_id: str


MURF_API_KEY = os.getenv("MURF_API_KEY")
client = Murf(api_key="ap2_2ef29719-9d6d-484a-b84c-67dd1684b31b")

redis_client = redis.Redis(host="localhost", port=6379, db=0, decode_responses=True)

load_dotenv()
model = ChatGoogleGenerativeAI(model="gemini-2.5-flash")
os.environ["GOOGLE_API_KEY"] = os.getenv("GOOGLE_API_KEY")

prompt = ChatPromptTemplate.from_messages([
    ("system","""You are the HR of a company, you are recruiting employees for your company
    Your task to ask relevant questions to the interviewee candidate, You are given the coversation history of you and the interviewee
    and the last text spoken by the interviewee along with his resume, give the relevant question to be asked
    """),
    ("user","Last chat:{last_text}, Coversation history:{history},Resume:{resume}")
])

def add_message(session_id: str, speaker: str, text: str):
    
    redis_client.rpush(session_id, f"{speaker}: {text}")
    # Expire session after 1 hour of inactivity
    redis_client.expire(session_id, 3600)

def get_history(session_id: str) -> str:
    return "\n".join(redis_client.lrange(session_id, 0, -1))

def delete_session(session_id:str):
    redis_client.delete(session_id)

converter = DocumentConverter()
pdf_converter = PDFConverter(converter)
resume_processor= ResumeProcessor(pdf_converter)
resume = resume_processor.process_resume("Resume.pdf")

chain = prompt | model
@app.post("/process_audio")
async def process_audio(audio: UploadFile = File(...)):
    """
    Receive audio file, process it, and return modified audio
    """
    
    try:
        # Read the uploaded audio file
        audio_data = await audio.read()
        
        processed_audio = await process_audio_data(audio_data)
        
        return Response(
            content=processed_audio["audio"],
            media_type="audio/wav",
            headers={"Content-Disposition": "attachment; filename=response.wav"}
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing audio: {str(e)}")



# Add OpenAI client
openai_client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

async def process_audio_data(audio_data):
    try:
        # Create BytesIO object for OpenAI API
        audio_file = io.BytesIO(audio_data)
        audio_file.name = "audio.wav"  # OpenAI needs filename attribute
        
        # Transcribe with OpenAI Whisper API
        transcription = openai_client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file
        )
        
        transcribed_text = transcription.text
        
        history = get_history("sess_1")
        res = chain.invoke({"last_text": transcribed_text, "history": history,"resume":resume})
        client.text_to_speech
        add_message("sess_1","candidate",transcribed_text)
        add_message("sess_1","interviewer",res.content)
        print(f"Interviewer Response: {res.content}")
        text = res.content

        # Your existing Murf TTS code...

        res = client.text_to_speech.generate(
            text=res.content,
            voice_id="en-IN-aarav",
        )
        
        audio_url = res.audio_file
        response = requests.get(audio_url)
        if response.status_code == 200:
            
            return {"text":text,"audio":response.content}
        
        return {"text":text,"audio":audio_data}
            
    except Exception as e:
        print(f"Error: {str(e)}")
        return {"text":transcribed_text,"audio":audio_data}  # Fallback
    
    

def apply_echo_effect(audio_data):
    """
    Example audio processing: Add a simple echo effect
    """
    try:
        # Read wave data
        input_buffer = io.BytesIO(audio_data)
        with wave.open(input_buffer, 'rb') as input_wave:
            frames = input_wave.readframes(input_wave.getnframes())
            params = input_wave.getparams()
        
        # Create output buffer
        output_buffer = io.BytesIO()
        with wave.open(output_buffer, 'wb') as output_wave:
            output_wave.setparams(params)
            output_wave.writeframes(frames)
        
        output_buffer.seek(0)
        return output_buffer.getvalue()
        
    except Exception as e:
        print(f"Error applying echo effect: {e}")
        return audio_data

@app.get("/")
async def root():
    return {"message": "Voice Chat Server is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/delete_session")
async def del_session(req:SessionDeleteRequest):
    delete_session(session_id=req.session_id)
    return {"message":"Deleted Successfully"}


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
        
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)