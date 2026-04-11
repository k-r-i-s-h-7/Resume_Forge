import uuid
from typing import Optional, Dict, Any
import asyncio
from app.config import get_logger
from app.database import conn_manager, retry_on_failure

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
        result = await supabase.table("users").select("*").eq("user_id", user_id).execute()
        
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
        
        result = await supabase.table("users").insert(data).execute()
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
            supabase.table("users").select("*").eq("user_id", user_id).execute(),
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
        
        result = await supabase.table("users") \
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


@retry_on_failure(max_retries=3)
async def activate_user_subscription(
    user_id: str,
    plan_id: str,
    payment_details: Dict[str, Any]
) -> bool:
    """
    Handles:
    1. Store payment record
    2. Activate/update user subscription
    """

    try:
        from app.config import config
        

        plan_info = config.PRICING_PLANS.get(plan_id)
        if not plan_info:
            logger.error(f"Invalid plan_id: {plan_id}")
            return False

        supabase = await conn_manager.get_client()

        # -------------------------------
        # 1. STORE PAYMENT (idempotent)
        # -------------------------------
        payment_id = payment_details.get("razorpay_payment_id")

        existing_payment = await supabase.table("payments") \
            .select("id") \
            .eq("razorpay_payment_id", payment_id) \
            .execute()

        if not existing_payment.data:
            payment_data = {
                "user_id": user_id,
                "plan_id": plan_id,
                "razorpay_payment_id": payment_id,
                "razorpay_order_id": payment_details.get("razorpay_order_id"),
            }

            await supabase.table("payments").insert(payment_data).execute()
            logger.info(f"Payment stored: {payment_id}")
        else:
            logger.info(f"Payment already exists (idempotent): {payment_id}")

        # -------------------------------
        # 2. MAP PLAN → TIER
        # -------------------------------
        tier_name = plan_info["tier"]  # e.g. "pro"

        tier_resp = await supabase.table("subscription_tiers") \
            .select("id, monthly_credits") \
            .eq("name", tier_name) \
            .single() \
            .execute()

        if not tier_resp.data:
            logger.error(f"Tier not found: {tier_name}")
            return False

        tier_id = tier_resp.data["id"]
        credits = tier_resp.data["monthly_credits"]

        # -------------------------------
        # 3. UPSERT SUBSCRIPTION
        # -------------------------------
        existing_sub = await supabase.table("user_subscriptions") \
            .select("id") \
            .eq("user_id", user_id) \
            .eq("status", "active") \
            .execute()

        sub_data = {
            "user_id": user_id,
            "tier_id": tier_id,
            "tier_name": tier_name,
            "status": "active",
            "credits_remaining": credits,
        }

        if existing_sub.data:
            # UPDATE existing active subscription
            await supabase.table("user_subscriptions") \
                .update(sub_data) \
                .eq("user_id", user_id) \
                .eq("status", "active") \
                .execute()

            logger.info(f"Subscription updated for user {user_id} → {tier_name}")

        else:
            # INSERT new subscription
            await supabase.table("user_subscriptions") \
                .insert(sub_data) \
                .execute()

            logger.info(f"Subscription created for user {user_id} → {tier_name}")

        return True

    except Exception as e:
        logger.error(f"Subscription activation failed for user {user_id}: {e}")
        return False