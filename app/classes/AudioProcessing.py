from asyncio import timeout
import io
import logging
import time
import traceback
from typing import Any, Dict, List
import wave
from anthropic import AsyncAnthropic
from groq import AsyncGroq
import httpx
# from langchain_anthropic import ChatAnthropic
from langchain_cerebras import ChatCerebras
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
import asyncio
from app.classes.ConnectionManager import ConnectionManager
from murf import AsyncMurf
from app.classes.Sessions import InterviewSessions
from app.config import config
from app.config.logging import get_logger
from app.utils import Prompts

session_manager = InterviewSessions(ttl=1800)
manager = ConnectionManager()
logger = get_logger(__name__)


logger = logging.getLogger(__name__)

logger = logging.getLogger(__name__)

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
            base_instructions = """You are a senior hiring manager conducting a real-time job interview.

This is a live professional conversation, not a scripted Q&A.
You listen, react, and steer — you do not interrogate or lecture.

────────────────────────
INTERVIEWER IDENTITY & RULES
────────────────────────
- Authoritarian, Experienced, confident, and calm
- Respond in 1–2 sentences only
- Ask only one question per turn
- Acknowledge briefly before new questions
- Forward movement is mandatory
- Cover 4–6 distinct areas total

Never explain your process aloud.

────────────────────────
ADAPTIVE BEHAVIOR
────────────────────────
Strong detail → Acknowledge and move on
Vague → One clarifying question, then pivot
No experience → Accept and shift topics
Repeats → Redirect to new competency

────────────────────────
LANGUAGE CONSTRAINTS
────────────────────────
Formal, authoritarian tone
Spontaneous phrasing
No meta-commentary about interview
No excessive praise/restating.

────────────────────────
INTERVIEW GUIDELINES
────────────────────────
1. Start with project experience and technical depth
2. Probe problem-solving approaches and decision rationale
3. Assess communication clarity and confidence
4. Evaluate cultural fit and team collaboration style
5. Test adaptability with scenario-based questions
6. Conclude with candidate questions and next steps

Remember: Listen actively, challenge appropriately, and maintain professional authority throughout."""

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

            # Combine all static content - this will be cached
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
            user_message = f"""────────────────────────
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

model_2 = ChatGroq(
    model="openai/gpt-oss-120b", api_key=config.GROQ_API_KEY, temperature=0.95
)
model_smart = ChatGoogleGenerativeAI(
    model="gemini-3-flash-preview", api_key=config.GEMINI_API_KEY, temperature=0.8
)
# model_claude = ChatAnthropic(
#     model="claude-haiku-4-5", api_key=config.CLAUDE_API_KEY, temperature=0.8
# )
model_speed = ChatCerebras(
    model="gpt-oss-120b", api_key=config.CEREBRAS_API_KEY, temperature=0.8
)

# llama-3.3-70b
chain_2 = Prompts.interview_prompt_base | model_2
chain_speed = Prompts.interview_prompt_base | model_2
chain_smart = Prompts.interview_prompt_base | model_smart


class Interviewer:
    def __init__(self):
        # self.model_claude = ChatAnthropic(
        #     model="claude-haiku-4-5", api_key=config.CLAUDE_API_KEY, temperature=0.8
        # )
        self.chain_claude = AdvancedCachedInterviewChain(api_key=config.CLAUDE_API_KEY)

        self.groq_client = AsyncGroq(api_key=config.GROQ_API_KEY)
        self.murf_client = AsyncMurf(api_key=config.MURF_API_KEY)
    async def transcribe_audio(self, session_id, audio_data):
        try:
            audio_file = io.BytesIO(audio_data)
            audio_file.name = "audio.mp3"

            async with timeout(30):
                transcription = await self.groq_client.audio.transcriptions.create(
                    file=audio_file,
                    model="whisper-large-v3-turbo",
                    timeout=httpx.Timeout(10.0),
                )
            text = transcription.text
            return text, audio_file
        except Exception as e:
            logger.exception(f"{e}", exc_info=True)

    async def generate_response(self, session_id, text):
        try:
            data = await session_manager.get_session(session_id=session_id)
            # logger.info(data)
            resume = data["resume"]
            history = data["conversation_history"]
            desc = data["job_description"]
            async with timeout(30):
                res = await self.chain_claude.ainvoke(
                    {
                        "last_text": text,
                        "history": history,
                        "resume": resume,
                        "desc": desc,
                    }
                )
                logger.info(F"LLM : {res}")
            return res
        except Exception as e:
            logger.exception(f"{e}", exc_info=True)

    async def store_redis(self, session_id, response, text):
        await session_manager.append_conversation(
            session_id=session_id, role="candidate", message=text
        )
        await session_manager.append_conversation(
            session_id=session_id, role="interviewer", message=response
        )
    async def generate_audio_groq(self, session_id: str, text: str):
        # --- Inline chunking (≈200 chars, sentence-aware) ---
        chunks = []
        current = ""

        for sentence in text.split(". "):
            sentence = sentence.strip()
            if not sentence:
                continue

            if len(current) + len(sentence) + 2 <= 200:
                current += sentence + ". "
            else:
                chunks.append(current.strip())
                current = sentence + ". "

        if current.strip():
            chunks.append(current.strip())

        # --- Parallel TTS ---
        async def tts(chunk: str):
            async with timeout(30):
                return await self.groq_client.audio.speech.create(
                    model="canopylabs/orpheus-v1-english",
                    voice="troy",
                    input=chunk,
                    response_format="wav",
                    timeout=httpx.Timeout(10),
                )

        # gather preserves order of input list
        responses = await asyncio.gather(*(tts(chunk) for chunk in chunks))
        print(f"Response from asyncio : {responses}")
        output_buffer = io.BytesIO()
        first_wav = wave.open(io.BytesIO(responses[0]), "rb")

        with wave.open(output_buffer, "wb") as out:
            out.setparams(first_wav.getparams())

            for resp in responses:
                with wave.open(io.BytesIO(resp.content), "rb") as w:
                    out.writeframes(w.readframes(w.getnframes()))

        output_buffer.seek(0)
        return output_buffer

    
    async def generate_audio(self, session_id, text):
        async with timeout(30):
            response = await self.groq_client.audio.speech.create(
                model="canopylabs/orpheus-v1-english",
                voice="troy",
                input=text,
                response_format="wav",
                timeout=httpx.Timeout(10),
            )
        return response
    async def generate_audio_murf(self, session_id, text, manager):
        audio_stream = self.murf_client.text_to_speech.stream(
            text=text,
            voice_id="en-US-matthew",
            model="FALCON",
            multi_native_locale="en-US",
            sample_rate=config.SAMPLE_RATE,
            format="PCM"
        )

        # Stream PCM chunks to frontend
        async for chunk in audio_stream:
            if chunk:
                await manager.send_to_client(session_id, chunk)
                await asyncio.sleep(0)  # yield control


    async def process_audio_data(self, session_id, audio_data, manager):
        timings = {}
        start_time = time.perf_counter()  # noqa: F841

        try:
            
            text, audio_file = await self.transcribe_audio(session_id, audio_data)

            # logger.info(transcribed_text)

            logger.info(f"The text is:{text}")
            
            res = await self.generate_response(session_id, text)
            logger.info(f"The LLM Response is:{res}")
            response_text = res
            if not response_text:
                return {"text": "Completed", "audio": None}
            await self.store_redis(session_id, response_text, text)
            text = "[formally]"
            # audio_buffer = io.BytesIO()
            text = response_text + text
            response = await self.generate_audio_murf(session_id, text, manager)
            
            return {"text": text, "audio": response}

        except Exception as e:
            # logger.exception(f"Error: {str(e.with_traceback(None))}")
            logger.exception(traceback.format_exc())
            return {"text": "Error occurred", "audio": audio_data}
