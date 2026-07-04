from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from database.connection import users_collection, admins_collection
from auth.jwt_handler import hash_password, verify_password, create_token

router = APIRouter()


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


@router.post("/register_user")
async def register_user(req: RegisterRequest):
    existing = await users_collection.find_one({"email": req.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = {
        "name": req.name,
        "email": req.email,
        "password": hash_password(req.password),
        "role": "student",
    }
    await users_collection.insert_one(user)
    token = create_token({"sub": req.email, "role": "student", "name": req.name})
    return {"token": token, "name": req.name, "email": req.email, "role": "student"}


@router.post("/login_user")
async def login_user(req: LoginRequest):
    user = await users_collection.find_one({"email": req.email})
    if not user or not verify_password(req.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token({"sub": req.email, "role": "student", "name": user["name"]})
    return {"token": token, "name": user["name"], "email": req.email, "role": "student"}


@router.post("/login_admin")
async def login_admin(req: LoginRequest):
    admin = await admins_collection.find_one({"email": req.email})
    if not admin or not verify_password(req.password, admin["password"]):
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    token = create_token({"sub": req.email, "role": "admin", "name": admin["name"]})
    return {"token": token, "name": admin["name"], "email": req.email, "role": "admin"}
