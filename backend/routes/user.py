from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel
from database.connection import favorites_collection, history_collection
from auth.jwt_handler import decode_token

router = APIRouter()


def get_user_email(authorization: str = None):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ")[1]
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    return payload["sub"]


class FavoriteRequest(BaseModel):
    college_name: str
    college_data: dict = {}


@router.post("/save_favorite")
async def save_favorite(req: FavoriteRequest, authorization: str = Header(None)):
    email = get_user_email(authorization)
    existing = await favorites_collection.find_one({"email": email, "college_name": req.college_name})
    if existing:
        return {"message": "Already in favorites"}
    await favorites_collection.insert_one({
        "email": email,
        "college_name": req.college_name,
        "college_data": req.college_data,
    })
    return {"message": "Saved to favorites"}


@router.get("/get_favorites")
async def get_favorites(authorization: str = Header(None)):
    email = get_user_email(authorization)
    cursor = favorites_collection.find({"email": email}, {"_id": 0})
    favs = await cursor.to_list(length=50)
    return {"favorites": favs}


@router.delete("/remove_favorite/{college_name}")
async def remove_favorite(college_name: str, authorization: str = Header(None)):
    email = get_user_email(authorization)
    await favorites_collection.delete_one({"email": email, "college_name": college_name})
    return {"message": "Removed from favorites"}


@router.get("/get_history")
async def get_history(authorization: str = Header(None)):
    email = get_user_email(authorization)
    cursor = history_collection.find({"email": email}, {"_id": 0}).sort("created_at", -1)
    items = await cursor.to_list(length=20)
    return {"history": items}
