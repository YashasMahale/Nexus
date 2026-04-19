from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from utils.mongo_db import get_mongo_db
from schemas.auth_schemas import UserCreate, UserLogin, UserResponse, ForgotPasswordRequest, Token
from services.auth_service import get_password_hash, verify_password, create_access_token, decode_access_token
from services.email_service import send_new_password_email
from datetime import datetime
import secrets

router = APIRouter(prefix="/auth", tags=["auth"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)

async def get_current_user(token: str = Depends(oauth2_scheme), db=Depends(get_mongo_db)):
    guest_user = {"_id": "legacy", "name": "Guest", "preferences": {}, "usage_history": []}
    if not token:
        return guest_user
        
    payload = decode_access_token(token)
    if not payload:
        return guest_user
        
    email = payload.get("sub")
    if not email:
        return guest_user
    
    try:
        user = await db.users.find_one({"email": email})
        if not user:
            return guest_user
        return user
    except Exception as e:
        print(f"Auth DB Error: {e}")
        return guest_user

@router.post("/register", response_model=UserResponse)
async def register(user: UserCreate, db=Depends(get_mongo_db)):
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed_password = get_password_hash(user.password)
    new_user = {
        "name": user.name,
        "email": user.email,
        "hashed_password": hashed_password,
        "created_at": datetime.utcnow(),
        "last_login": None,
        "preferences": {},
        "usage_history": []
    }
    
    result = await db.users.insert_one(new_user)
    new_user["id"] = str(result.inserted_id)
    return new_user

@router.post("/login", response_model=Token)
async def login(user: UserLogin, db=Depends(get_mongo_db)):
    db_user = await db.users.find_one({"email": user.email})
    if not db_user or not verify_password(user.password, db_user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
        
    # Update last login
    await db.users.update_one({"_id": db_user["_id"]}, {"$set": {"last_login": datetime.utcnow()}})
    
    access_token = create_access_token(data={"sub": db_user["email"], "id": str(db_user["_id"])})
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/forgot-password")
async def forgot_password(req: ForgotPasswordRequest, db=Depends(get_mongo_db)):
    db_user = await db.users.find_one({"email": req.email})
    if not db_user:
        # Return generic safe error even if it doesn't exist, to prevent email enumeration
        # But per requirements: "If not exists: Return proper error message" / safe error
        return {"message": "If an account exists with that email, a new password has been sent."}
        
    # Generate new random password
    new_password = secrets.token_urlsafe(8)
    hashed_password = get_password_hash(new_password)
    
    await db.users.update_one({"_id": db_user["_id"]}, {"$set": {"hashed_password": hashed_password}})
    
    # Send email
    send_new_password_email(req.email, new_password)
    
    return {"message": "If an account exists with that email, a new password has been sent."}

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    current_user["id"] = str(current_user["_id"])
    return current_user
