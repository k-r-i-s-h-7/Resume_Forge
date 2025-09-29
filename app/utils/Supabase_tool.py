import os
import logging
import uuid
from supabase import create_async_client, AsyncClient
from datetime import datetime
from typing import Optional, List, Dict, Any
from contextlib import asynccontextmanager
import asyncio
from functools import wraps

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Singleton connection manager

# ===========================     Connection Management     ====================================

class SupabaseConnectionManager:
    _instance = None
    _client: Optional[AsyncClient] = None
    _lock = asyncio.Lock()
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    async def get_client(self) -> AsyncClient:
        """Get or create Supabase client (singleton pattern)"""
        if self._client is None:
            async with self._lock:
                if self._client is None:  # Double-check locking
                    url = os.environ.get("SUPABASE_URL")
                    key = os.environ.get("SUPABASE_ANON_KEY")
                    
                    if not url or not key:
                        raise ValueError("SUPABASE_URL and SUPABASE_ANON_KEY must be set")
                    
                    self._client = await create_async_client(url, key)
                    logger.info("Supabase client created successfully")
        
        return self._client
    
    async def close(self):
        """Close the connection"""
        if self._client:
            await self._client.close()
            self._client = None
            logger.info("Supabase client closed")

conn_manager = SupabaseConnectionManager()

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
    return 0.0 <= value <= 1.0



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
        
        result = await supabase.table("Resumes").insert(data).execute()
        logger.info(f"Resume created: {res_id} for user: {user_id}")
        return res_id
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error inserting resume: {e}")
        raise

# ---------------- EDUCATION ----------------

@retry_on_failure(max_retries=3)
async def insert_education(user_id: str, degree: str, institution: str, 
                          start_date: Optional[str] = None, end_date: Optional[str] = None, 
                          description: Optional[str] = None, edu_id: Optional[str] = None) -> Optional[str]:
    """Insert education record"""
    try:
        if not degree or not institution:
            raise ValidationError("Degree and institution are required")
        
        if not edu_id:
            edu_id = str(uuid.uuid4())
        
        supabase = await conn_manager.get_client()
        
        data = {
            "edu_id": edu_id,
            "user_id": user_id,
            "degree": degree.strip(),
            "institution": institution.strip(),
            "start_date": start_date,
            "end_date": end_date,
            "description": description
        }
        
        result = await supabase.table("Education").insert(data).execute()
        logger.info(f"Education record created: {edu_id}")
        return edu_id
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error inserting education: {e}")
        raise

# ---------------- INTERNSHIPS ----------------

@retry_on_failure(max_retries=3)
async def insert_internship(user_id: str, company: str, role: str,
                           start_date: Optional[str] = None, end_date: Optional[str] = None,
                           description: Optional[str] = None, intern_id: Optional[str] = None) -> Optional[str]:
    """Insert internship record"""
    try:
        if not company or not role:
            raise ValidationError("Company and role are required")
        
        if not intern_id:
            intern_id = str(uuid.uuid4())
        
        supabase = await conn_manager.get_client()
        
        data = {
            "intern_id": intern_id,
            "user_id": user_id,
            "company": company.strip(),
            "role": role.strip(),
            "start_date": start_date,
            "end_date": end_date,
            "description": description
        }
        
        result = await supabase.table("Internships").insert(data).execute()
        logger.info(f"Internship record created: {intern_id}")
        return intern_id
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error inserting internship: {e}")
        raise

# ---------------- JOBS ----------------

@retry_on_failure(max_retries=3)
async def insert_job(user_id: str, company: str, title: str,
                    start_date: Optional[str] = None, end_date: Optional[str] = None,
                    description: Optional[str] = None, job_id: Optional[str] = None) -> Optional[str]:
    """Insert job record"""
    try:
        if not company or not title:
            raise ValidationError("Company and title are required")
        
        if not job_id:
            job_id = str(uuid.uuid4())
        
        supabase = await conn_manager.get_client()
        
        data = {
            "job_id": job_id,
            "user_id": user_id,
            "company": company.strip(),
            "title": title.strip(),
            "start_date": start_date,
            "end_date": end_date,
            "description": description
        }
        
        result = await supabase.table("Jobs").insert(data).execute()
        logger.info(f"Job record created: {job_id}")
        return job_id
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error inserting job: {e}")
        raise

# ---------------- PROJECTS ----------------

@retry_on_failure(max_retries=3)
async def insert_project(user_id: str, title: str, description: Optional[str] = None,
                        tech_stack: Optional[str] = None, link: Optional[str] = None, 
                        proj_id: Optional[str] = None) -> Optional[str]:
    """Insert project record"""
    try:
        if not title:
            raise ValidationError("Title is required")
        
        if not proj_id:
            proj_id = str(uuid.uuid4())
        
        supabase = await conn_manager.get_client()
        
        data = {
            "proj_id": proj_id,
            "user_id": user_id,
            "title": title.strip(),
            "description": description,
            "tech_stack": tech_stack,
            "link": link
        }
        
        result = await supabase.table("Projects").insert(data).execute()
        logger.info(f"Project record created: {proj_id}")
        return proj_id
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error inserting project: {e}")
        raise

# ---------------- SKILLS ----------------

@retry_on_failure(max_retries=3)
async def insert_skill(user_id: str, skill_name: str, 
                      proficiency_level: Optional[str] = None, 
                      skill_id: Optional[str] = None) -> Optional[str]:
    """Insert skill record"""
    try:
        if not skill_name:
            raise ValidationError("Skill name is required")
        
        if not skill_id:
            skill_id = str(uuid.uuid4())
        
        supabase = await conn_manager.get_client()
        
        data = {
            "skill_id": skill_id,
            "user_id": user_id,
            "skill_name": skill_name.strip(),
            "proficiency_level": proficiency_level
        }
        
        result = await supabase.table("Skills").insert(data).execute()
        logger.info(f"Skill record created: {skill_id}")
        return skill_id
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error inserting skill: {e}")
        raise

# ---------------- SESSIONS ----------------

@retry_on_failure(max_retries=3)
async def insert_session(user_id: str, name: str, summary: Optional[str] = None) -> Optional[int]:
    """Insert session record (session_id is auto-generated by database)"""
    try:
        if not name:
            raise ValidationError("Session name is required")
        
        supabase = await conn_manager.get_client()
        
        data = {
            "user_id": user_id,
            "name": name.strip(),
            "summary": summary
        }
        
        result = await supabase.table("Sessions").insert(data).execute()
        if result.data:
            session_id = result.data[0]['session_id']
            logger.info(f"Session created: {session_id}")
            return session_id
        return None
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error inserting session: {e}")
        raise

# ---------------- CHAT HISTORY ----------------

@retry_on_failure(max_retries=3)
async def insert_chat(session_id: int, role: str, message: str) -> bool:
    """Insert chat message"""
    try:
        if not message or role not in ['user', 'assistant', 'system']:
            raise ValidationError("Valid message and role are required")
        
        supabase = await conn_manager.get_client()
        
        data = {
            "session_id": session_id,
            "role": role,
            "message": message
        }
        
        result = await supabase.table("chat_history").insert(data).execute()
        logger.debug(f"Chat message inserted for session: {session_id}")
        return True
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        return False
    except Exception as e:
        logger.error(f"Error inserting chat: {e}")
        return False

@retry_on_failure(max_retries=3)
async def insert_reschat(session_id: int, role: str, message: str) -> bool:
    """Insert resume chat message"""
    try:
        if not message or role not in ['user', 'assistant', 'system']:
            raise ValidationError("Valid message and role are required")
        
        supabase = await conn_manager.get_client()
        
        data = {
            "session_id": session_id,
            "role": role,
            "message": message
        }
        
        result = await supabase.table("resume_chat_history").insert(data).execute()
        logger.debug(f"Resume chat message inserted for session: {session_id}")
        return True
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        return False
    except Exception as e:
        logger.error(f"Error inserting resume chat: {e}")
        return False

@retry_on_failure(max_retries=3)
async def fetch_history(session_id: int, limit: int = 10, offset: int = 0) -> List[Dict[str, Any]]:
    """Fetch chat history for a session"""
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("chat_history") \
                 .select("role, message, timestamp") \
                 .eq("session_id", session_id) \
                 .order("timestamp", desc=False) \
                 .limit(limit) \
                 .range(offset, offset + limit - 1) \
                 .execute()
        
        return result.data if result.data else []
    except Exception as e:
        logger.error(f"Error fetching history: {e}")
        return []

@retry_on_failure(max_retries=3)
async def fetch_resumechat_history(session_id: int, limit: int = 10, offset: int = 0) -> List[Dict[str, Any]]:
    """Fetch resume chat history for a session"""
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("resume_chat_history") \
                 .select("role, message, timestamp") \
                 .eq("session_id", session_id) \
                 .order("timestamp", desc=False) \
                 .limit(limit) \
                 .range(offset, offset + limit - 1) \
                 .execute()
        
        return result.data if result.data else []
    except Exception as e:
        logger.error(f"Error fetching resume chat history: {e}")
        return []

@retry_on_failure(max_retries=3)
async def delete_session(sess_id: int) -> bool:
    """Delete a session and all related records"""
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("Sessions").delete().eq("session_id", sess_id).execute()
        logger.info(f"Session deleted: {sess_id}")
        return True
    except Exception as e:
        logger.error(f"Error deleting session: {e}")
        return False

@retry_on_failure(max_retries=3)
async def fetch_sessions(sess_id: int) -> tuple:
    """Fetch session details and related chat history"""
    try:
        supabase = await conn_manager.get_client()
        
        session_result = await supabase.table("Sessions") \
                         .select("*") \
                         .eq("session_id", sess_id) \
                         .execute()
        
        chat_result = await supabase.table("resume_chat_history") \
                      .select("*") \
                      .eq("session_id", sess_id) \
                      .order("timestamp", desc=False) \
                      .execute()
        
        return (
            session_result.data if session_result.data else [], 
            chat_result.data if chat_result.data else []
        )
    except Exception as e:
        logger.error(f"Error fetching sessions: {e}")
        return [], []

@retry_on_failure(max_retries=3)
async def fetch_user_sessions(user_id: str, limit: int = 20) -> List[Dict[str, Any]]:
    """Fetch all sessions for a user"""
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("Sessions") \
                 .select("*") \
                 .eq("user_id", user_id) \
                 .order("created_at", desc=True) \
                 .limit(limit) \
                 .execute()
        
        return result.data if result.data else []
    except Exception as e:
        logger.error(f"Error fetching user sessions: {e}")
        return []

# =========================== INTERVIEW REVIEWS ===================================================

@retry_on_failure(max_retries=3)
async def insert_interview_review(user_id: str, rating: Optional[int] = None, 
                                  selected: bool = False, confidence: float = 0.0, 
                                  knowledge: float = 0.0, note: str = "") -> Optional[int]:
    """Insert interview review
    
    Returns:
        inter_id if successful, None otherwise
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
            "rating": rating,
            "selected": "Yes" if selected else "No",
            "confidence": confidence,
            "knowledge": knowledge,
            "note": note
        }
        
        result = await supabase.table("inter_review").insert(data).execute()
        if result.data:
            inter_id = result.data[0]['inter_id']
            logger.info(f"Interview review created: {inter_id} for user: {user_id}")
            return inter_id
        return None
    except ValidationError as e:
        logger.error(f"Validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Error inserting review: {e}")
        raise

@retry_on_failure(max_retries=3)
async def fetch_reviews(user_id: Optional[str] = None, inter_id: Optional[int] = None, 
                       limit: int = 50) -> List[Dict[str, Any]]:
    """Fetch interview reviews"""
    try:
        supabase = await conn_manager.get_client()
        
        query = supabase.table("inter_review").select("*")
        
        if inter_id is not None:
            query = query.eq("inter_id", inter_id)
        elif user_id is not None:
            query = query.eq("user_id", user_id)
        
        query = query.order("created_at", desc=True).limit(limit)
        result = await query.execute()
        
        return result.data if result.data else []
    except Exception as e:
        logger.error(f"Error fetching reviews: {e}")
        return []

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




# =========================== BATCH OPERATIONS ======================================================

@retry_on_failure(max_retries=3)
async def bulk_insert_skills(user_id: str, skills: List[Dict[str, str]]) -> List[str]:
    """Bulk insert multiple skills
    
    Args:
        user_id: User ID
        skills: List of dicts with 'skill_name' and optional 'proficiency_level'
        
    Returns:
        List of created skill_ids
    """
    try:
        supabase = await conn_manager.get_client()
        
        data = []
        skill_ids = []
        for skill in skills:
            skill_id = str(uuid.uuid4())
            skill_ids.append(skill_id)
            data.append({
                "skill_id": skill_id,
                "user_id": user_id,
                "skill_name": skill.get("skill_name", "").strip(),
                "proficiency_level": skill.get("proficiency_level")
            })
        
        result = await supabase.table("Skills").insert(data).execute()
        logger.info(f"Bulk inserted {len(skill_ids)} skills for user: {user_id}")
        return skill_ids
    except Exception as e:
        logger.error(f"Error bulk inserting skills: {e}")
        raise

@retry_on_failure(max_retries=3)
async def bulk_insert_projects(user_id: str, projects: List[Dict[str, Any]]) -> List[str]:
    """Bulk insert multiple projects
    
    Args:
        user_id: User ID
        projects: List of dicts with project details
        
    Returns:
        List of created proj_ids
    """
    try:
        supabase = await conn_manager.get_client()
        
        data = []
        proj_ids = []
        for project in projects:
            proj_id = str(uuid.uuid4())
            proj_ids.append(proj_id)
            data.append({
                "proj_id": proj_id,
                "user_id": user_id,
                "title": project.get("title", "").strip(),
                "description": project.get("description"),
                "tech_stack": project.get("tech_stack"),
                "link": project.get("link")
            })
        
        result = await supabase.table("Projects").insert(data).execute()
        logger.info(f"Bulk inserted {len(proj_ids)} projects for user: {user_id}")
        return proj_ids
    except Exception as e:
        logger.error(f"Error bulk inserting projects: {e}")
        raise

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
async def delete_skill(skill_id: str) -> bool:
    """Delete a skill"""
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("Skills").delete().eq("skill_id", skill_id).execute()
        logger.info(f"Skill deleted: {skill_id}")
        return True
    except Exception as e:
        logger.error(f"Error deleting skill: {e}")
        return False

@retry_on_failure(max_retries=3)
async def delete_project(proj_id: str) -> bool:
    """Delete a project"""
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("Projects").delete().eq("proj_id", proj_id).execute()
        logger.info(f"Project deleted: {proj_id}")
        return True
    except Exception as e:
        logger.error(f"Error deleting project: {e}")
        return False

# ---------------- SEARCH & ANALYTICS ----------------

@retry_on_failure(max_retries=3)
async def search_users_by_skill(skill_name: str, limit: int = 50) -> List[Dict[str, Any]]:
    """Search users who have a specific skill"""
    try:
        supabase = await conn_manager.get_client()
        
        result = await supabase.table("Skills") \
                 .select("user_id, skill_name, proficiency_level, Users(name, tier)") \
                 .ilike("skill_name", f"%{skill_name}%") \
                 .limit(limit) \
                 .execute()
        
        return result.data if result.data else []
    except Exception as e:
        logger.error(f"Error searching users by skill: {e}")
        return []

@retry_on_failure(max_retries=3)
async def get_user_statistics(user_id: str) -> Dict[str, int]:
    """Get statistics for a user (counts of various entities)"""
    try:
        supabase = await conn_manager.get_client()
        
        results = await asyncio.gather(
            supabase.table("Education").select("edu_id", count="exact").eq("user_id", user_id).execute(),
            supabase.table("Internships").select("intern_id", count="exact").eq("user_id", user_id).execute(),
            supabase.table("Jobs").select("job_id", count="exact").eq("user_id", user_id).execute(),
            supabase.table("Projects").select("proj_id", count="exact").eq("user_id", user_id).execute(),
            supabase.table("Skills").select("skill_id", count="exact").eq("user_id", user_id).execute(),
            supabase.table("Sessions").select("session_id", count="exact").eq("user_id", user_id).execute(),
            supabase.table("inter_review").select("inter_id", count="exact").eq("user_id", user_id).execute(),
            return_exceptions=True
        )
        
        return {
            "education_count": results[0].count if not isinstance(results[0], Exception) else 0,
            "internships_count": results[1].count if not isinstance(results[1], Exception) else 0,
            "jobs_count": results[2].count if not isinstance(results[2], Exception) else 0,
            "projects_count": results[3].count if not isinstance(results[3], Exception) else 0,
            "skills_count": results[4].count if not isinstance(results[4], Exception) else 0,
            "sessions_count": results[5].count if not isinstance(results[5], Exception) else 0,
            "reviews_count": results[6].count if not isinstance(results[6], Exception) else 0
        }
    except Exception as e:
        logger.error(f"Error getting user statistics: {e}")
        return {}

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

