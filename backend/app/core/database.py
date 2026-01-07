from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

client: AsyncIOMotorClient = None
db = None


async def connect_to_database():
    global client, db
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client[settings.database_name]
    
    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.generations.create_index("user_id")
    await db.generations.create_index("created_at")
    
    print(f"Connected to MongoDB: {settings.database_name}")


async def close_database_connection():
    global client
    if client:
        client.close()
        print("Disconnected from MongoDB")


def get_database():
    return db
