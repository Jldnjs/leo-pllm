from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date

class LoginRequest(BaseModel):
    email:EmailStr
    password:str

class SignUpRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "USER"
    mobile: str

class AdminMemberResponse(BaseModel):
    member_no:int
    name: str
    email: EmailStr
    role: str
    mobile: Optional[str] = None
    is_active: bool
    start_date: Optional[date] = None
    end_date: Optional[date] = None # 값 없어도(None) 안 터지도록 Optional 처리

    class Config:
        from_attributes = True # SQLAlchemy 객체 자동 변환 허용