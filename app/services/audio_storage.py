import aioboto3
import uuid
import os
from datetime import datetime
from app.config import config


class AudioStorageService:
    def __init__(self):
        self.bucket = config.S3_BUCKET
        self.session = aioboto3.Session()

    async def upload_bytes(self, key: str, data: bytes, content_type: str):
        async with self.session.client(
            "s3",
            aws_access_key_id=config.AWS_ACCESS_KEY,
            aws_secret_access_key=config.AWS_SECRET_KEY,
            region_name=config.AWS_REGION,
        ) as s3:
            await s3.put_object(
                Bucket=self.bucket,
                Key=key,
                Body=data,
                ContentType=content_type,
            )

    def build_key(
        self, session_id: str, turn_id: str, speaker: str, version: str, ext: str
    ):
        return f"interviews/{session_id}/{turn_id}_{speaker}_{version}.{ext}"
