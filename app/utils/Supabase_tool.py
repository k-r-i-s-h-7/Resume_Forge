import os
import logging
import uuid
from supabase import create_async_client, AsyncClient
from datetime import datetime
from typing import Optional, List, Dict, Any
import asyncio
from functools import wraps
from app.config import get_logger, setup_logging
from app.utils.SupabaseConnectionManager import conn_manager
import json
setup_logging()
logger = get_logger(__name__)

# Singleton connection manager

# ===========================     Connection Management     ====================================


# conn_manager = SupabaseConnectionManager()

def retry_on_failure(max_retries=3, delay=1):
    """   Defines the Retry logic for the Operations   """
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            for attempt in range(max_retries):
                try:
                    return await func(*args, **kwargs)
                except Exception as e:
                    if attempt == max_retries - 1:
                        logger.error(f"Failed after {max_retries} attempts: {e}")
                        raise
                    logger.warning(f"Attempt {attempt + 1} failed: {e}. Retrying...")
                    await asyncio.sleep(delay * (attempt + 1))
            return None
        return wrapper
    return decorator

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

def validate_rating(rating: Optional[int]) -> bool:
    """Validate rating value"""
    if rating is None:
        return True
    return 1 <= rating <= 5

def validate_confidence(value: float) -> bool:
    """Validate confidence/knowledge score"""
    return 0.0 <= value <= 5.0



# ---------------- USERS ----------------

@retry_on_failure(max_retries=3)
async def insert_user(user_id: Optional[str] = None, name: str = "", tier: str = "free") -> Optional[str]:
    """Insert a new user
    
    Args:
        user_id: Optional user ID, will be generated if not provided
        name: User's name
        tier: User tier (free, pro, enterprise)
        
    Returns:
        user_id if successful, None otherwise
    """
    try:
        # Validation
        if not name or not name.strip():
            raise ValidationError("Name is required")
        
        if not validate_tier(tier):
            raise ValidationError(f"Invalid tier: {tier}")
        
        # Generate ID if not provided
        if not user_id:
            user_id = str(uuid.uuid4())
        
        supabase = await conn_manager.get_client()
        
        data = {
            "user_id": user_id,
            "name": name.strip(),
            "tier": tier
        }
        
        result = await supabase.table("Users").insert(data).execute()
        logger.info(f"User created: {user_id}")
        return user_id
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error inserting user: {e}")
        raise

@retry_on_failure(max_retries=3)
async def get_user(user_id: str) -> Optional[Dict[str, Any]]:
    """Get user by ID"""
    try:
        supabase = await conn_manager.get_client()
        result = await supabase.table("Users").select("*").eq("user_id", user_id).execute()
        
        if result.data:
            return result.data[0]
        return None
    except Exception as e:
        logger.error(f"Error fetching user {user_id}: {e}")
        return None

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
        if rating is not None and not validate_rating(rating):
            raise ValidationError("Rating must be between 1 and 5")
        
        if not validate_confidence(confidence):
            raise ValidationError("Confidence must be between 0.0 and 1.0")
        
        if not validate_confidence(knowledge):
            raise ValidationError("Knowledge must be between 0.0 and 1.0")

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
async def get_user_profile(user_id: str) -> Dict[str, Any]:
    """Get complete user profile including all related data"""
    try:
        supabase = await conn_manager.get_client()
        
        # Fetch all data in parallel
        results = await asyncio.gather(
            supabase.table("Users").select("*").eq("user_id", user_id).execute(),
            supabase.table("Education").select("*").eq("user_id", user_id).execute(),
            supabase.table("Internships").select("*").eq("user_id", user_id).execute(),
            supabase.table("Jobs").select("*").eq("user_id", user_id).execute(),
            supabase.table("Projects").select("*").eq("user_id", user_id).execute(),
            supabase.table("Skills").select("*").eq("user_id", user_id).execute(),
            supabase.table("Resumes").select("*").eq("user_id", user_id).execute(),
            return_exceptions=True
        )
        
        return {
            "user": results[0].data if not isinstance(results[0], Exception) else [],
            "education": results[1].data if not isinstance(results[1], Exception) else [],
            "internships": results[2].data if not isinstance(results[2], Exception) else [],
            "jobs": results[3].data if not isinstance(results[3], Exception) else [],
            "projects": results[4].data if not isinstance(results[4], Exception) else [],
            "skills": results[5].data if not isinstance(results[5], Exception) else [],
            "resumes": results[6].data if not isinstance(results[6], Exception) else []
        }
    except Exception as e:
        logger.error(f"Error fetching user profile: {e}")
        return {}

@retry_on_failure(max_retries=3)
async def fetch_user_tier_info(user_id: str) -> Dict[str, Any]:
    """Fetch user tier information"""
    try:
        supabase = await conn_manager.get_client()
        
        sub_resp = await supabase.table("user_subscriptions") \
            .select("*, subscription_tiers(*)") \
            .eq("user_id", user_id) \
            .eq("status", "active") \
            .order("subscription_start", desc=True) \
            .limit(1) \
            .execute()
        
        if sub_resp.data and len(sub_resp.data) > 0:
            sub = sub_resp.data[0]
            tier = sub.get("subscription_tiers", {})
            return {
                "tier_name": tier.get("name", "free"),
                "rate_limits": tier.get("rate_limits", {"default": {"requests": 100, "window": 3600}}),
                "credits_remaining": sub.get("credits_remaining", 100)
            }
        
        # Fallback: treat as free tier
        return {
            "tier_name": "free",
            "rate_limits": {"default": {"requests": 100, "window": 3600}},
            "credits_remaining": 100
        }
    except Exception as e:
        logger.error(f"Error fetching user tier info: {e}")
        return {
            "tier_name": "free",
            "rate_limits": {"default": {"requests": 100, "window": 3600}},
            "credits_remaining": 100
        }



# =========================== UPDATE OPERATIONS =================================================

@retry_on_failure(max_retries=3)
async def update_user(user_id: str, updates: Dict[str, Any]) -> bool:
    """Update user information
    
    Args:
        user_id: User ID
        updates: Dict of fields to update (name, tier)
    """
    try:
        if "tier" in updates and not validate_tier(updates["tier"]):
            raise ValidationError(f"Invalid tier: {updates['tier']}")
        
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("Users") \
                 .update(updates) \
                 .eq("user_id", user_id) \
                 .execute()
        
        logger.info(f"User updated: {user_id}")
        return True
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error updating user: {e}")
        return False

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

@retry_on_failure(max_retries=3)
async def delete_user(user_id: str) -> bool:
    """Delete user and all related data (cascades automatically)"""
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("Users").delete().eq("user_id", user_id).execute()
        logger.info(f"User deleted: {user_id}")
        return True
    except Exception as e:
        logger.error(f"Error deleting user: {e}")
        return False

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

@retry_on_failure(max_retries=3)
async def get_recent_activity(user_id: str, days: int = 7) -> Dict[str, List[Dict[str, Any]]]:
    """Get recent activity for a user within the last N days"""
    try:
        supabase = await conn_manager.get_client()
        from datetime import timedelta
        
        cutoff_date = (datetime.now() - timedelta(days=days)).isoformat()
        
        results = await asyncio.gather(
            supabase.table("Sessions").select("*").eq("user_id", user_id).gte("created_at", cutoff_date).execute(),
            supabase.table("inter_review").select("*").eq("user_id", user_id).gte("created_at", cutoff_date).execute(),
            return_exceptions=True
        )
        
        return {
            "recent_sessions": results[0].data if not isinstance(results[0], Exception) else [],
            "recent_reviews": results[1].data if not isinstance(results[1], Exception) else []
        }
    except Exception as e:
        logger.error(f"Error getting recent activity: {e}")
        return {}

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

