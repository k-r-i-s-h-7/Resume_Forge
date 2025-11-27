from langgraph.graph import StateGraph, START, END
from langgraph.prebuilt import ToolNode
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import AIMessage, AIMessageChunk, message_chunk_to_message
from langgraph.graph.message import add_messages
from typing import Annotated, TypedDict
from app.utils.Tools import generate_latex_resume
from app.database import fetch_resumechat_history, insert_reschat


class Resume_Builder:
    class State(TypedDict):
        input: str
        messages: Annotated[list, add_messages]
        chat_history: list

    def __init__(self, websocket):
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a resume builder AI. Your task is to create a professional resume based on the user's input.
            Follow these instructions:
            1. You are given a user's skills, name, and accounts.
            2. Create a professional resume using LaTeX.
            3. Structure:
                - Name and contact information
                - Summary
                - Skills
                - Experience
                - Education
                - Projects
                - Certifications
            4. If information is missing, ask the user questions.
            5. Continue until all required data is collected.
            6. Once ready, call the `generate_latex_resume` tool with the complete LaTeX code.
            Chat History: {chat_history}
            """),
            ("user", "input: {User_info}")
        ])

        self.model = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.3)
        self.full_model = self.model.bind_tools([generate_latex_resume])
        self.chain = self.prompt | self.full_model
        self.graph = self._build_graph()
        self.websocket = websocket

    async def _llm_response(self, state: State):
        input_msg = state["input"]
        chat_history = state["chat_history"]
        chunks = AIMessageChunk("")

        async for chunk in self.chain.astream({
            "User_info": input_msg,
            "chat_history": chat_history
        }):
            chunks += chunk
            if hasattr(chunk, "content") and chunk.content:
                await self.websocket.send_json({
                    "content": chunk.content,
                    "finish": "no"
                })

        final_msg = message_chunk_to_message(chunks)
        return {"messages": final_msg}

    def _router(self, state: State):
        message = state["messages"][-1]
        if isinstance(message, AIMessage) and message.tool_calls:
            print("→ Routing to LaTeX tool")
            return "Latex"
        return "END"

    def _build_graph(self):
        graph = StateGraph(self.State)

        graph.add_node("LLM_Output", self._llm_response)
        latex_tool = ToolNode([generate_latex_resume])
        graph.add_node("Latex_tool", latex_tool)

        graph.add_edge(START, "LLM_Output")
        graph.add_conditional_edges(
            "LLM_Output",
            self._router,
            {"Latex": "Latex_tool", "END": END}
        )
        graph.add_edge("Latex_tool", END)
        return graph.compile()

    async def get_response(self, input: str, session_id="sess_1"):
        """Handles conversation, resume generation, and sending final resume URL to frontend."""
        print(f"[Resume_Builder] Input: {input}")

        chat_history = fetch_resumechat_history(session_id=session_id)
        chat_history = ""
        response = await self.graph.ainvoke({
            "input": input,
            "messages": [],
            "chat_history": chat_history
        })

        await insert_reschat(session_id, 'user', input)

        final_msg = response["messages"][-1]

        # Check if the tool returned a Supabase URL
        print(f"The last message of the graph is :\n{final_msg}")
        resume_url = final_msg.content
        print(f"The resume url is: {resume_url}")

        if resume_url:
            # await insert_reschat(session_id, 'assistant', f"Resume URL: {resume_url}")
            content = {
                "content": "✅ Your resume is ready!",
                "resume_url": resume_url,
                "finish": "yes"
            }
            print(f"Sent to websocket:{content}")
            await self.websocket.send_json({
                "content": "✅ Your resume is ready!",
                "resume_url": resume_url,
                "finish": "yes"
            })
        else:
            await insert_reschat(session_id, 'assistant', final_msg.content)
            pass

        return response, chat_history
