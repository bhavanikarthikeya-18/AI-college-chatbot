from fastapi import APIRouter
from pydantic import BaseModel
from database.connection import faq_collection, colleges_collection
from services.ai_service import chatbot_smart

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    language: str = "English"


@router.post("/chatbot_query")
async def chatbot(req: ChatRequest):
    msg_lower = req.message.lower()

    # Step 1: Check FAQ collection
    faq = await faq_collection.find_one(
        {"question": {"$regex": msg_lower[:30], "$options": "i"}},
        {"_id": 0}
    )
    if faq:
        return {"response": faq["answer"], "source": "faq"}

    # Step 2: Check college data for context
    college_context = ""
    words = req.message.split()
    for word in words:
        if len(word) > 4:
            college = await colleges_collection.find_one(
                {"college_name": {"$regex": word, "$options": "i"}},
                {"_id": 0, "college_name": 1, "location": 1, "ranking": 1, "placements": 1}
            )
            if college:
                college_context = str(college)
                break

    # Step 3: Call AI
    response = await chatbot_smart(req.message, req.language, college_context)
    return {"response": response, "source": "ai"}
