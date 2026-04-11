
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    

    MURF_API_KEY = os.getenv("MURF_API_KEY")
    # OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    # GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
    # DEEPGRAM_API_KEY = os.getenv("DEEPGRAM_API_KEY")
    CARTESIA_API_KEY = os.getenv("CARTESIA_API_KEY")
    
    REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    CEREBRAS_API_KEY = os.getenv("CEREBRAS_API_KEY")
    SAMBANOVA_API_KEY = os.getenv("SAMBANOVA_API_KEY")
    GEMINI_API_KEY=os.getenv("GEMINI_API_KEY")
    CLAUDE_API_KEY = os.getenv("ANTHROPIC_API_KEY")
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")
    SUPABASE_API_KEY = os.getenv("SUPABASE_API_KEY")
    SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET")
    SUPABASE_BUCKET_NAME = os.getenv("SUPABASE_BUCKET_NAME")
    
    RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID")
    RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")
    RAZORPAY_WEBHOOK_SECRET = os.getenv("RAZORPAY_WEBHOOK_SECRET")
    
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")

    MAX_FILE_SIZE = 5 * 1024 * 1024
    APP_NAME = "ResumeForge"
    DEBUG = os.getenv("DEBUG", "False").lower() == "true"
    SAMPLE_RATE = 24000
    CHANNELS = 1
    PCM_WIDTH = 2
    BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    LOG_DIR = os.path.join(BASE_DIR, "logs")
    os.makedirs(LOG_DIR, exist_ok=True)

    LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")

    PRICING_PLANS = {
        "pro_monthly": {
            "amount": 29900,  # in paise
            "currency": "INR",
            "name": "Pro Monthly",
            "tier": "pro",
            "credits": 20
        },
        "pro_yearly": {
            "amount": 299900,  # in paise
            "currency": "INR",
            "name": "Pro Yearly",
            "tier": "pro",
            "credits": 240
        }
    }

config = Config()
