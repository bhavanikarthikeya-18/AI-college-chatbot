from fastapi import APIRouter
from pydantic import BaseModel
from services.ai_service import translate_text

router = APIRouter()

class TranslateRequest(BaseModel):
    text: str
    target_language: str


@router.post("/translate_content")
async def translate_content(req: TranslateRequest):
    translated = await translate_text(req.text, req.target_language)
    return {"translated": translated}
