import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime

async def fix_stuck():
    client = AsyncIOMotorClient('mongodb+srv://sagnik23102_db_user:oTUCZNjdEM1KkCYb@cluster0.of3g3fg.mongodb.net/')
    db = client.folkfusion_ai
    
    # Find stuck processing jobs
    stuck = await db.generations.find({'status': 'processing'}).to_list(100)
    print(f'Found {len(stuck)} stuck processing jobs')
    
    for job in stuck:
        print(f"  - ID: {job['_id']}, Type: {job.get('generation_type', 'unknown')}")
    
    # Mark them as failed
    result = await db.generations.update_many(
        {'status': 'processing'},
        {'$set': {'status': 'failed', 'error_message': 'Processing interrupted - please retry', 'completed_at': datetime.utcnow()}}
    )
    print(f'Updated {result.modified_count} jobs to failed status')
    
    client.close()

if __name__ == "__main__":
    asyncio.run(fix_stuck())
