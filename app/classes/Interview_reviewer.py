from app.utils import Prompts
from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel
from typing import TypedDict
class Reviewer:
    class Review(TypedDict):
        Rating:float
        Confidence:float
        Knowledge:float
        Selected:bool
        Feedback:str

    def __init__(self):
        self.model = model = ChatGoogleGenerativeAI(model="gemini-2.5-flash")
        self.prompt = Prompts.Interview_review_prompt
        self.chain = self.prompt | self.model.with_structured_output(self.Review)
    
    def get_review(self,data):
        resume = data["resume"]
        history = data["conversation_history"]
        res = self.chain.invoke({"resume":resume,"Conversation":history})
        print(res)
        return res