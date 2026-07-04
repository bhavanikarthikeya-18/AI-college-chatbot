from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

client = AsyncIOMotorClient(MONGO_URI)
db = client["college_ai_db"]

colleges_collection = db["colleges"]
users_collection = db["users"]
admins_collection = db["admins"]
favorites_collection = db["favorites"]
history_collection = db["history"]
faculty_collection = db["faculty_details"]
admission_modes_collection = db["admission_modes"]
faq_collection = db["faq"]
feedback_collection = db["feedback"]
