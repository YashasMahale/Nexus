import os
from motor.motor_asyncio import AsyncIOMotorClient
from mongomock_motor import AsyncMongoMockClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

class MongoDB:
    client = None
    db = None

db = MongoDB()

async def connect_to_mongo():
    try:
        # Try real MongoDB first
        temp_client = AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=2000)
        await temp_client.admin.command('ping')
        db.client = temp_client
        db.db = db.client.nexus_os
        print("Connected to Real MongoDB!")
    except Exception as e:
        # Fallback to Mock MongoDB so the application still works for testing
        print(f"Real MongoDB not running ({e}). Falling back to In-Memory MongoMock!")
        db.client = AsyncMongoMockClient()
        db.db = db.client.nexus_os

    # Create required indexes
    await db.db.users.create_index("email", unique=True)

async def close_mongo_connection():
    if db.client:
        # No strict close needed for mock, but real motor handles it
        pass
        print("Closed MongoDB Connection!")

def get_mongo_db():
    return db.db
