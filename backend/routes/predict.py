from fastapi import APIRouter, Header
from pydantic import BaseModel
from database.connection import history_collection
from services.ai_service import predict_eligibility
from auth.jwt_handler import decode_token
from datetime import datetime

router = APIRouter()


class PredictRequest(BaseModel):
    rank: int
    branch: str
    category: str = "General"
    state: str = "All India"
    exam: str = "JEE Main"


@router.post("/predict_eligibility")
async def predict(req: PredictRequest, authorization: str = Header(None)):
    result = await predict_eligibility(req.rank, req.branch, req.category, req.state, req.exam)

    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        payload = decode_token(token)
        if payload:
            await history_collection.insert_one({
                "email": payload["sub"],
                "type": "prediction",
                "input": {
                    "rank": req.rank,
                    "branch": req.branch,
                    "category": req.category,
                    "state": req.state,
                    "exam": req.exam,
                },
                "result": result,
                "created_at": datetime.now().isoformat(),
            })

    return {"data": result}


@router.post("/predict_admission")
async def predict_admission_compat(req: PredictRequest):
    result = await predict_eligibility(req.rank, req.branch, req.category, req.state, req.exam)
    return {"data": result}
