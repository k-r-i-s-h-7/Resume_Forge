import os
import logging
import uuid
from supabase import create_async_client, AsyncClient
from datetime import datetime
from typing import Optional, List, Dict, Any
import asyncio
from functools import wraps
from app.config import get_logger, setup_logging
from app.database import conn_manager, retry_on_failure
import json

logger = get_logger(__name__)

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

# ==============         CRUD           ======================================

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
