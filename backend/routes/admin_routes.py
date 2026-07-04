from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel
from database.connection import colleges_collection, faculty_collection, admission_modes_collection, feedback_collection
from auth.jwt_handler import decode_token
from bson import ObjectId
from typing import Optional
import json

router = APIRouter()


def require_admin(authorization: str):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = decode_token(authorization.split(" ")[1])
    if not payload or payload.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return payload


@router.get("/admin/colleges")
async def list_colleges(authorization: str = Header(None)):
    require_admin(authorization)
    cursor = colleges_collection.find({}, {"_id": 1, "college_name": 1, "location": 1, "ranking": 1, "last_updated": 1})
    items = await cursor.to_list(length=100)
    for item in items:
        item["_id"] = str(item["_id"])
    return {"colleges": items}


class UpdateCollegeRequest(BaseModel):
    college_id: str
    updated_data: dict


@router.put("/admin/update_college")
async def update_college(req: UpdateCollegeRequest, authorization: str = Header(None)):
    require_admin(authorization)
    req.updated_data.pop("_id", None)
    result = await colleges_collection.update_one(
        {"_id": ObjectId(req.college_id)},
        {"$set": req.updated_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="College not found")
    return {"message": "College updated successfully"}


@router.delete("/admin/delete_college/{college_id}")
async def delete_college(college_id: str, authorization: str = Header(None)):
    require_admin(authorization)
    result = await colleges_collection.delete_one({"_id": ObjectId(college_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="College not found")
    return {"message": "College deleted successfully"}


@router.delete("/admin/delete_feedback/{college_name}")
async def delete_feedback(college_name: str, authorization: str = Header(None)):
    require_admin(authorization)
    result = await feedback_collection.delete_many(
        {"college_name": {"$regex": college_name, "$options": "i"}}
    )
    return {"message": f"Deleted {result.deleted_count} feedback entries"}


@router.get("/admin/all_feedback")
async def all_feedback(authorization: str = Header(None)):
    require_admin(authorization)
    cursor = feedback_collection.find({}, {"_id": 0}).sort("created_at", -1)
    items = await cursor.to_list(length=200)
    return {"feedback": items}
