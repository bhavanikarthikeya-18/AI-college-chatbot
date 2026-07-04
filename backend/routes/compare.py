from fastapi import APIRouter, Header
from pydantic import BaseModel
from database.connection import history_collection
from services.ai_service import compare_colleges_ai
from auth.jwt_handler import decode_token
from datetime import datetime

router = APIRouter()


class CompareRequest(BaseModel):
    college1: str
    college2: str


@router.post("/compare_colleges")
async def compare_colleges(req: CompareRequest, authorization: str = Header(None)):
    data = await compare_colleges_ai(req.college1, req.college2)

    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        payload = decode_token(token)
        if payload:
            await history_collection.insert_one({
                "email": payload["sub"],
                "type": "comparison",
                "input": {"college1": req.college1, "college2": req.college2},
                "result": data,
                "created_at": datetime.now().isoformat(),
            })

    return {"data": data}
