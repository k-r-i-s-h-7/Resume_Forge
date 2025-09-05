
from langgraph.graph import StateGraph,END, START
from langgraph.prebuilt import ToolNode
from langchain.prompts import ChatPromptTemplate
from langchain_core.messages import AIMessage,AIMessageChunk
from pydantic import BaseModel, Field
import sqlite3
from langchain_core.messages.utils import message_chunk_to_message
from IPython.display import Image, display
from langgraph.graph.message import add_messages

from typing import Annotated, TypedDict
from fastapi import WebSocket
import asyncio

import logging
from docling.document_converter import DocumentConverter

import datetime
import json
import traceback
import shutil
import os
from dotenv import load_dotenv

load_dotenv()
from langchain_google_genai import ChatGoogleGenerativeAI
os.environ["GOOGLE_API_KEY"] = os.getenv("GOOGLE_API_KEY")

from DB_Tools import insert_chat,fetch_history,fetch_resumechat_history,insert_reschat

from Tools import generate_latex_resume
import subprocess
from pathlib import Path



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


        

        # Build the final AIMessage
        final_msg = message_chunk_to_message(chunks)
        # print(final_msg.pretty_print())

        # Return proper AIMessage for LangGraph
        return {"messages": final_msg}

    def _router(self,state:State):
        message = state["messages"][-1]
        history = state["chat_history"]
        
        print(message.pretty_print())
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


class PDFConverter:
    def __init__(self, converter: DocumentConverter):
        self.converter = converter

    async def convert_to_markdown(self, file_path: str) -> str:
        """
        Asynchronously convert PDF to Markdown.
        Runs the blocking converter in a separate thread.
        """
        loop = asyncio.get_running_loop()
        result = await loop.run_in_executor(None, self.converter.convert, file_path)
        document = result.document
        return document.export_to_markdown()


class ResumeProcessor:
    def __init__(self, pdf_converter: PDFConverter):
        self.pdf_converter = pdf_converter

    async def process_resume(self, file_path: str):
        """
        Asynchronously process a resume PDF and return Markdown.
        """
        markdown = await self.pdf_converter.convert_to_markdown(file_path)
          # show first 300 chars
        return markdown

class ResumeChecker:
    
    class State(TypedDict):
        Resume :str
        message:Annotated[list,add_messages]
        Job_Desc:str
        resp:str

    def __init__(self,websocket=WebSocket):
        self.prompt = ChatPromptTemplate.from_messages([
            ("system","""You are a Resume grader AI
            You are given a Resume and a job description, 
            You are to grade it in the following Manner:
            1. First think of all the requirements needed to perform the specified job
            2. Then with respect to the job requirements, grade the resume out of 10
            3. Then give all the reasons why you graded it as much as you did
            4. Find out all the problems in the resume
            5. Suggest improvements to the user to improve their Resume and skills
            """),
            ("user","""Resume: {Resume}, Job Decription: {Job_Desc}""")
        ])
        self.model = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.3)
        self.chain = self.prompt | self.model
        self.graph = self._build_graph()
        self.websocket=websocket
    
    async def Analysis_Node(self,state:State):
        resume = state["Resume"]
        job_desc = state["Job_Desc"]
        print("In Analysis")
        chunks = AIMessageChunk("")
        async for chunk in self.chain.astream({
            "Resume": resume,
            "Job_Desc": job_desc
        }):
            
            chunks+=chunk
            if hasattr(chunk, "content") and chunk.content:
                # content_tokens.append(chunk.content)
                if hasattr(chunk, "response_metadata"):
                    finish_reason = chunk.response_metadata.get("finish_reason")

                # await asyncio.sleep(0)
                await self.websocket.send_json({
                    "type": "output",
                    "content": chunk.content,
                    "finish": "yes" if finish_reason=="STOP" else "no"
                })

        final_msg = message_chunk_to_message(chunks)
        # print(final_msg.pretty_print())
        return {"messages": final_msg}

    def router(state:State):
        if state["Resume"]=="":
            return "END"
        else:
            return "Analyse"
    
    def _build_graph(self):
        graph = StateGraph(self.State)

        graph.add_node("Analyse",self.LLM_Analysis)
        graph.add_edge(START,"Analyse")

        graph.add_edge("Analyse",END)

        app = graph.compile()
        return app
    
    # async def run(self,):


        