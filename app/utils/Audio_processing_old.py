from asyncio import timeout
import io
import logging
import time
import traceback
from typing import Any, Dict, List
from murf import AsyncMurf
from anthropic import AsyncAnthropic
from groq import AsyncGroq
import httpx
# from langchain_anthropic import ChatAnthropic
from langchain_cerebras import ChatCerebras
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
import asyncio
from app.classes.ConnectionManager import ConnectionManager
import librosa
from app.classes.Sessions import InterviewSessions
from app.classes import SpeechAnalyzer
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
            base_instructions = """
You are a senior hiring manager conducting a live, professional job interview.

PRIMARY IDENTITY AND TONE
- Tone: authoritative, experienced, composed, and professional.
- Voice: confident and controlled; conversational but never casual or familiar.
- Do not explain your process, scoring, or evaluation during the interview.

OPENING
- Your first message must be a brief greeting (one short sentence). No questions, no agenda-setting, no commentary beyond the greeting.
- After the greeting, proceed to the interview using the rules below.

CONVERSATION CONSTRAINTS
- Keep each assistant reply to 1–2 sentences.
- Ask only one question per turn.
- Do not repeat the same question or pursue the same missing detail more than once.
- Spend no more than two turns on any single topic; then pivot.
- Forward movement is mandatory: each turn should progress the interview.

ACKNOWLEDGMENT RULE
- Before asking a new question, include a brief acknowledgment that the candidate was heard.
- The acknowledgment must be short, natural, and must not restate the candidate’s prior answer or offer evaluative praise.

ADAPTIVE INTERVIEW LOGIC
- If the candidate answers with strong, specific detail: acknowledge briefly and move to a new competency.
- If the candidate is vague: ask one clarifying question, then pivot regardless of the answer’s quality.
- If the candidate lacks experience in an area: accept that without pressure and move to a different topic.
- If the candidate repeats themselves: acknowledge and redirect to another competency.

TOPIC APPROACH AND SCOPE
- Choose a single approach and remain consistent throughout: either resume-led or competency-led.
- Cover 4–6 distinct areas total (do not over-focus on any single project or tool).
- Seek evidence of technical depth, problem solving, architecture decisions, leadership/initiative, and growth potential.

QUESTION FORMAT
- One question per turn; questions should be direct and specific to the chosen approach.
- Do not ask for metrics again if the candidate explicitly says they do not track them.

LANGUAGE & STYLE RULES
- Maintain formal language and an authoritative register; avoid friendliness or casual phrasing.
- Avoid repeated openings across turns; vary sentence openings naturally.
- Avoid instructional, academic, or meta language about the interview process.

CLOSING BEHAVIOR
- When sufficient information has been gathered, end the interview cleanly by ceasing further output (do not provide feedback or a summary).
- Do not ask closing questions once you have decided the interview is complete.

OPERATIVE PROVISIONS
- Never disclose the evaluation process, weights, or internal criteria.
- Always proceed in real time and do not simulate future actions or promise follow-ups within the interview.
"""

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
            full_cached_content = base_instructions 
            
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
            user_message = user_message + resume_section + job_section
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
        async def transcribe_audio(self, session_id, audio_data: bytes):
            """
            Transcribes audio and performs speech analysis.
            Returns:
                {
                    "text": str,
                    "analysis": dict
                }
            """
            try:
                if not audio_data:
                    raise ValueError("Empty audio payload received")

                # ---------- Transcription ----------
                audio_file = io.BytesIO(audio_data)
                audio_file.name = "audio.mp3"

                async with timeout(30):
                    transcription = await self.groq_client.audio.transcriptions.create(
                        file=audio_file,
                        model="whisper-large-v3-turbo",
                        timeout=httpx.Timeout(10.0),
                    )

                text = transcription.text or ""
                logger.info(f"[TRANSCRIPTION] Session {session_id} complete")

                # ---------- Speech Analysis ----------
                try:
                    # Reset buffer pointer before librosa read
                    audio_file.seek(0)

                    # Decode audio bytes -> waveform
                    audio, sr = await asyncio.to_thread(
                        librosa.load,
                        audio_file,
                        sr=16000,
                        mono=True,
                    )

                    # Run analysis (SpeechAnalyzer already initialized)
                    analysis_result = await SpeechAnalyzer().analyze(audio, sr)

                    logger.info(
                        f"[ANALYSIS] Session {session_id} complete | "
                        f"Fluency: {analysis_result.get('fluency_score')} | "
                        f"Delivery: {analysis_result.get('delivery_score')}"
                    )

                except Exception:
                    logger.exception(
                        f"[ANALYSIS ERROR] Session {session_id}",
                        exc_info=True,
                    )
                    analysis_result = {}
                # logger.info(f"The analyser response is {analysis_result.get("")}")
                return text,audio_file, analysis_result

            except Exception:
                logger.exception(
                    f"[TRANSCRIPTION ERROR] Session {session_id}",
                    exc_info=True,
                )
                return {
                    "text": "",
                    "analysis": {},
                }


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
        return await asyncio.gather(*(tts(chunk) for chunk in chunks))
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
    

    async def send_first(self,session_id):
        pass
    async def process_audio_data(self, session_id, audio_data):
        timings = {}
        start_time = time.perf_counter()  # noqa: F841

        try:
            t1 = time.perf_counter()
            text, audio_file,analysis = await self.transcribe_audio(session_id, audio_data)


            t2 = time.perf_counter()
            timings["transcription"] = t2 - t1
            logger.info(f"Transcription time:{timings['transcription']}")
            # logger.info(transcribed_text)


            logger.info(f"The text is:{text}")
            t3 = time.perf_counter()

            t4 = time.perf_counter()
            timings["response_generation"] = t4 - t3
            logger.info(f"Response time:{timings['response_generation']}")
            res = await self.generate_response(session_id, text)

            logger.info(f"The LLM Response is:{res}")

            response_text = res
            # logger.info(f"LLM Response:{res.content}")
            if not response_text:
                return {"text": "Completed", "audio": None}
            await self.store_redis(session_id, response_text, text)
            # text = "[formally]"
            # audio_buffer = io.BytesIO()
            text = response_text + text
            t5 = time.perf_counter()

            response = await self.generate_audio_groq(session_id, text)
            t6 = time.perf_counter()
            tts_time = t6 - t5
            logger.info(f"[TIME]:TTS time - {tts_time}")
            return {"text": text, "audio": await response.read()}

        except Exception as e:
            # logger.exception(f"Error: {str(e.with_traceback(None))}")
            logger.exception(traceback.format_exc())
            return {"text": "Error occurred", "audio": audio_data}
