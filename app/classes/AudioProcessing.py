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
import librosa
from app.classes.SQA import SpeechAnalyzer

# from langchain_anthropic import ChatAnthropic
from langchain_cerebras import ChatCerebras
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
import asyncio
from cartesia import AsyncCartesia
from app.classes.ConnectionManager import ConnectionManager
from murf import AsyncMurf
from app.classes.Sessions import InterviewSessions
from app.config import config
from app.config.logging import get_logger
from app.utils import Prompts
from app.utils.Prompts import InterviewType, INTERVIEW_TYPE_PROMPTS
from app.classes.InterviewChain import AdvancedCachedInterviewChain

session_manager = InterviewSessions(ttl=1800)
manager = ConnectionManager()
logger = get_logger(__name__)


model_2 = ChatGroq(
    model="openai/gpt-oss-20b",
    api_key=config.GROQ_API_KEY,
)
model_smart = ChatGoogleGenerativeAI(
    model="gemini-3-flash-preview", api_key=config.GEMINI_API_KEY, temperature=0.8
)
# model_claude = ChatAnthropic(
#     model="claude-haiku-4-5", api_key=config.CLAUDE_API_KEY, temperature=0.8
# )

model_speed = ChatCerebras(
    model="gpt-oss-120b",
    api_key=config.CEREBRAS_API_KEY,
)

# llama-3.3-70b
# Default chains use the base prompt for backwards compatibility
chain_2 = Prompts.interview_prompt_base | model_2
chain_speed = Prompts.interview_prompt_base | model_2
chain_smart = Prompts.interview_prompt_base | model_smart
analyzer = SpeechAnalyzer()


def get_prompt_for_interview_type(interview_type: str):
    """
    Returns the appropriate prompt chain for the given interview type.
    Falls back to the base prompt if the type is not recognized.
    """
    try:
        prompt_attr_name = INTERVIEW_TYPE_PROMPTS.get(InterviewType(interview_type))
        if prompt_attr_name:
            return getattr(Prompts, prompt_attr_name)
    except ValueError:
        pass
    # Fallback to base prompt
    logger.warning(f"Interview type '{interview_type}' not found, using base prompt")
    return Prompts.interview_prompt_base


class Interviewer:
    def __init__(self):
        # self.model_claude = ChatAnthropic(
        #     model="claude-haiku-4-5", api_key=config.CLAUDE_API_KEY, temperature=0.8
        # )
        self.chain_claude = AdvancedCachedInterviewChain(api_key=config.CLAUDE_API_KEY)
        self.model_gemini = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash", api_key=config.GEMINI_API_KEY
        )
        self.chain_gemini = Prompts.interview_prompt_base | self.model_gemini
        self.groq_client = AsyncGroq(api_key=config.GROQ_API_KEY)
        self.murf_client = AsyncMurf(api_key=config.MURF_API_KEY)
        self.cartesia_client = AsyncCartesia(api_key=config.CARTESIA_API_KEY)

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

            audio_file = io.BytesIO(audio_data)
            audio_file.name = "audio.mp3"

            try:
                # Reset buffer pointer before librosa read
                audio_file.seek(0)

                # # Decode audio bytes -> waveform
                # audio, sr = await asyncio.to_thread(
                #     librosa.load,
                #     audio_file,
                #     sr=16000,
                #     mono=True,

                # )

                # # Run analysis (SpeechAnalyzer already initialized)
                # analysis_result = await SpeechAnalyzer().analyze(audio, sr)

                # logger.info(
                #     f"[ANALYSIS] Session {session_id} complete | "
                #     f"Fluency: {analysis_result.get('fluency_score')} | "
                #     f"Delivery: {analysis_result.get('delivery_score')}"
                # )
                analysis_result = {}
            except Exception as e:
                logger.exception(
                    f"[ANALYSIS ERROR] Session {session_id} : {e}",
                    exc_info=True,
                )
                analysis_result = {}

            # Reset buffer pointer before librosa read
            audio_file.seek(0)

            async with timeout(30):
                transcription = await self.groq_client.audio.transcriptions.create(
                    file=audio_file,
                    model="whisper-large-v3-turbo",
                    timeout=httpx.Timeout(10.0),
                )

            text = transcription.text or ""
            logger.info(f"[TRANSCRIPTION] Session {session_id} complete")

            # ---------- Speech Analysis ----------

            # logger.info(f"The analyser response is {analysis_result.get("")}")
            return text, audio_file, analysis_result

        except Exception:
            logger.exception(
                f"[TRANSCRIPTION ERROR] Session {session_id}",
                exc_info=True,
            )
            return {
                "text": "",
                "analysis": {},
            }

    async def generate_response(
        self, session_id: str, text: str, model: str = "groq"
    ) -> str:
        try:
            data = await session_manager.get_session(session_id=session_id)
            # logger.info(data)
            resume = data["resume"]
            history = data["conversation_history"]
            desc = data["job_description"]
            interview_type = data.get("interview_type", "technical")
            
            # Get the appropriate prompt for this interview type
            prompt = get_prompt_for_interview_type(interview_type)
            chain = prompt | model_2 if model == "groq" else prompt | self.model_gemini
            logger.info(f" Prompt : {prompt}\nInterview : {interview_type}")

            if model == "groq":
                async with timeout(30):
                    res = await chain.ainvoke(
                        {
                            "last_text": text,
                            "history": history,
                            "resume": resume,
                            "desc": desc,
                        }
                    )
                return res.content
            elif model == "claude":
                async with timeout(30):
                    res = await self.chain_claude.ainvoke(
                        {
                            "last_text": text,
                            "history": history,
                            "resume": resume,
                            "desc": desc,
                        }
                    )
                    logger.info(f"LLM : {res}")
                return res
            elif model == "gemini":
                async with timeout(30):
                    res = await chain.ainvoke(
                        {
                            "last_text": text,
                            "history": history,
                            "resume": resume,
                            "desc": desc,
                        }
                    )
                    logger.info(f"LLM : {res}")
                    return res.content
            else:
                logger.info("Model not found")
        except Exception as e:
            logger.exception(f"{e}", exc_info=True)

    async def store_redis(self, session_id: str, response: str, text: str) -> None:
        await session_manager.append_conversation(
            session_id=session_id, role="candidate", message=text
        )
        await session_manager.append_conversation(
            session_id=session_id, role="interviewer", message=response
        )

    async def generate_audio_groq_old(self, session_id: str, text: str):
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

    async def generate_audio_groq_stream(
        self, session_id: str, text: str, manager: ConnectionManager
    ) -> None:

        try:
            async with self.groq_client.audio.speech.with_streaming_response.create(
                model="canopylabs/orpheus-v1-english",
                voice="troy",
                input=text,
                response_format="wav",
                timeout=httpx.Timeout(10),
            ) as response:
                async for chunk in response.iter_bytes():
                    if chunk:
                        await manager.send_to_client(session_id, chunk)

        except Exception as e:
            logger.exception(f"Audio generation failed for session {session_id}: {e}")
            raise
    async def generate_audio_groq(
        self, session_id: str, text: str, manager: ConnectionManager
    ) -> None:
        # async with timeout(30):
        response = await self.groq_client.audio.speech.create(
            model="canopylabs/orpheus-v1-english",
            voice="troy",
            input=text,
            response_format="wav",
            timeout=httpx.Timeout(10),
        )
        # logger.info(f"Response is {response.read()}")
        data = await response.read()
        # logger.info(f"Data type : {data}")
        await manager.send_to_client(session_id, data)

    async def generate_audio_cartesia(
        self, session_id: str, text: str, manager: ConnectionManager
    ) -> None:
        audio_stream = self.cartesia_client.tts.bytes(
            model_id="sonic-3",
            transcript="I can't wait to see what you'll create!",
            voice={
                "mode": "id",
                "id": "6ccbfb76-1fc6-48f7-b71d-91ac6298247b",
            },
            output_format={
                "container": "wav",
                "sample_rate": 44100,
                "encoding": "pcm_f32le",
            },
        )

        async for chunk in audio_stream:
            if chunk:
                await manager.send_to_client(session_id, chunk)
                await asyncio.sleep(0)

    async def generate_audio_murf(
        self, session_id: str, text: str, manager: ConnectionManager
    ) -> None:
        audio_stream = self.murf_client.text_to_speech.stream(
            text=text,
            voice_id="en-US-matthew",
            model="FALCON",
            multi_native_locale="en-US",
            sample_rate=config.SAMPLE_RATE,
            format="PCM",
        )

        # Stream PCM chunks to frontend
        async for chunk in audio_stream:
            if chunk:
                await manager.send_to_client(session_id, chunk)
                await asyncio.sleep(0)  # yield control

    async def send_first(self, session_id: str, manager: ConnectionManager) -> Dict:
        text = ""
        try:
            res = await self.generate_response(session_id, text)
            logger.info(f"The LLM Response is:{res}")
            response_text = res
            if not response_text:
                return {"text": "Completed", "audio": None}
            await self.store_redis(session_id, response_text, text)

            # audio_buffer = io.BytesIO()
            text = response_text
            response = await self.generate_audio(session_id, text, manager)
            return {"response": text}
        except Exception as e:
            logger.error(e, exc_info=True)

    async def process_audio_data(
        self, session_id: str, audio_data: bytes, manager: ConnectionManager
    ):
        timings = {}
        start_time = time.perf_counter()  # noqa: F841

        try:
            t1 = time.perf_counter()
            text, audio_file, analysis = await self.transcribe_audio(
                session_id=session_id, audio_data=audio_data
            )
            t2 = time.perf_counter()
            logger.info(f"Transciption time : ,{t2 - t1}")

            # logger.info(transcribed_text)

            logger.info(f"The text is:{text}")
            t3 = time.perf_counter()
            res = await self.generate_response(
                session_id=session_id, text=text, model="gemini"
            )
            t4 = time.perf_counter()
            logger.info(f"Response time is {t4 - t3}")
            logger.info(f"The LLM Response is:{res}")
            response_text = res
            if not response_text:
                return {"text": "Completed", "audio": None}
            await self.store_redis(
                session_id=session_id, response=response_text, text=text
            )
            # text = "[formally authoritative tone]"
            # audio_buffer = io.BytesIO()
            text = response_text
            response = await self.generate_audio_groq(
                session_id=session_id, text=text, manager=manager
            )

            return {"text": text, "audio": response}

        except Exception as e:
            # logger.exception(f"Error: {str(e.with_traceback(None))}")
            logger.exception(traceback.format_exc())
            return {"text": "Error occurred", "audio": audio_data}
