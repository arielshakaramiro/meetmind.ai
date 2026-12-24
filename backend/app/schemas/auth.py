"""Skema Pydantic untuk auth & user."""
from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.core.time import UtcDatetime


class UserRegister(BaseModel):
    email: EmailStr
    full_name: str = Field(default="", max_length=255)
    password: str = Field(min_length=8, max_length=72)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    role: str
    is_active: bool
    created_at: UtcDatetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
