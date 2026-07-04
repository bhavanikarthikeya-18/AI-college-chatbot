import httpx
import os
import json
from dotenv import load_dotenv

load_dotenv()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
MODEL = "meta-llama/llama-3.1-8b-instruct"

HEADERS = {
    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
    "Content-Type": "application/json",
}


async def ask_openrouter(prompt: str) -> str:
    payload = {
        "model": MODEL,
        "messages": [{"role": "user", "content": prompt}],
    }
    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(OPENROUTER_URL, headers=HEADERS, json=payload)
        response.raise_for_status()
        data = response.json()
        return data["choices"][0]["message"]["content"]


def _parse_json(raw: str) -> dict:
    try:
        start = raw.find("{")
        end = raw.rfind("}") + 1
        return json.loads(raw[start:end])
    except Exception:
        return {"raw_response": raw}


async def get_college_info(college_name: str) -> dict:
    prompt = f"""
You are a college information assistant. Provide detailed information about "{college_name}" in India.
Return ONLY a valid JSON object with this exact structure (no extra text):
{{
  "college_name": "full official name",
  "location": "city, state",
  "courses": ["course1", "course2", "course3"],
  "fees": {{"BTech": "X lakhs/year", "MBA": "Y lakhs/year"}},
  "ranking": "NIRF rank or other ranking",
  "placements": {{"average_package": "X LPA", "highest_package": "Y LPA", "top_recruiters": ["company1", "company2"]}},
  "cutoff": {{"JEE_Main": "rank range", "JEE_Advanced": "rank range"}},
  "overview": "2-3 sentence overview of the college",
  "last_updated": "2024"
}}
"""
    raw = await ask_openrouter(prompt)
    return _parse_json(raw)


async def get_faculty_details(college_name: str, branch: str) -> dict:
    prompt = f"""
Provide faculty details for the {branch} department at "{college_name}" in India.
Return ONLY a valid JSON object:
{{
  "college_name": "{college_name}",
  "branch": "{branch}",
  "faculty": [
    {{
      "name": "Prof. Name",
      "designation": "Professor/Associate Professor/Assistant Professor",
      "qualification": "PhD/MTech",
      "experience": "X years",
      "research_areas": ["area1", "area2"]
    }}
  ]
}}
Provide at least 5 faculty members with realistic details.
"""
    raw = await ask_openrouter(prompt)
    return _parse_json(raw)


async def get_admission_modes(college_name: str) -> dict:
    prompt = f"""
Provide all admission pathways and modes for "{college_name}" in India.
Return ONLY a valid JSON object:
{{
  "college_name": "{college_name}",
  "entrance_exams": ["JEE Main", "JEE Advanced", "EAMCET"],
  "management_quota": true,
  "direct_admission": false,
  "nri_quota": true,
  "spot_admission": false,
  "scholarships": ["Merit scholarship", "SC/ST scholarship"],
  "counselling_steps": ["Step 1: Register", "Step 2: Fill choices", "Step 3: Allotment"],
  "important_dates": {{"application_start": "Jan 2024", "counselling": "Jun 2024"}},
  "contact": {{"phone": "XXXXXXXXXX", "email": "admissions@college.ac.in", "website": "www.college.ac.in"}}
}}
"""
    raw = await ask_openrouter(prompt)
    return _parse_json(raw)


async def translate_text(text: str, target_language: str) -> str:
    prompt = f"Translate the following text to {target_language}. Return only the translated text, nothing else:\n\n{text}"
    return await ask_openrouter(prompt)


async def predict_eligibility(rank: int, branch: str, category: str, state: str, exam: str) -> dict:
    prompt = f"""
A student has rank {rank} in {exam} entrance exam.
Category: {category}, Branch: {branch}, State preference: {state}.
Suggest colleges that accept {exam} scores, categorized as safe, moderate, and dream.
Return ONLY a valid JSON object:
{{
  "safe": [{{"name": "college", "location": "city", "cutoff": "rank range", "fees": "approx fees", "type": "NIT/IIT/Private", "exam_accepted": "{exam}"}}],
  "moderate": [{{"name": "college", "location": "city", "cutoff": "rank range", "fees": "approx fees", "type": "NIT/IIT/Private", "exam_accepted": "{exam}"}}],
  "dream": [{{"name": "college", "location": "city", "cutoff": "rank range", "fees": "approx fees", "type": "NIT/IIT/Private", "exam_accepted": "{exam}"}}]
}}
Provide 4 colleges in each category. Focus on Indian colleges that accept {exam} and are relevant to the state and category.
"""
    raw = await ask_openrouter(prompt)
    return _parse_json(raw)


async def chatbot_smart(message: str, language: str, college_context: str = "") -> str:
    context = f"\nCollege context: {college_context}" if college_context else ""
    prompt = f"""You are a helpful college admission assistant for Indian students.{context}
Answer the following question in {language} language. Be concise and helpful.
Question: {message}"""
    return await ask_openrouter(prompt)


async def compare_colleges_ai(college1: str, college2: str) -> dict:
    prompt = f"""
Compare "{college1}" and "{college2}" Indian colleges in detail.
Return ONLY a valid JSON object:
{{
  "college1": {{
    "name": "full name",
    "location": "city",
    "ranking": "rank",
    "avg_fees": 500000,
    "avg_placement": 800000,
    "highest_placement": 2000000,
    "courses_count": 20,
    "established": "year",
    "faculty_strength": 150,
    "infrastructure_score": 8,
    "location_advantage": "Metro city with good industry connections"
  }},
  "college2": {{
    "name": "full name",
    "location": "city",
    "ranking": "rank",
    "avg_fees": 400000,
    "avg_placement": 700000,
    "highest_placement": 1800000,
    "courses_count": 18,
    "established": "year",
    "faculty_strength": 120,
    "infrastructure_score": 7,
    "location_advantage": "Tier-2 city with growing IT sector"
  }},
  "summary": "detailed AI-generated comparison summary in 3-4 sentences"
}}
Use numeric values (in INR) for fees and placements. infrastructure_score is out of 10.
"""
    raw = await ask_openrouter(prompt)
    return _parse_json(raw)
