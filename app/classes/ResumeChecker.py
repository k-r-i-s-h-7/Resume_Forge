import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from langgraph.graph import StateGraph, START, END
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import AIMessageChunk, message_chunk_to_message
from langgraph.graph.message import add_messages
from typing import Annotated, TypedDict, List
import json
import os
from app.config import config
# --- Configuration ---
# Make sure to set your GOOGLE_API_KEY in your environment variables

app = FastAPI()

class ResumeChecker:
    
    class State(TypedDict):
        Resume: str
        messages: Annotated[list, add_messages] # Standardized to 'messages'
        Job_Desc: str
        resp: str

    def __init__(self, websocket: WebSocket):
        self.websocket = websocket
        
        # Define the prompt
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a Resume grader AI.
            You are given a Resume and a job description.
            You are to grade it in the following Manner:
            1. First think of all the requirements needed to perform the specified job.
            2. Then with respect to the job requirements, grade the resume out of 10.
            3. Then give all the reasons why you graded it as much as you did.
            4. Find out all the problems in the resume.
            5. Suggest improvements to the user to improve their Resume and skills.
            Use Markdown formatting for clarity.
            """),
            ("user", """Resume: {Resume}, Job Decription: {Job_Desc}""")
        ])
        
        # Initialize Model (Corrected to current available version)
        self.model = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.3, api_key=config.GEMINI_API_KEY)
        self.chain = self.prompt | self.model
        self.graph = self._build_graph()
    
    async def Analysis_Node(self, state: State):
        resume = state.get("Resume", "")
        job_desc = state.get("Job_Desc", "")
        print("--- Starting Analysis ---")
        
        chunks = AIMessageChunk(content="")
        
        # Stream the response
        async for chunk in self.chain.astream({
            "Resume": resume,
            "Job_Desc": job_desc
        }):
            chunks += chunk
            if hasattr(chunk, "content") and chunk.content:
                # Send streaming updates to WebSocket
                finish_reason = None
                if hasattr(chunk, "response_metadata"):
                    finish_reason = chunk.response_metadata.get("finish_reason")
                
                await self.websocket.send_json({
                    "type": "chunk",
                    "content": chunk.content,
                    "finish": "yes" if finish_reason == "STOP" else "no"
                })

        final_msg = message_chunk_to_message(chunks)
        
        # Send a final 'complete' signal
        await self.websocket.send_json({
            "type": "complete",
            "content": "",
            "finish": "yes"
        })
        
        return {"messages": [final_msg], "resp": final_msg.content}

    def router(self, state: State):
        # Router logic to check if inputs exist
        if not state["Resume"] or not state["Job_Desc"]:
            return END
        else:
            return "Analyse"
    
    def _build_graph(self):
        graph = StateGraph(self.State)

        graph.add_node("Analyse", self.Analysis_Node)
        
        # Add conditional entry based on router
        graph.add_conditional_edges(
            START,
            self.router,
            {
                "Analyse": "Analyse",
                END: END
            }
        )

        graph.add_edge("Analyse", END)

        return graph.compile()
    
    async def run(self):
        """
        Handles the WebSocket lifecycle: Accept -> Receive Input -> Process -> Close
        """
        await self.websocket.accept()
        try:
            # 1. Wait for client to send Resume and Job Description
            data = await self.websocket.receive_text()
            input_data = json.loads(data)
            
            resume_text = input_data.get("resume")
            job_desc_text = input_data.get("job_desc")

            if not resume_text or not job_desc_text:
                await self.websocket.send_json({"type": "error", "content": "Missing Resume or Job Description"})
                await self.websocket.close()
                return

            # 2. Initialize State
            initial_state = {
                "Resume": resume_text,
                "Job_Desc": job_desc_text,
                "messages": [],
                "resp": ""
            }

            # 3. Invoke Graph
            await self.graph.ainvoke(initial_state)

        except WebSocketDisconnect:
            print("Client disconnected")
        except Exception as e:
            print(f"Error: {e}")
            try:
                await self.websocket.send_json({"type": "error", "content": str(e)})
            except:
                pass
        finally:
            # Ensure connection is closed cleanly if not already
            try:
                await self.websocket.close()
            except:
                pass

# --- FastAPI Route ---

@app.websocket("/ws/analyze-resume")
async def websocket_endpoint(websocket: WebSocket):
    checker = ResumeChecker(websocket)
    await checker.run()

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)