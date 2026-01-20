
from fastapi import APIRouter
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.database.Interview import fetch_interview_session, fetch_reviews_by_user_id

router = APIRouter(tags=["analysis"])

class GetReviews(BaseModel):
    user_id:str

@router.post("/get_reviews")
async def get_reviews(
    request:GetReviews,
    # resp:dict = Depends(verify_jwt_token)
):
    user_id = request.user_id
    reviews = await fetch_reviews_by_user_id(user_id=user_id)
    return JSONResponse(
        reviews
    )

class GetConversation(BaseModel):
    session_id:str

@router.post("/get_conversation")
async def get_conversation(
    request:GetConversation
):
    data = await fetch_interview_session(session_id=request.session_id)
    return JSONResponse(data)


@router.get("/user-summary")
async  def get_summary():
    pass
