from fastapi import HTTPException
from app.config import supabase

def sign_up(email: str, password: str):
    try:
        user = supabase.auth.sign_up({"email": email, "password": password})
        return user
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

def sign_in(email: str, password: str):
    try:
        session = supabase.auth.sign_in_with_password({"email": email, "password": password})
        return session
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

def get_user(access_token: str):
    user = supabase.auth.get_user(access_token)
    return user
