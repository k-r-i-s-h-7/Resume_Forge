import os
from supabase import create_client, Client
from datetime import datetime
from typing import Optional, List, Dict, Any

def create_connection():
    """Create a connection to Supabase database"""
    try:

        url = os.environ.get("SUPABASE_URL")
        key = os.environ.get("SUPABASE_ANON_KEY")
        
        if not url or not key:
            raise ValueError("SUPABASE_URL and SUPABASE_ANON_KEY must be set in environment variables")
        
        supabase: Client = create_client(url, key)
        return supabase
    except Exception as e:
        print(f"Error connecting to Supabase: {e}")
        return None

def create_tables():
    """Create all tables using Supabase SQL. 
    Note: These should be executed in Supabase SQL Editor or via RPC calls"""
    
    tables_sql = [
        """
        CREATE TABLE IF NOT EXISTS Users (
            user_id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            tier TEXT NOT NULL CHECK(tier IN ('free', 'pro', 'enterprise')) DEFAULT 'free',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        """,

        """
        CREATE TABLE IF NOT EXISTS Resumes (
            res_id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            resume_text TEXT NOT NULL,
            resume_url TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        );
        """,

        """
        CREATE TABLE IF NOT EXISTS Education (
            edu_id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            degree TEXT NOT NULL,
            institution TEXT NOT NULL,
            start_date DATE,
            end_date DATE,
            description TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        );
        """,

        """
        CREATE TABLE IF NOT EXISTS Internships (
            intern_id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            company TEXT NOT NULL,
            role TEXT NOT NULL,
            start_date DATE,
            end_date DATE,
            description TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        );
        """,

        """
        CREATE TABLE IF NOT EXISTS Jobs (
            job_id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            company TEXT NOT NULL,
            title TEXT NOT NULL,
            start_date DATE,
            end_date DATE,
            description TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        );
        """,

        """
        CREATE TABLE IF NOT EXISTS Projects (
            proj_id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            tech_stack TEXT,
            link TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        );
        """,

        """
        CREATE TABLE IF NOT EXISTS Skills (
            skill_id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            skill_name TEXT NOT NULL,
            proficiency_level TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        );
        """,

        """
        CREATE TABLE IF NOT EXISTS Sessions (
            session_id SERIAL PRIMARY KEY,
            user_id TEXT NOT NULL,
            name TEXT NOT NULL,
            summary TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        );
        """,

        """
        CREATE TABLE IF NOT EXISTS chat_history (
            id SERIAL PRIMARY KEY,
            session_id INTEGER NOT NULL,
            role TEXT NOT NULL,
            message TEXT NOT NULL,
            timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            FOREIGN KEY (session_id) REFERENCES Sessions(session_id) ON DELETE CASCADE
        );
        """,

        """
        CREATE TABLE IF NOT EXISTS resume_chat_history (
            hist_id SERIAL PRIMARY KEY,
            session_id INTEGER NOT NULL,
            role TEXT NOT NULL,
            message TEXT NOT NULL,
            timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            FOREIGN KEY (session_id) REFERENCES Sessions(session_id) ON DELETE CASCADE
        );
        """,

        """
        CREATE TABLE IF NOT EXISTS inter_review (
            inter_id SERIAL PRIMARY KEY,
            user_id TEXT NOT NULL,
            rating INTEGER CHECK (rating BETWEEN 1 AND 5),
            selected TEXT CHECK (selected IN ('Yes','No')),
            confidence REAL CHECK (confidence >= 0.0 AND confidence <= 1.0),
            knowledge REAL CHECK (knowledge >= 0.0 AND knowledge <= 1.0),
            note TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        );
        """
    ]
    
    print("Execute these SQL statements in your Supabase SQL Editor:")
    for i, sql in enumerate(tables_sql, 1):
        print(f"\n-- Table {i}")
        print(sql)

# ---------------- USERS ----------------

def insert_user(user_id: str, name: str, tier: str = "free") -> bool:
    """Insert a new user"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
            
        data = {
            "user_id": user_id,
            "name": name,
            "tier": tier
        }
        
        result = supabase.table("Users").insert(data).execute()
        return True
    except Exception as e:
        print(f"Error inserting user: {e}")
        return False

# ---------------- RESUMES ----------------

def insert_resume( user_id: str, resume_text: str, resume_url: Optional[str] = None) -> bool:
    """Insert a new resume"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
            
        data = {
            "user_id": user_id,
            "resume_text": resume_text,
            "resume_url": resume_url
        }
        
        result = supabase.table("resumes").insert(data).execute()
        return True
    except Exception as e:
        print(f"Error inserting resume: {e}")
        return False

# ---------------- EDUCATION ----------------

def insert_education(edu_id: str, user_id: str, degree: str, institution: str, 
                    start_date: Optional[str] = None, end_date: Optional[str] = None, 
                    description: Optional[str] = None) -> bool:
    """Insert education record"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
            
        data = {
            "edu_id": edu_id,
            "user_id": user_id,
            "degree": degree,
            "institution": institution,
            "start_date": start_date,
            "end_date": end_date,
            "description": description
        }
        
        result = supabase.table("Education").insert(data).execute()
        return True
    except Exception as e:
        print(f"Error inserting education: {e}")
        return False

# ---------------- INTERNSHIPS ----------------

def insert_internship(intern_id: str, user_id: str, company: str, role: str,
                     start_date: Optional[str] = None, end_date: Optional[str] = None,
                     description: Optional[str] = None) -> bool:
    """Insert internship record"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
            
        data = {
            "intern_id": intern_id,
            "user_id": user_id,
            "company": company,
            "role": role,
            "start_date": start_date,
            "end_date": end_date,
            "description": description
        }
        
        result = supabase.table("Internships").insert(data).execute()
        return True
    except Exception as e:
        print(f"Error inserting internship: {e}")
        return False

# ---------------- JOBS ----------------

def insert_job(job_id: str, user_id: str, company: str, title: str,
               start_date: Optional[str] = None, end_date: Optional[str] = None,
               description: Optional[str] = None) -> bool:
    """Insert job record"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
            
        data = {
            "job_id": job_id,
            "user_id": user_id,
            "company": company,
            "title": title,
            "start_date": start_date,
            "end_date": end_date,
            "description": description
        }
        
        result = supabase.table("Jobs").insert(data).execute()
        return True
    except Exception as e:
        print(f"Error inserting job: {e}")
        return False

# ---------------- PROJECTS ----------------

def insert_project(proj_id: str, user_id: str, title: str, description: Optional[str] = None,
                  tech_stack: Optional[str] = None, link: Optional[str] = None) -> bool:
    """Insert project record"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
            
        data = {
            "proj_id": proj_id,
            "user_id": user_id,
            "title": title,
            "description": description,
            "tech_stack": tech_stack,
            "link": link
        }
        
        result = supabase.table("Projects").insert(data).execute()
        return True
    except Exception as e:
        print(f"Error inserting project: {e}")
        return False

# ---------------- SKILLS ----------------

def insert_skill(skill_id: str, user_id: str, skill_name: str, 
                proficiency_level: Optional[str] = None) -> bool:
    """Insert skill record"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
            
        data = {
            "skill_id": skill_id,
            "user_id": user_id,
            "skill_name": skill_name,
            "proficiency_level": proficiency_level
        }
        
        result = supabase.table("Skills").insert(data).execute()
        return True
    except Exception as e:
        print(f"Error inserting skill: {e}")
        return False

# ---------------- SESSIONS ----------------

def insert_session(session_id: int, user_id: str, name: str, summary: Optional[str] = None) -> bool:
    """Insert session record"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
            
        data = {
            "session_id": session_id,
            "user_id": user_id,
            "name": name,
            "summary": summary
        }
        
        result = supabase.table("Sessions").insert(data).execute()
        return True
    except Exception as e:
        print(f"Error inserting session: {e}")
        return False

# ---------------- CHAT HISTORY ----------------

def insert_chat(session_id: int, role: str, message: str) -> bool:
    """Insert chat message"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
            
        data = {
            "session_id": session_id,
            "role": role,
            "message": message
        }
        
        result = supabase.table("chat_history").insert(data).execute()
        return True
    except Exception as e:
        print(f"Error inserting chat: {e}")
        return False

def insert_reschat(session_id: int, role: str, message: str) -> bool:
    """Insert resume chat message"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
            
        data = {
            "session_id": session_id,
            "role": role,
            "message": message
        }
        
        result = supabase.table("resume_chat_history").insert(data).execute()
        return True
    except Exception as e:
        print(f"Error inserting resume chat: {e}")
        return False

def fetch_history(session_id: int, limit: int = 10) -> List[Dict[str, Any]]:
    """Fetch chat history for a session"""
    try:
        supabase = create_connection()
        if not supabase:
            return []
            
        result = (supabase.table("chat_history")
                 .select("role, message")
                 .eq("session_id", session_id)
                 .order("timestamp", desc=True)
                 .limit(limit)
                 .execute())
        
        return result.data
    except Exception as e:
        print(f"Error fetching history: {e}")
        return []

def fetch_resumechat_history(session_id: int, limit: int = 10) -> List[Dict[str, Any]]:
    """Fetch resume chat history for a session"""
    try:
        supabase = create_connection()
        if not supabase:
            return []
            
        result = (supabase.table("resume_chat_history")
                 .select("role, message")
                 .eq("session_id", session_id)
                 .order("timestamp", desc=True)
                 .limit(limit)
                 .execute())
        
        return result.data
    except Exception as e:
        print(f"Error fetching resume chat history: {e}")
        return []

def delete_session(sess_id: int) -> bool:
    """Delete a session and all related records"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
            
        # Due to CASCADE delete, this will also delete related chat history
        result = supabase.table("Sessions").delete().eq("session_id", sess_id).execute()
        return True
    except Exception as e:
        print(f"Error deleting session: {e}")
        return False

def fetch_sessions(sess_id: int) -> tuple:
    """Fetch session details and related chat history"""
    try:
        supabase = create_connection()
        if not supabase:
            return [], []
            
        # Fetch session details
        session_result = (supabase.table("Sessions")
                         .select("*")
                         .eq("session_id", sess_id)
                         .execute())
        
        # Fetch resume chat history
        chat_result = (supabase.table("resume_chat_history")
                      .select("*")
                      .eq("session_id", sess_id)
                      .execute())
        
        return session_result.data, chat_result.data
    except Exception as e:
        print(f"Error fetching sessions: {e}")
        return [], []

# ---------------- INTERVIEW REVIEWS ----------------

def insert_interview_review(user_id: str, rating: Optional[int] = None, selected: str = "No",
                          confidence: float = 0.0, knowledge: float = 0.0, note: str = "") -> bool:
    """Insert interview review"""
    try:
        supabase = create_connection()
        if not supabase:
            return False
        if selected == False:
            select_text="No"
        else :
            select_text = "Yes"
        data = {
            "user_id": user_id,
            "rating": rating,
            "selected": select_text,
            "confidence": confidence,
            "knowledge": knowledge,
            "note": note
        }
        
        result = supabase.table("inter_review").insert(data).execute()
        print(f"Inserted review for user_id={user_id}")
        return True
    except Exception as e:
        print(f"Error inserting review: {e}")
        return False

def fetch_reviews(user_id: Optional[str] = None, inter_id: Optional[int] = None) -> List[Dict[str, Any]]:
    """Fetch interview reviews"""
    try:
        supabase = create_connection()
        if not supabase:
            return []
            
        query = supabase.table("inter_review").select("*")
        
        if inter_id is not None:
            query = query.eq("inter_id", inter_id)
        elif user_id is not None:
            query = query.eq("user_id", user_id)
        
        result = query.execute()
        return result.data
    except Exception as e:
        print(f"Error fetching reviews: {e}")
        return []

# ---------------- UTILITY FUNCTIONS ----------------

def get_user_profile(user_id: str) -> Dict[str, Any]:
    """Get complete user profile including all related data"""
    try:
        supabase = create_connection()
        if not supabase:
            return {}
            
        # Fetch user basic info
        user = supabase.table("Users").select("*").eq("user_id", user_id).execute()
        
        # Fetch all related data
        education = supabase.table("Education").select("*").eq("user_id", user_id).execute()
        internships = supabase.table("Internships").select("*").eq("user_id", user_id).execute()
        jobs = supabase.table("Jobs").select("*").eq("user_id", user_id).execute()
        projects = supabase.table("Projects").select("*").eq("user_id", user_id).execute()
        skills = supabase.table("Skills").select("*").eq("user_id", user_id).execute()
        resumes = supabase.table("Resumes").select("*").eq("user_id", user_id).execute()
        
        return {
            "user": user.data,
            "education": education.data,
            "internships": internships.data,
            "jobs": jobs.data,
            "projects": projects.data,
            "skills": skills.data,
            "resumes": resumes.data
        }
    except Exception as e:
        print(f"Error fetching user profile: {e}")
        return {}

# Example usage and setup instructions:
if __name__ == "__main__":
    print("Supabase Database Setup Instructions:")
    print("1. Create a Supabase project at https://supabase.com")
    print("2. Set environment variables:")
    print("   export SUPABASE_URL='your-project-url'")
    print("   export SUPABASE_ANON_KEY='your-anon-key'")
    print("3. Install supabase-py: pip install supabase")
    print("4. Run create_tables() to see the SQL statements to execute")
    print("\n")
    
    # Show table creation statements
    create_tables()