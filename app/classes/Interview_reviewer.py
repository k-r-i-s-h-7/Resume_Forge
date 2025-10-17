from app.utils import Prompts
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_cerebras import ChatCerebras
from langchain_groq import ChatGroq
from pydantic import BaseModel
from typing import TypedDict, List
from asyncio import timeout
from app.utils.Supabase_tool import insert_interview_review
from app.config import setup_logging,get_logger


setup_logging()
logger = get_logger(__name__)

class QuestionAnalysis(TypedDict):
        Question: str
        ExpectedAnswer: str
        MainFlaw: str
        ConfidenceBehavior: str

class Review(TypedDict):
        Rating: float
        Confidence: float
        Knowledge: float
        Selected: bool
        QuestionBreakdown: List[QuestionAnalysis]
        Feedback: str

class Reviewer:
    
    def __init__(self):
        self.model = ChatGroq(model="openai/gpt-oss-120b")
        self.prompt = Prompts.Interview_review_prompt
        self.chain = self.prompt | self.model.with_structured_output(Review)
        
    
    async def get_review(self,data):
        resume = data["resume"]
        history = data["conversation_history"]
        async with timeout(30):
            res = await self.chain.ainvoke({"resume":resume,"Conversation":history})
        self.review = res
        logger.info(res)
        return res
    async def store_DB(self, user_id:str, session_id:str):

        Rating = self.review.get("Rating")
        Confidence = self.review.get("Confidence")
        Knowledge=self.review.get("Knowledge")
        Selected = self.review.get("Selected")
        Feedback=self.review.get("Feedback")

        await insert_interview_review(user_id=user_id,rating=Rating,selected=Selected,confidence=Confidence, knowledge=Knowledge,note=Feedback)

