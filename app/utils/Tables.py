def create_tables():
    """Create all tables using Supabase SQL. 
    Note: These should be executed in Supabase SQL Editor"""
    
    tables_sql = [
        """
        CREATE TABLE IF NOT EXISTS Users (
            user_id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            tier TEXT NOT NULL CHECK(tier IN ('free', 'pro', 'enterprise')) DEFAULT 'free',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_users_tier ON Users(tier);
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
        CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON Resumes(user_id);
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
        CREATE INDEX IF NOT EXISTS idx_education_user_id ON Education(user_id);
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
        CREATE INDEX IF NOT EXISTS idx_internships_user_id ON Internships(user_id);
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
        CREATE INDEX IF NOT EXISTS idx_jobs_user_id ON Jobs(user_id);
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
        CREATE INDEX IF NOT EXISTS idx_projects_user_id ON Projects(user_id);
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
        CREATE INDEX IF NOT EXISTS idx_skills_user_id ON Skills(user_id);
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
        CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON Sessions(user_id);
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
        CREATE INDEX IF NOT EXISTS idx_chat_history_session ON chat_history(session_id);
        CREATE INDEX IF NOT EXISTS idx_chat_history_timestamp ON chat_history(timestamp);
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
        CREATE INDEX IF NOT EXISTS idx_resume_chat_session ON resume_chat_history(session_id);
        CREATE INDEX IF NOT EXISTS idx_resume_chat_timestamp ON resume_chat_history(timestamp);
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
        CREATE INDEX IF NOT EXISTS idx_inter_review_user_id ON inter_review(user_id);
        CREATE INDEX IF NOT EXISTS idx_inter_review_created ON inter_review(created_at);
        """
    ]
    