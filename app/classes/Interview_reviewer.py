from app.utils import Prompts
from langchain_groq import ChatGroq
from typing import TypedDict, List
from asyncio import timeout
from app.database import insert_interview_review
from app.config import get_logger, config
from langchain_google_genai import ChatGoogleGenerativeAI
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
        self.model1 = ChatGoogleGenerativeAI(
             model = "gemini-3-flash-preview",
             api_key = config.GEMINI_API_KEY,
             temperature = 0.8
        )
        self.model2 = ChatGroq(
             model = "openai/gpt-oss-120b",
             api_key=config.GROQ_API_KEY
        )
        self.prompt = Prompts.Interview_review_prompt
        self.chain1 = self.prompt | self.model1.with_structured_output(Review)
        self.chain2 = self.prompt | self.model2.with_structured_output(Review)
    
    async def create_review(self,data):
        resume = data["resume"]
        history = data["conversation_history"]
        job = data["job_description"]
        async with timeout(180):
            res = await self.chain2.ainvoke({"resume":resume,"Conversation":history,"job":job})
        self.review = res
        logger.info(res)
        return res
    async def store_DB(self, user_id:str, session_id:str,review:dict):

        Rating = review.get("Rating")
        Confidence = review.get("Confidence")
        Knowledge=review.get("Knowledge")
        Selected = review.get("Selected")
        Feedback=review.get("Feedback")
        Questions = review.get("QuestionBreakdown")
        await insert_interview_review(session_id=session_id,user_id=user_id,rating=Rating,selected=Selected,confidence=Confidence, knowledge=Knowledge,note=Feedback,question_breakdown=Questions)


    # async def get_review(self, user_id, session_id):
         