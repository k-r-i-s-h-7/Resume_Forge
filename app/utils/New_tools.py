import sqlite3

# Connect to database
conn = sqlite3.connect("mydb.sqlite")
curr = conn.cursor()

# Create table with constraints
curr.execute("""
CREATE TABLE IF NOT EXISTS inter_review (
    inter_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    Rating INTEGER CHECK (Rating BETWEEN 1 AND 5),
    Selected TEXT CHECK (Selected IN ('Yes','No')),
    Confidence REAL CHECK (Confidence >= 0.0 AND Confidence <= 1.0),
    Knowledge REAL CHECK (Knowledge >= 0.0 AND Knowledge <= 1.0),
    Note TEXT,
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
)
""")

conn.commit()
conn.close()
