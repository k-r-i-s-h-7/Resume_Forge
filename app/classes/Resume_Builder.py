from langgraph.graph import StateGraph,START,END
from langgraph.prebuilt import ToolNode
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import AIMessage,AIMessageChunk,message_chunk_to_message
from langgraph.graph.message import add_messages
import sqlite3
from app.utils.Tools import generate_latex_resume
from app.utils.DB_Tools import fetch_resumechat_history,fetch_history,delete_session,insert_reschat
from typing import Annotated,TypedDict


class Resume_Builder:
    class State(TypedDict):
        input:str
        messages: Annotated[list, add_messages] 
        chat_history:list
        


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
            ("user", "input:{User_info}")
        ])
        self.model = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.3)
        self.full_model = self.model.bind_tools([generate_latex_resume])
        self.chain = self.prompt | self.full_model
        self.graph = self._build_graph()
        self.websocket=websocket
    
    from langchain_core.messages import AIMessage

    async def _llm_response(self, state: State):
        input_msg = state["input"]
        chat_history = state["chat_history"]
        print(f"Input in _llm_response is:{input_msg}")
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
        # conn = sqlite3.connect('app.mydb.sqlite')
        print()
        print(f"The input in get response is:{input}")
        
        chat_history = fetch_resumechat_history(session_id="sess_1")
        print(chat_history)
        response = await self.graph.ainvoke({"input":input,"messages":[],"chat_history":chat_history})
        insert_reschat("sess_1", 'user', input)
        # print(f"The message history is:{response["messages"][-1]}")
        insert_reschat("sess_1",'assistant',response["messages"][-1].content)
        # conn.close() 
        return response,chat_history
