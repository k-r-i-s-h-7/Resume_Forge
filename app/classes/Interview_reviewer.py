from app.utils import Prompts
from langchain_groq import ChatGroq
from typing import Any, TypedDict, List
from pydantic import BaseModel
from asyncio import timeout
from app.database import insert_interview_review
from app.config import get_logger, config
from langchain_google_genai import ChatGoogleGenerativeAI
logger = get_logger(__name__)

class InsufficientConversationError(Exception):
    pass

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

class Advanced_Review(Review):
        Current_readiness:dict
        Job_readiness:dict
        Skills_Score:dict
        Next_Steps:str

class ResumeReview(TypedDict):
    Validation:float
    Matching:float
    Jobs:dict
    Improvements:str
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
        self.advanced_prompt = Prompts.Advanced_review_prompt
        self.chain1 = self.prompt | self.model1.with_structured_output(Review)
        self.chain2 = self.prompt | self.model2.with_structured_output(Review)
        self.chain_advanced = self.advanced_prompt | self.model1.with_structured_output(Advanced_Review)
        self.chain_resume = Prompts.resume_review_prompt | self.model2.with_structured_output(ResumeReview)


    async def create_review(self,data:dict, advanced=False)->dict | BaseModel:
        resume:str = data["resume"]
        history:list[Any] = data["conversation_history"]
        if len(history)<6:
            raise InsufficientConversationError(
                "Interview is too short to generate a meaningful review"
            )
        job:str = data["job_description"]
        if advanced:
            async with timeout(180):
                 pass
                # resume_review = await self.chain_resume.ainvoke({"resume":resume,"job":job})

            async with timeout(180):
                res:dict | BaseModel = await self.chain_advanced.ainvoke({"resume":resume,"Conversation":history,"job":job})
                self.review = res
                logger.info(f"Advanced Review made is : {res} ")
                return res

        async with timeout(180):
            res = await self.chain2.ainvoke({"resume":resume,"Conversation":history,"job":job})
        self.review = res
        logger.info(f"Review made is : {res} ")
        return res
    
    async def store_DB(self, user_id:str, session_id:str,review:dict):

        Rating = review.get("Rating")
        Confidence = review.get("Confidence")
        Knowledge=review.get("Knowledge")
        Selected = review.get("Selected")
        Feedback=review.get("Feedback")
        Questions = review.get("QuestionBreakdown")
        
        advanced_data = None
        if review.get("Current_readiness"):
            advanced_data = {
                "Current_readiness": review.get("Current_readiness"),
                "Job_readiness": review.get("Job_readiness"),
                "Skills_Score": review.get("Skills_Score"),
                "Next_Steps": review.get("Next_Steps")
            }

        await insert_interview_review(
                session_id=session_id,
                user_id=user_id,
                rating=Rating,
                selected=Selected,
                confidence=Confidence,
                knowledge=Knowledge,
                note=Feedback,
                question_breakdown=Questions,
                advanced_data=advanced_data
            )


    # async def get_review(self, user_id, session_id):
         