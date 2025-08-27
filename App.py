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
load_dotenv()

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

    # 1️⃣ Write the LaTeX code to a .tex file
    try:
        with open(tex_file, "w", encoding="utf-8") as f:
            f.write(code)
    except Exception as e:
        return f"Failed to write .tex file: {e}"

    # 2️⃣ Compile the .tex file to PDF using pdflatex
    try:
        # -interaction=nonstopmode prevents interactive prompts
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


    def __init__(self):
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
        self.full_model = self.model.bind_tools([])
        self.chain = self.prompt | self.full_model
        self.graph = self._build_graph()

    async def _llm_response(self, state:State,websocket=None):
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
                    "content":token,
                    "finish":"yes"
                }
                print(send)
            else:
                send= {
                    "content":token,
                    "finish":"no"
                }
            # Send each token to WebSocket ~in real-time
            
            await self.websocket.send_json(send)
            await asyncio.sleep(0)
        # await websocket.send_text("[TURN_DONE]")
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

        # wrap LLM node into async function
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

from fastapi import FastAPI, WebSocket
import uvicorn

app = FastAPI()
resume_builder = Resume_Builder()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    while True:
        user_msg = await websocket.receive_text()
        await resume_builder.run(websocket, [user_msg])

def insert_message(conn, user_id, role, message):
    """Insert a message into chat history."""
    sql = ''' INSERT INTO chat_history(user_id, role, message)
              VALUES(?,?,?) '''
    cur = conn.cursor()
    cur.execute(sql, (user_id, role, message))
    conn.commit()
    return cur.lastrowid

def fetch_history(conn, user_id, limit=10):
    """Fetch last N messages for a user."""
    sql = ''' SELECT role, message, timestamp 
              FROM chat_history 
              WHERE user_id = ? 
              ORDER BY id DESC LIMIT ? '''
    cur = conn.cursor()
    cur.execute(sql, (user_id, limit))
    return cur.fetchall()

def get_response(user_id, input:str):
    """Get response from the model and store chat history."""
    # Fetch last 10 messages for context
    conn = sqlite3.connect('chatbot.db')
    insert_message(conn, user_id, 'user', input)
    history = fetch_history(conn, user_id)
    global app
    chat_history = "\n".join([f"{role}: {message}" for role, message, _ in reversed(history)])
    response = app.invoke({"messages":[],"chat_history":chat_history})
    insert_message(conn, user_id, 'assistant', response["messages"][-1].content)
    conn.close()
    return response,chat_history

if __name__ == "__main__":
    uvicorn.run("App:app",host="127.0.0.1", port=8000, reload=True)