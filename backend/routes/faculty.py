from fastapi import APIRouter
from pydantic import BaseModel
from database.connection import faculty_collection
from services.ai_service import get_faculty_details
from datetime import datetime

router = APIRouter()


class FacultyRequest(BaseModel):
    college_name: str
    branch: str


@router.post("/faculty_details")
async def faculty_details(req: FacultyRequest):
    existing = await faculty_collection.find_one(
        {"college_name": {"$regex": req.college_name, "$options": "i"},
         "branch": {"$regex": req.branch, "$options": "i"}},
        {"_id": 0}
    )
    if existing:
        return {"source": "database", "data": existing}

    data = await get_faculty_details(req.college_name, req.branch)

    if "faculty" in data:
        data["last_updated"] = datetime.now().strftime("%Y-%m-%d")
        await faculty_collection.insert_one({**data})

    return {"source": "ai", "data": data}
