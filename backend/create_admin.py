import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
client = AsyncIOMotorClient(MONGO_URI)
db = client["college_ai_db"]
admins_collection = db["admins"]

ADMIN_EMAIL = "admin@collegeai.com"
ADMIN_PASSWORD = "Admin@123"
ADMIN_NAME = "Super Admin"


async def create_admin():
    existing = await admins_collection.find_one({"email": ADMIN_EMAIL})
    if existing:
        print(f"Admin already exists: {ADMIN_EMAIL}")
        return

    hashed = bcrypt.hashpw(ADMIN_PASSWORD[:72].encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    await admins_collection.insert_one({
        "name": ADMIN_NAME,
        "email": ADMIN_EMAIL,
        "password": hashed,
        "role": "admin",
    })
    print("Admin created successfully!")
    print(f"   Email   : {ADMIN_EMAIL}")
    print(f"   Password: {ADMIN_PASSWORD}")


asyncio.run(create_admin())
