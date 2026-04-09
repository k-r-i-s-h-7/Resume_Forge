import json
from typing import Optional

from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import AIMessageChunk, message_chunk_to_message

from app.config import config


class ResumeChecker:
    """
    Streams resume analysis results directly to a provided WebSocket
    using LangChain + Gemini.
    """

    def __init__(self, websocket):
        self.websocket = websocket

        # Prompt definition
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a Resume grader AI.
You are given a Resume and a job description.

You must:
1. Identify all job requirements.
2. Grade the resume out of 10.
3. Explain the grading clearly.
4. Identify problems in the resume.
5. Suggest concrete improvements.

Use Markdown formatting for clarity.
"""),
            ("user", "Resume: {Resume}\n\nJob Description: {Job_Desc}")
        ])

        # Gemini model
        self.model = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            temperature=0.3,
            api_key=config.GEMINI_API_KEY,
        )

        self.chain = self.prompt | self.model

    async def analyze(self, resume_text: str, job_desc_text: str) -> Optional[str]:
        """
        Streams analysis to websocket.
        Returns final full response content.
        """

        if not resume_text or not job_desc_text:
            await self.websocket.send(json.dumps({
                "type": "error",
                "content": "Missing Resume or Job Description"
            }))
            return None

        chunks = AIMessageChunk(content="")

        try:
            # Stream model response
            async for chunk in self.chain.astream({
                "Resume": resume_text,
                "Job_Desc": job_desc_text
            }):
                chunks += chunk

                if hasattr(chunk, "content") and chunk.content:
                    finish_reason = None
                    if hasattr(chunk, "response_metadata"):
                        finish_reason = chunk.response_metadata.get("finish_reason")

                    await self.websocket.send(json.dumps({
                        "type": "chunk",
                        "content": chunk.content,
                        "finish": "yes" if finish_reason == "STOP" else "no"
                    }))

            final_message = message_chunk_to_message(chunks)

            await self.websocket.send(json.dumps({
                "type": "complete",
                "content": "",
                "finish": "yes"
            }))

            return final_message.content

        except Exception as e:
            await self.websocket.send(json.dumps({
                "type": "error",
                "content": str(e)
            }))
            return None
