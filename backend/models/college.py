from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class CollegeModel(BaseModel):
    college_name: str
    location: str
    courses: List[str]
    fees: dict
    ranking: Optional[str]
    placements: Optional[dict]
    cutoff: Optional[dict]
    last_updated: Optional[str]
