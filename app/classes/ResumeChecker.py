from langgraph.graph import StateGraph,START,END
from langgraph.prebuilt import ToolNode
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import AIMessage,AIMessageChunk,message_chunk_to_message
from langgraph.graph.message import add_messages
import sqlite3
from typing import Annotated,TypedDict
from fastapi import WebSocket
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

        graph.add_node("Analyse",self.Analysis_Node)
        graph.add_edge(START,"Analyse")

        graph.add_edge("Analyse",END)

        app = graph.compile()
        return app
    
    # async def run(self,):


        