from app.utils import Prompts
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_cerebras import ChatCerebras
from pydantic import BaseModel
from typing import TypedDict

from app.utils.Supabase_tool import insert_interview_review
class Reviewer:
    class Review(TypedDict):
        Rating:float
        Confidence:float
        Knowledge:float
        Selected:bool
        Feedback:str

    def __init__(self):
        self.model = ChatGoogleGenerativeAI(model="gemini-2.5-flash")
        self.prompt = Prompts.Interview_review_prompt
        self.chain = self.prompt | self.model.with_structured_output(self.Review)
        
    
    async def get_review(self,data):
        resume = data["resume"]
        history = data["conversation_history"]
        res = await self.chain.ainvoke({"resume":resume,"Conversation":history})
        self.review = res
        # print(res)
        return res
    async def store_DB(self, user_id:str, session_id:str):
        Rating = self.review.get("Rating")
        Confidence = self.review.get("Confidence")
        Knowledge=self.review.get("Knowledge")
        Selected = self.review.get("Selected")
        Feedback=self.review.get("Feedback")

        await insert_interview_review(user_id=user_id,rating=Rating,selected=Selected,confidence=Confidence, knowledge=Knowledge,note=Feedback)

