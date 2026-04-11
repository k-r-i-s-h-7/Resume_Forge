import asyncio
from app.database.ConnectionManager import conn_manager

async def main():
    client = await conn_manager.get_client()
    res1 = await client.table('inter_review').select('*').limit(1).execute()
    print("inter_review columns:", res1.data[0].keys() if res1.data else "No data")
    res2 = await client.table('interview_sessions').select('*').limit(1).execute()
    print("interview_sessions columns:", res2.data[0].keys() if res2.data else "No data")

asyncio.run(main())
