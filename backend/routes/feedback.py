from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel
from database.connection import feedback_collection
from auth.jwt_handler import decode_token
from datetime import datetime
from typing import Optional

router = APIRouter()


class FeedbackRequest(BaseModel):
    college_name: str
    rating: int          # 1-5
    comment: str
    reviewer_name: Optional[str] = "Anonymous"


@router.post("/add_feedback")
async def add_feedback(req: FeedbackRequest, authorization: str = Header(None)):
    if req.rating < 1 or req.rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    name = req.reviewer_name
    if authorization and authorization.startswith("Bearer "):
        payload = decode_token(authorization.split(" ")[1])
        if payload:
            name = payload.get("name", name)

    await feedback_collection.insert_one({
        "college_name": req.college_name,
        "rating": req.rating,
        "comment": req.comment,
        "reviewer_name": name,
        "created_at": datetime.now().isoformat(),
    })
    return {"message": "Feedback submitted successfully"}


@router.get("/get_feedback/{college_name}")
async def get_feedback(college_name: str):
    cursor = feedback_collection.find(
        {"college_name": {"$regex": college_name, "$options": "i"}},
        {"_id": 0}
    ).sort("created_at", -1)
    items = await cursor.to_list(length=50)
    avg = round(sum(f["rating"] for f in items) / len(items), 1) if items else 0
    return {"feedback": items, "average_rating": avg, "total": len(items)}
