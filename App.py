
from fastapi import FastAPI, WebSocket
import uvicorn
import traceback
import os
from dotenv import load_dotenv

load_dotenv()
from langchain_google_genai import ChatGoogleGenerativeAI
os.environ["GOOGLE_API_KEY"] = os.getenv("GOOGLE_API_KEY")

app = FastAPI()

from Classes import Resume_Builder,ResumeProcessor,ResumeChecker
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    
    await websocket.accept()
    # async def send_ping():
    #     while True:
    #         try:
    #             await websocket.send_text(json.dumps({"type": "ping"}))
    #             await asyncio.sleep(20)
    #         except Exception:
    #             break
    # asyncio.create_task(send_ping())
    resume_builder = Resume_Builder(websocket)
    try:
        while True:
            user_msg = await websocket.receive_text()
                    
            # data = json.loads(user_msg)
            print(user_msg)
            # print(data)
            
            await resume_builder.get_response(user_msg)
    except Exception as e:
        print(f"WebSocket error: {type(e).__name__}: {e}")
        traceback.print_exc()
    
if __name__ == "__main__":
    uvicorn.run("App:app",host="127.0.0.1", port=8001, reload=True)