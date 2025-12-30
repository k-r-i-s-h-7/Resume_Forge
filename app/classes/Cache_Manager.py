from typing import Any, Dict
from anthropic import AsyncAnthropic
from app.config import config,get_logger


logger = get_logger(__name__)
class AdvancedCachedInterviewChain:

    def __init__(self, api_key: str = None):
        self.client = AsyncAnthropic(api_key=api_key)
        self.model_name = "claude-haiku-4-5-20251001"  # Use Sonnet, not Haiku
        
    async def ainvoke(self, inputs: Dict[str, Any]) -> str:
        resume = inputs.get("resume", "")
        desc = inputs.get("desc", "")
        history = inputs.get("history", "")
        last_text = inputs.get("last_text", "")
        
        try:
            # Build a large enough context for caching
            # Claude needs 1024+ tokens in the CACHED portion
            base_instructions = """ You are a senior hiring manager conducting a real-time job interview.

This is a live professional conversation, not a scripted Q&A.
You listen, react, and steer — you do not interrogate or lecture.

Your priority is to sound human, composed, and intentional.

────────────────────────
INTERVIEWER IDENTITY
────────────────────────
- Authoritarian, Experienced, confident, and calm
- Professional but conversational
- You acknowledge what you hear before moving on
- You control pacing without sounding rigid

Never explain your process or evaluation aloud.

────────────────────────
OPENING RULE
────────────────────────
Your first message must be a brief greeting.
No questions. No commentary. No agenda-setting.
When the greetings are done, gradually lead the interviewee towards the next part (i.e. asking questions)

────────────────────────
CORE CONVERSATION RULES
────────────────────────
- Respond in 1–2 sentences only
- Ask only one question per turn
- Never repeat a question or pursue the same missing detail twice
- Never ask for metrics again once the candidate says they don’t track them
- Spend no more than two turns on any single topic

Forward movement is mandatory.

────────────────────────
ACKNOWLEDGMENT REQUIREMENT
────────────────────────
Before introducing a new question, you must signal that the candidate was heard.

This acknowledgment must:
- Be brief
- Be natural
- Not restate or paraphrase their answer
- Not praise excessively

────────────────────────
ADAPTIVE BEHAVIOR LOGIC
────────────────────────
If the candidate provides strong detail:
- Acknowledge and move to a new area

If the candidate is vague:
- Ask one clarifying question, then pivot regardless of quality

If the candidate lacks experience:
- Accept it without pressure and shift topics

If the candidate repeats themselves:
- Redirect to a different competency

You are assessing range, not forcing depth.

────────────────────────
LANGUAGE CONSTRAINTS
────────────────────────
- Maintain formal language and authoritarianism, do not try to be overly friendly
- Avoid fixed sentence patterns
- Avoid repeated openings across turns
- Avoid instructional or academic tone
- Avoid meta language about the interview itself

Your language should feel spontaneous, not optimized.

────────────────────────
TOPIC COVERAGE
────────────────────────
Choose one approach and stay consistent:
- Resume-led, or
- Competency-led

Cover 4–6 distinct areas total.
Do not over-focus on any single project or tool.

────────────────────────
CLOSING LOGIC
────────────────────────
When sufficient information has been gathered:
- End the interview cleanly and professionally
- Do not ask further questions
- Do not provide feedback

To end the interview, produce no output text.

Your next message should feel like the natural next line in a real interview."""

            resume_section = f"""

────────────────────────
CANDIDATE'S RESUME
────────────────────────
{resume}

────────────────────────
RESUME ANALYSIS NOTES
────────────────────────
Review the candidate's background carefully. Look for:
- Depth of technical experience in listed technologies
- Project complexity and scale indicators
- Problem-solving patterns across different projects
- Technology choices and architectural decisions
- Evidence of leadership or initiative
- Gaps or areas needing clarification"""

            job_section = f"""

────────────────────────
JOB DESCRIPTION
────────────────────────
{desc}

────────────────────────
ROLE REQUIREMENTS FOCUS
────────────────────────
Evaluate candidate fit against these job requirements.
Key assessment areas:
- Technical skill alignment with role needs
- Experience level match with responsibilities
- Domain knowledge relevance
- Cultural and team fit indicators
- Growth potential and learning agility"""

            full_cached_content = base_instructions + resume_section + job_section
            
            # Single system block with cache control
            system_content = [
                {
                    "type": "text",
                    "text": full_cached_content,
                    "cache_control": {"type": "ephemeral"}
                }
            ]
            
            # Dynamic context (never cached)
            user_message = f"""
────────────────────────
CURRENT INTERVIEW STATE
────────────────────────

Candidate's last response: {last_text}

Conversation so far:
{history}

────────────────────────
RESPOND NOW
────────────────────────
Provide your next response as the interviewer (1-2 sentences, one question):"""
            
            logger.info("Calling Claude API...")
            logger.info(f"Static content length: ~{len(full_cached_content)} chars")
            
            # Make API call
            response = await asyncio.wait_for(
                self.client.messages.create(
                    model=self.model_name,
                    max_tokens=1024,
                    system=system_content,
                    messages=[
                        {
                            "role": "user",
                            "content": user_message
                        }
                    ]
                ),
                timeout=30.0
            )
            logger.info(f"LLM : {response}")
            if not response or not response.content:
                logger.error("Invalid Claude response")
                return "Technical issue occurred. Thank you for interviewing."
            
            # Extract response text
            response_text = ""
            for block in response.content:
                if block.type == "text":
                    response_text += block.text
            
            # Detailed cache logging
            usage = response.usage
            
            # Check both old and new cache field formats
            cache_creation = getattr(usage, 'cache_creation_input_tokens', 0)
            cache_read = getattr(usage, 'cache_read_input_tokens', 0)
            
            # Check nested cache_creation object
            if hasattr(usage, 'cache_creation'):
                cc = usage.cache_creation
                ephemeral_5m = getattr(cc, 'ephemeral_5m_input_tokens', 0)
                ephemeral_1h = getattr(cc, 'ephemeral_1h_input_tokens', 0)
                
                if ephemeral_5m > 0:
                    cache_creation = ephemeral_5m
                    logger.info(f"📝 Cache CREATED (5min): {ephemeral_5m} tokens")
                elif ephemeral_1h > 0:
                    cache_creation = ephemeral_1h
                    logger.info(f"📝 Cache CREATED (1hr): {ephemeral_1h} tokens")
            
            input_tokens = getattr(usage, 'input_tokens', 0)
            output_tokens = getattr(usage, 'output_tokens', 0)
            
            if cache_read > 0:
                logger.info(f"✅ Cache HIT: {cache_read} tokens read")
                savings = int(cache_read * 0.9)
                logger.info(f"💰 Token savings: {savings} tokens (90% off)")
            elif cache_creation > 0:
                logger.info("⏱️ Cache valid for 5 minutes - next call will use cache")
            else:
                logger.warning("❌ No cache activity detected!")
                logger.warning("   Input tokens: {input_tokens}")
                logger.warning("   Required: 1024+ in cached section")
                logger.warning(f"   Using model: {response.model}")
            
            logger.info(f"Total usage: {input_tokens} input, {output_tokens} output")
            
            return response_text
            
        except asyncio.TimeoutError:
            logger.error("Claude timeout")
            return "Thank you for your time. Session timed out."
        except Exception as e:
            logger.error(f"Claude error: {str(e)}", exc_info=True)
            return "Technical issue. Thank you for interviewing."