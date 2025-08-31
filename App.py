from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph,END, START
from langgraph.prebuilt import ToolNode
from langchain.prompts import ChatPromptTemplate
from langchain_core.messages import AIMessage,AIMessageChunk
from pydantic import BaseModel, Field
import sqlite3
from langchain_core.messages.utils import message_chunk_to_message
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
import traceback
os.environ["GOOGLE_API_KEY"] = os.getenv("GOOGLE_API_KEY")


import subprocess
from pathlib import Path

@tool
async def generate_latex_resume(code: str, output_dir: str = "Output") -> str:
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

        tex_file = "Output/resume.tex"

        try:
            with open(tex_file, "w", encoding="utf-8") as f:
                f.write(code)
        except Exception as e:
            print(f"Failed to write .tex file: {e}")
            return f"Failed to write .tex file: {e}"    
             
        process = await asyncio.create_subprocess_exec(
            "pdflatex",
            "-interaction=nonstopmode",
            "-output-directory", str(output_path),
            str(tex_file),
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )

        stdout, stderr = await process.communicate()

        if process.returncode != 0:
            print(f"LaTeX compilation failed:\n{stderr.decode()}")
            return f"LaTeX compilation failed:\n{stderr.decode()}"

        # 3️⃣ Check if PDF was created
        pdf_file =  "Output/resume.pdf"
        if pdf_file.exists():
            print(f"Resume generated successfully:")
            return f"Resume generated successfully: {pdf_file.resolve()}"
        else:
            print(f"PDF not created. Please check your LaTeX code.")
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
    
    from langchain_core.messages import AIMessage

    async def _llm_response(self, state: State):
        input_msg = state["chat_history"][-1]
        chat_history = state["chat_history"]

        content_tokens = []
        tool_calls = []
        finish_reason = None
        chunks = AIMessageChunk("")
        async for chunk in self.chain.astream({
            "User_info": input_msg,
            "chat_history": chat_history
        }):
            # If it's text, collect it
            print(chunk)
            chunks+=chunk
            if hasattr(chunk, "content") and chunk.content:
                content_tokens.append(chunk.content)
                if hasattr(chunk, "response_metadata"):
                    finish_reason = chunk.response_metadata.get("finish_reason")

                # await asyncio.sleep(0)
                await self.websocket.send_json({
                    "type": "output",
                    "content": chunk.content,
                    "finish": "yes" if finish_reason=="STOP" else "no"
                })

            # If it's a tool call, collect it
            if hasattr(chunk, "additional_kwargs") and "tool_calls" in chunk.additional_kwargs:
                tool_calls.extend(chunk.additional_kwargs["tool_calls"])


        

        # Build the final AIMessage
        final_msg = message_chunk_to_message(chunks)
        print(final_msg)

        # Return proper AIMessage for LangGraph
        return {"messages": final_msg}

    def _router(self,state:State):
        message = state["messages"][-1]
        history = state["chat_history"]
        
        # print(message)
        if isinstance(message, AIMessage) and message.tool_calls:

            print("Going to latex")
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
        graph.add_edge("Latex_tool",END)
        app=graph.compile()
        
        return app
    
    async def run(self, websocket, chat_history: list):
        state = {"messages": [], "chat_history": chat_history}
        self.websocket = websocket
        return await self.graph.ainvoke(state, websocket=websocket)
    
    async def get_response(self, input:str,session_id="sess_1"):
        """Get response from the model and store chat history."""
        conn = sqlite3.connect('mydb.sqlite')
        print(f"The input in get response is:{input}")
        insert_reschat("sess_1", 'user', input)
        history = fetch_resumechat_history(conn,session_id="sess_1")
        chat_history = "\n".join([f"{role}: {message}" for role, message in reversed(history)])
        response = await self.graph.ainvoke({"messages":[input],"chat_history":chat_history})
        print(f"The message history is:{response["messages"][-1]}")
        insert_reschat("sess_1",'assistant',response["messages"][-1].content)
        conn.close()
        return response,chat_history

from fastapi import FastAPI, WebSocket
import uvicorn

app = FastAPI()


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
    uvicorn.run("App:app",host="127.0.0.1", port=8000, reload=True)