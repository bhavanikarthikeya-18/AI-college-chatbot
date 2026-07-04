from fastapi import APIRouter
from pydantic import BaseModel
from database.connection import admission_modes_collection
from services.ai_service import get_admission_modes
from datetime import datetime

router = APIRouter()


class AdmissionRequest(BaseModel):
    college_name: str


@router.post("/admission_modes")
async def admission_modes(req: AdmissionRequest):
    existing = await admission_modes_collection.find_one(
        {"college_name": {"$regex": req.college_name, "$options": "i"}},
        {"_id": 0}
    )
    if existing:
        return {"source": "database", "data": existing}

    data = await get_admission_modes(req.college_name)

    if "college_name" in data and "raw_response" not in data:
        data["last_updated"] = datetime.now().strftime("%Y-%m-%d")
        await admission_modes_collection.insert_one({**data})

    return {"source": "ai", "data": data}
