import secrets
import redis
import json

class InterviewSessions:
    def __init__(self, redis_url="redis://localhost:6379/0", ttl=1200):
        """
        :param redis_url: Redis connection URL
        :param ttl: Session time-to-live in seconds (default 20 minutes)
        """
        self.redis = redis.from_url(redis_url)
        self.ttl = ttl  # session expiration in seconds

    def create_session(self, user_id: str, resume: str = "", job_desc: str = "") -> str:
        """
        Creates a new session and stores metadata in Redis.
        """
        session_id = secrets.token_urlsafe(32)
        # Store session metadata in a hash
        self.redis.hset(f"session:{session_id}", mapping={
            "user_id": user_id,
            "resume": resume,
            "job_description": job_desc
        })
        
        self.redis.delete(f"session:{session_id}:history")  # just in case
        # Set TTL for both keys
        self.redis.expire(f"session:{session_id}", self.ttl)
        self.redis.expire(f"session:{session_id}:history", self.ttl)
        return session_id

    def add_resume(self, session_id: str, resume: str):
        self.redis.hset(f"session:{session_id}", "resume", resume)
        self.redis.expire(f"session:{session_id}", self.ttl)

    def add_jobdescription(self, session_id: str, job_desc: str):
        self.redis.hset(f"session:{session_id}", "job_description", job_desc)
        self.redis.expire(f"session:{session_id}", self.ttl)

    def append_conversation(self, session_id: str, message: str, role: str = "user"):
        """
        Appends a message to the conversation with role: 'user' or 'assistant'.
        """
        msg_data = json.dumps({"role": role, "content": message})
        self.redis.rpush(f"session:{session_id}:history", msg_data)
        self.redis.expire(f"session:{session_id}:history", self.ttl)

    def get_session(self, session_id: str) -> dict:
        """
        Returns session metadata and conversation history (with roles).
        """
        meta = self.redis.hgetall(f"session:{session_id}")
        if not meta:
            return None
        # Decode bytes to strings
        meta = {k.decode(): v.decode() for k, v in meta.items()}
        # Fetch conversation history
        conv_raw = self.redis.lrange(f"session:{session_id}:history", 0, -1)
        conv = [json.loads(msg.decode()) for msg in conv_raw]
        meta["conversation_history"] = conv
        return meta
