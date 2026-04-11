import asyncio
import uuid
from app.database.ConnectionManager import conn_manager
from datetime import datetime

USER_ID = 'ccde296c-7a66-4486-b012-e8666bee0af3'
SESSION_ID = str(uuid.uuid4())

async def main():
    try:
        client = await conn_manager.get_client()

        # Generate fake question breakdown
        q_breakdown = [
            {
                'Question': 'Tell me about a time you optimized a slow application.',
                'ExpectedAnswer': 'Use the STAR method, specify metrics.',
                'MainFlaw': 'You failed to mention the specific database index that was missing, which showed shallow understanding.',
                'ConfidenceBehavior': 'You hesitated and used filler words.'
            },
            {
                'Question': 'How do you handle asynchronous tasks in Python?',
                'ExpectedAnswer': 'Discuss asyncio event loop and await/async keywords.',
                'MainFlaw': 'No major flaws, good explanation.',
                'ConfidenceBehavior': 'Strong eye contact and confident tone.'
            }
        ]

        # Fake Advanced Data
        advanced_data = {
            'Current_readiness': {
                'Summary': 'You have a solid foundation in Python but need to focus on database internals.',
                'Strengths': ['Asynchronous programming', 'Communication'],
                'Weaknesses': ['Database tuning', 'System Design']
            },
            'Job_readiness': {
                'Summary': 'You meet 85% of the qualifications for a Backend Engineer.',
                'Score': 85
            },
            'Skills_Score': {
                'Python': 9,
                'SQL': 6,
                'System Design': 7
            },
            'Next_Steps': '1. Review database indexing strategies.\n2. Practice mock system design interviews.\n3. Build a small project using FastAPI and Postgres.'
        }

        # 1. Insert into inter_review
        inter_review_data = {
            'user_id': USER_ID,
            'session_id': SESSION_ID,
            'rating': 4,
            'selected': 'Yes',
            'confidence': 0.88,
            'knowledge': 4,
            'note': 'Good overall performance. Keep working on system design.',
            'question_breakdown': q_breakdown,
            'advanced_data': advanced_data
        }
        res1 = await client.table('inter_review').insert(inter_review_data).execute()
        print('Inserted into inter_review:', res1.data)

        # 2. Insert into interview_sessions
        session_data = {
            'session_id': SESSION_ID,
            'user_id': USER_ID,
            'meta': {
                'resume': 'Fake Resume Text',
                'job_description': 'Backend Software Engineer',
                'created_at': datetime.now().isoformat()
            },
            'conversation_history': []
        }
        res2 = await client.table('interview_sessions').insert(session_data).execute()
        print('Inserted into interview_sessions:', res2.data)

    except Exception as e:
        import traceback
        traceback.print_exc()

asyncio.run(main())
