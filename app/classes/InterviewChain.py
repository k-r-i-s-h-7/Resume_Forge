import asyncio
from typing import Any, Dict
from anthropic import AsyncAnthropic
from app.utils import Prompts
from app.config.logging import get_logger

logger = get_logger(__name__)
class AdvancedCachedInterviewChain:
    def __init__(self, api_key: str = None):
        self.client = AsyncAnthropic(api_key=api_key)
        self.model_name = "claude-haiku-4-5-20251001"  # Use Sonnet 4 for better caching
        
    async def ainvoke(self, inputs: Dict[str, Any]) -> str:
        resume = inputs.get("resume", "")
        desc = inputs.get("desc", "")
        history = inputs.get("history", "")
        last_text = inputs.get("last_text", "")
        
        try:
            # CRITICAL: Build large static context (1024+ tokens required)
            # This must be IDENTICAL across calls to get cache hits
            

            # Add padding to ensure we exceed 1024 tokens if needed
            resume_section = f"""
════════════════════════════════════════════════════════════════════════════════
CANDIDATE'S RESUME
════════════════════════════════════════════════════════════════════════════════

{resume}

This resume will be used as the foundation for evaluating the candidate's background,
experience, and qualifications. Pay close attention to:
- Years of experience in relevant technologies
- Progression of roles and responsibilities
- Specific projects and their outcomes
- Technical skills and their proficiency levels
- Educational background and certifications
- Any gaps or transitions in their career path

════════════════════════════════════════════════════════════════════════════════
"""

            job_section = f"""
════════════════════════════════════════════════════════════════════════════════
JOB DESCRIPTION
════════════════════════════════════════════════════════════════════════════════

{desc}

This job description outlines the requirements and expectations for the role.
Assess the candidate against these criteria:
- Required technical skills and experience levels
- Preferred qualifications and nice-to-haves
- Role responsibilities and expected deliverables
- Team structure and collaboration requirements
- Growth opportunities and career trajectory

════════════════════════════════════════════════════════════════════════════════
"""

            # Combine static content - this MUST be identical across calls
            static_content = Prompts.base_instructions + resume_section + job_section
            
            # Log token estimate (rough: ~4 chars per token)
            estimated_tokens = len(static_content) // 4
            logger.info(f"📊 Static content: ~{estimated_tokens} tokens (~{len(static_content)} chars)")
            
            if estimated_tokens < 1024:
                logger.warning(f"⚠️  Content below 1024 token minimum! Add more padding.")
            
            # CRITICAL: System message with cache control on static content only
            system_messages = [
                {
                    "type": "text",
                    "text": static_content,
                    "cache_control": {"type": "ephemeral"}  # Cache this block
                }
            ]
            
            # CRITICAL: Dynamic content goes in user message (NOT cached)
            # This changes every call, so it must NOT be in the cached section
            user_message = f"""Current interview context:

Candidate's last response: {last_text}

Conversation history so far:
{history}

Provide your next response as the interviewer (1-2 sentences, one question)."""

            logger.info("🔄 Calling Claude API with prompt caching...")
            
            # Make API call
            response = await asyncio.wait_for(
                self.client.messages.create(
                    model=self.model_name,
                    max_tokens=1024,
                    system=system_messages,  # Static cached content
                    messages=[
                        {
                            "role": "user",
                            "content": user_message  # Dynamic uncached content
                        }
                    ]
                ),
                timeout=30.0
            )
            
            # Extract text response
            response_text = ""
            for block in response.content:
                if block.type == "text":
                    response_text += block.text
            
            # DETAILED cache usage logging
            usage = response.usage
            
            # Log all available fields for debugging
            logger.info(f"📋 Full usage object: {usage}")
            
            # Input tokens (non-cached)
            input_tokens = getattr(usage, 'input_tokens', 0)
            output_tokens = getattr(usage, 'output_tokens', 0)
            
            # Cache read tokens (from existing cache)
            cache_read = getattr(usage, 'cache_read_input_tokens', 0)
            
            # Cache creation tokens (new cache being written)
            cache_creation = getattr(usage, 'cache_creation_input_tokens', 0)
            
            logger.info(f"📊 Token usage breakdown:")
            logger.info(f"   • Input tokens (uncached): {input_tokens}")
            logger.info(f"   • Output tokens: {output_tokens}")
            logger.info(f"   • Cache read tokens: {cache_read}")
            logger.info(f"   • Cache creation tokens: {cache_creation}")
            
            # Interpret results
            if cache_read > 0:
                logger.info(f"✅ CACHE HIT! Read {cache_read} tokens from cache")
                savings = cache_read - (cache_read // 10)  # 90% savings
                logger.info(f"💰 Cost savings: ~{savings} tokens (90% discount)")
                logger.info(f"🎯 Effective input: {input_tokens} new + {cache_read // 10} cached = {input_tokens + cache_read // 10}")
            elif cache_creation > 0:
                logger.info(f"📝 CACHE MISS - Creating new cache with {cache_creation} tokens")
                logger.info(f"⏱️  Cache valid for 5 minutes - next request will hit cache")
                logger.info(f"💡 First call pays full price: {input_tokens} tokens")
            else:
                logger.warning(f"❌ NO CACHE ACTIVITY!")
                logger.warning(f"   Possible issues:")
                logger.warning(f"   • Static content < 1024 tokens (currently ~{estimated_tokens})")
                logger.warning(f"   • Static content changed between calls")
                logger.warning(f"   • Model doesn't support caching: {self.model_name}")
                logger.warning(f"   • Cache expired (>5 min since last call)")
            
            total_cost_tokens = input_tokens + (cache_read // 10) + output_tokens
            logger.info(f"💵 Total cost equivalent: {total_cost_tokens} tokens")
            
            return response_text
            
        except asyncio.TimeoutError:
            logger.error("⏱️  Claude API timeout")
            return "Thank you for your time. Session timed out."
        except Exception as e:
            logger.error(f"❌ Claude API error: {str(e)}", exc_info=True)
            return "Technical issue. Thank you for interviewing."