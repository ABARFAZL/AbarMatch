import os
from pathlib import Path
from typing import Dict

# لودر اختصاصی سبک برای خواندن فایل .env بدون وابستگی اضافه
env_path = Path(__file__).resolve().parent.parent / ".env"
if env_path.exists():
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ[k.strip()] = v.strip()

class Settings:
    PROJECT_NAME: str = "AbarMatch"
    VERSION: str = "1.0.0"
    
    # Telegram Bot Settings
    BOT_TOKEN: str = os.getenv("TELEGRAM_BOT_TOKEN", "")
    TELEGRAM_PROXY: str = os.getenv("TELEGRAM_PROXY", "")
    
    # Database Settings (Default async SQLite with pure JSON support)
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///abarmatch.db")
    
    # Matching Engine Parameters
    ASYMMETRY_PENALTY_LAMBDA: float = 0.15   # جریمه عدم‌تقارن شدید در سازگاری دوجانبه
    MIN_CONFIDENCE_THRESHOLD: float = 0.30   # حداقل ضریب تکمیل داده
    AGE_SIGMOID_DECAY_RATE: float = 0.65     # نرخ افت نمره سن خارج از بازه
    
    # اوزان پایه پیش‌فرض
    DEFAULT_WEIGHTS: Dict[str, float] = {
        "age": 0.20,
        "education": 0.15,
        "mbti": 0.15,
        "orientation": 0.10,
        "location": 0.15,
        "relationship_intent": 0.20,
        "communication_distance": 0.05
    }

settings = Settings()
