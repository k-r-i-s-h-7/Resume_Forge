import os
import logging
import uuid
from supabase import create_async_client, AsyncClient
from datetime import datetime
from typing import Optional, List, Dict, Any
import asyncio
from functools import wraps
from app.config import get_logger, setup_logging
from app.utils import SupabaseConnectionManager

class ValidationError(Exception):
    pass

setup_logging()
logger = get_logger(__name__)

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
