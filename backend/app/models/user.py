import json
from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from sqlalchemy.orm import relationship
from app.database import Base

DEFAULT_USER_PREFERENCES = {
    "font_size": "normal",
    "reduced_motion": False,
    "auto_next_module": False,
    "ai_tone": "supportive",
    "reminder_enabled": True,
    "reminder_time": "19:00",
    "streak_reminder": True,
}

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    display_name = Column(String(100), nullable=True)
    image_path = Column(Text, nullable=True, default="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix")
    learning_target = Column(String(20), default="fokus", nullable=True)
    preferences_json = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    activities = relationship("Activity", back_populates="user", cascade="all, delete-orphan")
    insights = relationship("Insight", back_populates="user", cascade="all, delete-orphan")

    @property
    def preferences(self) -> dict:
        merged = dict(DEFAULT_USER_PREFERENCES)
        if self.preferences_json:
            try:
                parsed = json.loads(self.preferences_json)
                if isinstance(parsed, dict):
                    merged.update({k: v for k, v in parsed.items() if k in DEFAULT_USER_PREFERENCES})
            except Exception:
                pass
        return merged
