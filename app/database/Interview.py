import os
import logging
import uuid
from supabase import create_async_client, AsyncClient
from datetime import datetime
from typing import Optional, List, Dict, Any
import asyncio
from functools import wraps
from app.config import get_logger, setup_logging
from app.database.ConnectionManager import conn_manager, retry_on_failure
import json

logger = get_logger(__name__)

# Singleton connection manager

# ===========================     Connection Management     ====================================


# conn_manager = SupabaseConnectionManager()


class ValidationError(Exception):
    pass

def validate_email(email: str) -> bool:
    """Basic email validation"""
    import re
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_tier(tier: str) -> bool:
    """Validate user tier"""
    return tier in ['free', 'pro', 'enterprise']





# ---------------- USERS ----------------

# ---------------- RESUMES ----------------

@retry_on_failure(max_retries=3)
async def insert_resume(user_id: str, resume_text: str, resume_url: Optional[str] = None, 
                       res_id: Optional[str] = None) -> Optional[str]:
    """Insert a new resume
    
    Args:
        user_id: User ID
        resume_text: Resume content
        resume_url: Optional URL to resume file
        res_id: Optional resume ID, will be generated if not provided
        
    Returns:
        res_id if successful, None otherwise
    """
    try:
        # Validation
        if not resume_text or not resume_text.strip():
            raise ValidationError("Resume text is required")
        
        # Generate ID if not provided
        if not res_id:
            res_id = str(uuid.uuid4())
        
        supabase = await conn_manager.get_client()
        
        data = {
            "res_id": res_id,
            "user_id": user_id,
            "resume_text": resume_text.strip(),
            "resume_url": resume_url
        }
        
        result = await supabase.table("resumes").insert(data).execute()
        logger.info(f"resume created: {res_id} for user: {user_id}")
        return res_id
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error inserting resume: {e}")
        raise

# =========================== INTERVIEW REVIEWS ===================================================

@retry_on_failure(max_retries=3)
async def insert_interview_review(user_id: str,
                                  session_id: str,
                                  rating: Optional[int] = None,
                                  selected: bool = False,
                                  confidence: float = 0.0,
                                  knowledge: float = 0.0,
                                  note: str = "",
                                  question_breakdown: Optional[dict] = None
                                  ) -> Optional[str]:
    """
    Insert an interview review record with session reference.

    Args:
        user_id: ID of the user being reviewed.
        session_id: ID of the interview session associated with the review.
        rating: Numeric rating (1–5).
        selected: Whether the candidate was selected (True/False).
        confidence: Confidence score (0.0–1.0).
        knowledge: Knowledge score (0.0–1.0).
        note: Optional text note.

    Returns:
        inter_id (UUID) if successful, None otherwise.
    """
    try:
        # Validation
        

        supabase = await conn_manager.get_client()

        data = {
            "user_id": user_id,
            "session_id": session_id,
            "rating": rating,
            "selected": "Yes" if selected else "No",
            "confidence": confidence,
            "knowledge": knowledge,
            "note": note,
            "question_breakdown": question_breakdown
        }

        result = await supabase.table("inter_review").insert(data).execute()

        if result.data:
            inter_id = result.data[0]["inter_id"]
            logger.info(f"Interview review created: {inter_id} for user: {user_id}, session: {session_id}")
            return inter_id

        return None

    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error inserting review: {e}")
        raise

@retry_on_failure(max_retries=3)
async def fetch_review_by_session_id(session_id: str) -> Optional[List[Dict[str, Any]]]:
    """
    Fetch interview review(s) associated with a given session_id.

    Args:
        session_id: The ID of the interview session.

    Returns:
        A list of review records if found, otherwise None.
    """
    try:
        supabase = await conn_manager.get_client()

        result = await supabase.table("inter_review") \
            .select("*") \
            .eq("session_id", session_id) \
            .execute()

        if not result.data:
            logger.info(f"No reviews found for session_id: {session_id}")
            return None

        logger.info(f"Fetched {len(result.data)} review(s) for session_id: {session_id}")
        return result.data

    except Exception as e:
        logger.error(f"Error fetching reviews for session_id {session_id}: {e}")
        raise

@retry_on_failure(max_retries=3)
async def fetch_reviews_by_user_id(user_id: str) -> Optional[List[Dict[str, Any]]]:
    """
    Fetch all interview review(s) associated with a given user_id.

    Args:
        user_id: The ID of the user.

    Returns:
        A list of review records if found, otherwise None.
    """
    try:
        supabase = await conn_manager.get_client()

        result = await supabase.table("inter_review") \
            .select("*") \
            .eq("user_id", user_id) \
            .execute()

        if not result.data:
            logger.info(f"No reviews found for user_id: {user_id}")
            return None

        logger.info(f"Fetched {len(result.data)} review(s) for user_id: {user_id}")
        return result.data

    except Exception as e:
        logger.error(f"Error fetching reviews for user_id {user_id}: {e}")
        raise

@retry_on_failure(max_retries=3)
async def insert_interview_session(
    session_id: str,
    user_id: str,
    meta: Optional[Dict[str, Any]] = None,
    conversation_history: Optional[List[Dict[str, Any]]] = None,
) -> Optional[str]:
    """
    Insert a new interview session record into the database.

    Args:
        session_id: The ID of the session (user-provided).
        user_id: The ID of the user owning the session.
        meta: A dictionary containing session metadata.
        conversation_history: A list of dicts representing the conversation.

    Returns:
        session_id if successful, None otherwise.
    """
    try:
        supabase = await conn_manager.get_client()

        data = {
            "session_id": session_id,
            "user_id": user_id,
            "meta": meta or {},
            "conversation_history": conversation_history or [],
        }

        result = await supabase.table("interview_sessions").insert(data).execute()

        if result.data:
            logger.info(f"Interview session inserted: {session_id} for user: {user_id}")
            return session_id

        return None

    except Exception as e:
        logger.error(f"Error inserting interview session: {e}")
        raise

@retry_on_failure(max_retries=3)
async def fetch_interview_session(session_id: str) -> Optional[Dict[str, Any]]:
    """
    Fetch an interview session record by its session_id.

    Args:
        session_id: The ID of the session to fetch.

    Returns:
        A dictionary containing the session data if found, otherwise None.
    """
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("interview_sessions") \
            .select("*") \
            .eq("session_id", session_id) \
            .execute()

        if not result.data:
            logger.warning(f"No session found for session_id: {session_id}")
            return None

        session = result.data[0]

        # Ensure JSONB fields are properly parsed (if returned as strings)
        if isinstance(session.get("meta"), str):
            session["meta"] = json.loads(session["meta"])
        if isinstance(session.get("conversation_history"), str):
            session["conversation_history"] = json.loads(session["conversation_history"])

        logger.info(f"Fetched interview session: {session_id}")
        return session

    except Exception as e:
        logger.error(f"Error fetching interview session: {e}")
        raise
# =========================== UTILITY FUNCTIONS ====================================================

@retry_on_failure(max_retries=3)
async def delete_resume(res_id: str) -> bool:
    """Delete a resume"""
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("Resumes").delete().eq("res_id", res_id).execute()
        logger.info(f"Resume deleted: {res_id}")
        return True
    except Exception as e:
        logger.error(f"Error deleting resume: {e}")
        return False



# =========================== UPDATE OPERATIONS =================================================


@retry_on_failure(max_retries=3)
async def update_resume(res_id: str, updates: Dict[str, Any]) -> bool:
    """Update resume information"""
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("Resumes") \
                 .update(updates) \
                 .eq("res_id", res_id) \
                 .execute()
        
        logger.info(f"Resume updated: {res_id}")
        return True
    except Exception as e:
        logger.error(f"Error updating resume: {e}")
        return False

@retry_on_failure(max_retries=3)
async def update_session(session_id: int, updates: Dict[str, Any]) -> bool:
    """Update session information (name, summary)"""
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("Sessions") \
                 .update(updates) \
                 .eq("session_id", session_id) \
                 .execute()
        
        logger.info(f"Session updated: {session_id}")
        return True
    except Exception as e:
        logger.error(f"Error updating session: {e}")
        return False

# =========================== DELETE OPERATIONS ==================================================



# =========================== HEALTH CHECK ==========================================================

async def health_check() -> Dict[str, Any]:
    """Check database connection health"""
    try:
        supabase = await conn_manager.get_client()
        
        # Try a simple query
        result = await supabase.table("Users").select("user_id").limit(1).execute()
        
        return {
            "status": "healthy",
            "timestamp": datetime.now().isoformat(),
            "connection": "active"
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return {
            "status": "unhealthy",
            "timestamp": datetime.now().isoformat(),
            "error": str(e)
        }

# =========================== CLEANUP ===========================================================

async def cleanup():
    """Cleanup resources (call this when shutting down)"""
    await conn_manager.close()
    logger.info("Database connections closed")

# ---------------- EXAMPLE USAGE ----------------

