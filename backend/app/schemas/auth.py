from datetime import datetime
from typing import Any, Dict, Literal, Optional
from pydantic import BaseModel

class UserRegister(BaseModel):
    username: str
    email: str
    password: str
    display_name: Optional[str] = None
    image_path: Optional[str] = None

class UserLogin(BaseModel):
    username: str
    password: str

class UserProfileUpdate(BaseModel):
    display_name: Optional[str] = None
    email: Optional[str] = None
    image_path: Optional[str] = None

class UserPreferencesUpdate(BaseModel):
    font_size: Optional[Literal["small", "normal", "large"]] = None
    reduced_motion: Optional[bool] = None
    auto_next_module: Optional[bool] = None
    ai_tone: Optional[Literal["supportive", "strict", "concise"]] = None
    reminder_enabled: Optional[bool] = None
    reminder_time: Optional[str] = None
    streak_reminder: Optional[bool] = None

class UserPasswordUpdate(BaseModel):
    current_password: str
    new_password: str

class DeleteAccountRequest(BaseModel):
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    display_name: Optional[str] = None
    image_path: Optional[str] = None
    learning_target: Optional[str] = "fokus"
    preferences: Optional[Dict[str, Any]] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int = 86400
    user: UserResponse
