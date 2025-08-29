from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph,END, START
from langgraph.prebuilt import ToolNode
from langchain.prompts import ChatPromptTemplate
from langchain_core.messages import AIMessage
from pydantic import BaseModel, Field
import sqlite3
from IPython.display import Image, display
from langgraph.graph.message import add_messages
from dotenv import load_dotenv
from typing import Annotated, TypedDict
from langchain.tools import tool
import asyncio
import os
import logging
from DB_Tools import insert_chat,fetch_history,fetch_resumechat_history,insert_reschat
load_dotenv()
import datetime
import json
os.environ["GOOGLE_API_KEY"] = os.getenv("GOOGLE_API_KEY")


import subprocess
from pathlib import Path

@tool
def generate_latex_resume(code: str, output_dir: str = "output") -> str:
    """
    Convert the LaTeX code into a PDF resume.
    
    Args:
        code (str): LaTeX code as a string.
        output_dir (str): Directory where .tex and .pdf files will be saved.
        
    Returns:
        str: Success or error message.
    """

    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)

    tex_file = output_path / "resume.tex"

    try:
        with open(tex_file, "w", encoding="utf-8") as f:
            f.write(code)
    except Exception as e:
        return f"Failed to write .tex file: {e}"    
    try:        
        subprocess.run(
            ["pdflatex", "-interaction=nonstopmode", "-output-directory", str(output_path), str(tex_file)],
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
    except subprocess.CalledProcessError as e:
        return f"LaTeX compilation failed:\n{e.stderr.decode()}"

    # 3️⃣ Check if PDF was created
    pdf_file = output_path / "resume.pdf"
    if pdf_file.exists():
        return f"Resume generated successfully: {pdf_file.resolve()}"
    else:
        return "PDF not created. Please check your LaTeX code."


class Resume_Builder:
    class State(TypedDict):
        messages: Annotated[list, add_messages] 
        chat_history:str
        


    def __init__(self,websocket):
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a resume builder AI. Your task is to create a professional resume based on the user's input.
            Follow these instructions:
            1. You are given a users skills, name and accounts.
            2. Create a professional resume using Latex 
            3. Use the following structure:
                - Name and contact information at the top
                - Summary or Objective
                - Skills
                - Experience
                - Education
                - Projects
                - Certifications
            4. If the data is not sufficient, make ask questions to the user to get more information.
            5. continue until you have enough information to create a complete resume.
            Chat History: {chat_history}
            
            """),
            ("user", "{User_info}")
        ])
        self.model = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.3)
        self.full_model = self.model.bind_tools([generate_latex_resume])
        self.chain = self.prompt | self.full_model
        self.graph = self._build_graph()
        self.websocket=websocket

    async def _llm_response(self, state:State):
        input = state["chat_history"][-1]
        chat_history = state["chat_history"]
        final_text = ""
        async for chunk in self.chain.astream({
            "User_info": input,
            "chat_history": chat_history
        }):
            token = chunk.content if hasattr(chunk, "content") else str(chunk)
            finish_reason = getattr(chunk, "response_metadata", {}).get("finish_reason")
            print(token)
            final_text += token
            if finish_reason =="STOP":
                send = {
                    "type":"output",
                    "content":token,
                    "finish":"yes"
                }
                print(send)
            else:
                send= {
                    "type":"output",
                    "content":token,
                    "finish":"no"
                }            
            await self.websocket.send_json(send)
            await asyncio.sleep(0)
        
        print(f"The final text is{final_text}")
        return {"messages":final_text}
    def _router(self,state:State):
        message = state["messages"][-1]
        if isinstance(message, AIMessage) and message.tool_calls:
            return "Latex"
        else:
            return "END"
    def _build_graph(self):
        graph = StateGraph(self.State)

        graph.add_node("LLM_Output", self._llm_response)
        latex_tool = ToolNode([generate_latex_resume])
        graph.add_node("Latex_tool", latex_tool)

        graph.add_edge(START, "LLM_Output")
        graph.add_conditional_edges("LLM_Output", self._router,
            {"Latex": "Latex_tool", "END": END}
        )
        return graph.compile()
    
    async def run(self, websocket, chat_history: list):
        state = {"messages": [], "chat_history": chat_history}
        self.websocket = websocket
        return await self.graph.ainvoke(state, websocket=websocket)
    
    async def get_response(self, input:str,session_id="sess_1"):
        """Get response from the model and store chat history."""
        conn = sqlite3.connect('mydb.sqlite')
        insert_reschat("sess_1", 'user', input)
        history = fetch_resumechat_history(conn,session_id="sess_1")
        chat_history = "\n".join([f"{role}: {message}" for role, message in reversed(history)])
        response = await self.graph.ainvoke({"messages":[input],"chat_history":chat_history})
        insert_reschat("sess_1",'assistant',response["messages"][-1].content)
        conn.close()
        return response,chat_history

from fastapi import FastAPI, WebSocket
import uvicorn

app = FastAPI()


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    
    await websocket.accept()
    async def send_ping():
        while True:
            try:
                await websocket.send_text(json.dumps({"type": "ping"}))
                await asyncio.sleep(20)
            except Exception:
                break
    asyncio.create_task(send_ping())
    resume_builder = Resume_Builder(websocket)
    try:
        while True:
            user_msg = await asyncio.wait_for(
                    websocket.receive_text(), 
                    timeout=30.0
                )
            data = json.loads(user_msg)

            if data["type"] == "pong":
                print("Got pong, client still alive ✅")
                continue

            if data["type"] == "prompt":
                user_prompt = data["content"]
                print("User typed:", user_prompt)
            
            await resume_builder.get_response(user_msg)
    except Exception as e:
        print(f"WebSocket error: {e}")
    
if __name__ == "__main__":
    uvicorn.run("App:app",host="127.0.0.1", port=8000, reload=True)