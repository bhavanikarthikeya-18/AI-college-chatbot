from fastapi import APIRouter
from pydantic import BaseModel
from database.connection import colleges_collection
from services.ai_service import get_college_info
from datetime import datetime

router = APIRouter()


class SearchRequest(BaseModel):
    college_name: str


@router.post("/search_college")
async def search_college(req: SearchRequest):
    name = req.college_name.strip().lower()
    existing = await colleges_collection.find_one(
        {"college_name": {"$regex": name, "$options": "i"}},
        {"_id": 0}
    )
    if existing:
        return {"source": "database", "data": existing}

    data = await get_college_info(req.college_name)

    if "college_name" in data and "raw_response" not in data:
        data["last_updated"] = datetime.now().strftime("%Y-%m-%d")
        await colleges_collection.insert_one({**data})

    return {"source": "ai", "data": data}
