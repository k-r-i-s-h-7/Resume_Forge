import sqlite3
DB_NAME="mydb.sqlite"
def create_connection(db_file):
    """ create a database connection to the SQLite database
        specified by db_file
    :param db_file: database file
    :return: Connection object or None
    """
    conn = None
    try:
        conn = sqlite3.connect(db_file)
        return conn
    except sqlite3.Error as e:
        print(e)

    return conn

import sqlite3

def create_table(conn):
    """Create chat_history table for storing conversations by user."""
    
    tables = [
        """CREATE TABLE IF NOT EXISTS Users (
            user_id TEXT PRIMARY KEY,
            Name TEXT NOT NULL,
            tier TEXT NOT NULL CHECK(tier IN ('free', 'pro', 'enterprise')) DEFAULT 'free'
        )""",

        """CREATE TABLE IF NOT EXISTS Resumes (
            res_id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            resume_text TEXT NOT NULL,
            resume_URL TEXT,
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        )""",

        """CREATE TABLE IF NOT EXISTS Education (
            edu_id TEXT PRIMARY KEY ,
            user_id TEXT NOT NULL,
            degree TEXT NOT NULL,
            institution TEXT NOT NULL,
            start_date DATE,
            end_date DATE,
            description TEXT,
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        )""",

        """CREATE TABLE IF NOT EXISTS Internships (
            intern_id TEXT PRIMARY KEY ,
            user_id TEXT NOT NULL,
            company TEXT NOT NULL,
            role TEXT NOT NULL,
            start_date DATE,
            end_date DATE,
            description TEXT,
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        )""",

        """CREATE TABLE IF NOT EXISTS Jobs (
            job_id TEXT PRIMARY KEY ,
            user_id TEXT NOT NULL,
            company TEXT NOT NULL,
            title TEXT NOT NULL,
            start_date DATE,
            end_date DATE,
            description TEXT,
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        )""",

        """CREATE TABLE IF NOT EXISTS Projects (
            proj_id TEXT PRIMARY KEY ,
            user_id TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            tech_stack TEXT,
            link TEXT,
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        )""",

        """CREATE TABLE IF NOT EXISTS Skills (
            skill_id TEXT PRIMARY KEY ,
            user_id TEXT NOT NULL,
            skill_name TEXT NOT NULL,
            proficiency_level TEXT,
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        )""",

        """CREATE TABLE IF NOT EXISTS Sessions (
            session_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            name TEXT NOT NULL,
            summary TEXT,
            FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
        )""",

        """CREATE TABLE IF NOT EXISTS chat_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            role TEXT NOT NULL,
            message TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (session_id) REFERENCES Sessions(session_id) ON DELETE CASCADE
        )""",
        """CREATE TABLE IF NOT EXISTS Resume_chat_history (
            hist_id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            role TEXT NOT NULL,
            message TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (session_id) REFERENCES Sessions(session_id) ON DELETE CASCADE
        )"""

    ]

    try:
        conn = sqlite3.connect("mydb.sqlite")
        c = conn.cursor()

        for table_sql in tables:
            c.execute(table_sql)

        conn.commit()
        print("✅ All tables created successfully")

    except sqlite3.Error as e:
        print("❌ Error creating tables:", e)

def get_connection():
    return sqlite3.connect(DB_NAME)
def insert_user(user_id, name, tier="free"):
    with get_connection() as conn:
        c = conn.cursor()
        c.execute("""
            INSERT INTO Users (user_id, Name, tier) VALUES (?, ?, ?)
        """, (user_id, name, tier))
        conn.commit()

# ---------------- RESUMES ----------------
def insert_resume(res_id, user_id, resume_text, resume_URL=None):
    with get_connection() as conn:
        c = conn.cursor()
        c.execute("""
            INSERT INTO Resumes (res_id, user_id, resume_text, resume_URL) VALUES (?, ?, ?, ?)
        """, (res_id, user_id, resume_text, resume_URL))
        conn.commit()

# ---------------- EDUCATION ----------------
def insert_education(edu_id,user_id, degree, institution, start_date=None, end_date=None, description=None):
    with get_connection() as conn:
        c = conn.cursor()
        c.execute("""
            INSERT INTO Education (edu_id,user_id, degree, institution, start_date, end_date, description)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (edu_id,user_id, degree, institution, start_date, end_date, description))
        conn.commit()

# ---------------- INTERNSHIPS ----------------
def insert_internship(intern_id,user_id, company, role, start_date=None, end_date=None, description=None):
    with get_connection() as conn:
        c = conn.cursor()
        c.execute("""
            INSERT INTO Internships (intern_id,user_id, company, role, start_date, end_date, description)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (intern_id,user_id, company, role, start_date, end_date, description))
        conn.commit()

# ---------------- JOBS ----------------
def insert_job(job_id,user_id, company, title, start_date=None, end_date=None, description=None):
    with get_connection() as conn:
        c = conn.cursor()
        c.execute("""
            INSERT INTO Jobs (job_id,user_id, company, title, start_date, end_date, description)
            VALUES (? , ?, ?, ?, ?, ?, ?)
        """, (job_id,user_id, company, title, start_date, end_date, description))
        conn.commit()

# ---------------- PROJECTS ----------------
def insert_project(proj_id,user_id, title, description=None, tech_stack=None, link=None):
    with get_connection() as conn:
        c = conn.cursor()
        c.execute("""
            INSERT INTO Projects (proj_id,user_id, title, description, tech_stack, link)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (proj_id,user_id, title, description, tech_stack, link))
        conn.commit()

# ---------------- SKILLS ----------------
def insert_skill(skill_id,user_id, skill_name, proficiency_level=None):
    with get_connection() as conn:
        c = conn.cursor()
        c.execute("""
            INSERT INTO Skills (skill_id,user_id, skill_name, proficiency_level)
            VALUES (?, ?, ?, ?)
        """, (skill_id,user_id, skill_name, proficiency_level))
        conn.commit()

# ---------------- SESSIONS ----------------
def insert_session(session_id, user_id, name, summary=None):
    with get_connection() as conn:
        c = conn.cursor()
        c.execute("""
            INSERT INTO Sessions (session_id, user_id, name, summary)
            VALUES (?, ?, ?, ?)
        """, (session_id, user_id, name, summary))
        conn.commit()

# ---------------- CHAT HISTORY ----------------
def insert_chat(id, session_id, role, message):
    with get_connection() as conn:
        c = conn.cursor()
        c.execute("""
            INSERT INTO chat_history (session_id, role, message)
            VALUES (?, ?, ?)
        """, ( session_id, role, message))
        conn.commit()
def insert_reschat(session_id, role, message):
    with get_connection() as conn:
        c = conn.cursor()
        c.execute("""
            INSERT INTO Resume_chat_history (session_id, role, message)
            VALUES (?, ?, ?)
        """, ( session_id, role, message))
        conn.commit()

def fetch_history(conn, session_id, limit=10):
    """Fetch last N messages for a user."""
    sql = ''' SELECT role, message
              FROM chat_history 
              WHERE session_id = ? 
              ORDER BY timestamp DESC LIMIT ? ''' 
    cur = conn.cursor()
    cur.execute(sql, (session_id, limit))
    return cur.fetchall()
def fetch_resumechat_history(conn,session_id,limit=10):
    sql = ''' SELECT role, message
              FROM Resume_chat_history 
              WHERE session_id = ? 
              ORDER BY timestamp DESC LIMIT ? ''' 
    cur = conn.cursor()
    cur.execute(sql, (session_id, limit))
    return cur.fetchall()

def delete_session(sess_id:str):
    conn = create_connection("mydb.sqlite")
    cursor=conn.cursor()
    cursor.execute("""PRAGMA foreign_keys = ON""")
    cursor.execute("""DELETE FROM Sessions WHERE session_id=?""",(sess_id,))
    conn.commit()

def fetch_sessions(sess_id):
    conn = create_connection("mydb.sqlite")
    cursor=conn.cursor()
    
    cursor.execute("""SELECT * FROM Sessions WHERE session_id=?""",(sess_id,))
    result =cursor.fetchall()
    cursor.execute("""SELECT * FROM Resume_chat_history WHERE session_id="sess_1" """)
    res2= cursor.fetchall()
    
    return result,res2

# conn = sqlite3.connect("chatbot.db")
# create_table(conn)
# Store messages
# insert_message(conn, "user123", "user", "Hi, I need help with my resume.")
# insert_message(conn, "user123", "assistant", "Sure, tell me your skills.")

# Retrieve history
# history = fetch_history(conn, "user123", limit=5)
# for row in history:
#     print(row)

# conn.close()
