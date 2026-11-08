import enum
from datetime import datetime, date
from typing import Optional, List, Dict, Any
from sqlalchemy import (
    Column, Integer, BigInteger, String, Float, Boolean, 
    DateTime, Date, ForeignKey, Enum as SQLEnum, JSON, Text
)
from sqlalchemy.orm import relationship
from abarmatch.database.db import Base

class VisibilityState(str, enum.Enum):
    DISCOVERABLE = "discoverable"
    HIDDEN = "hidden"
    TEMPORARY_INACTIVE = "temporary_inactive"

class GenderEnum(str, enum.Enum):
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"

class PersonalityOrientationEnum(str, enum.Enum):
    INTROVERT = "introvert"
    EXTROVERT = "extrovert"
    AMBIVERT = "ambivert"

class InteractionType(str, enum.Enum):
    LIKE = "like"
    PASS = "pass"
    REPORT = "report"
    BLOCK = "block"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    telegram_id = Column(BigInteger, unique=True, index=True, nullable=False)
    username = Column(String(128), nullable=True)
    first_name = Column(String(128), nullable=True)
    
    visibility_state = Column(
        SQLEnum(VisibilityState), 
        default=VisibilityState.DISCOVERABLE, 
        nullable=False
    )
    is_active = Column(Boolean, default=True, nullable=False)
    is_blocked = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    profile = relationship("PersonalProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    preference = relationship("MatchingPreference", back_populates="user", uselist=False, cascade="all, delete-orphan")

class PersonalProfile(Base):
    """
    دسته الف: شناسنامه شخصی و هویتی خود کاربر (من کیستم)
    """
    __tablename__ = "personal_profiles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    birth_date = Column(Date, nullable=True)
    calculated_age = Column(Integer, nullable=True)
    gender = Column(String(32), nullable=True)

    # تحصیلات و مقطع دانشگاهی
    education_group = Column(String(64), nullable=True)
    education_field = Column(String(128), nullable=True)
    education_fields_ranked = Column(JSON, default=list, nullable=False) # رشته‌ها به ترتیب اولویت: [{"rank": 1, "field": "..."}]
    degree_level = Column(String(64), nullable=True) # کارشناسی، ارشد، دکتری، انصرافی و...
    university_type = Column(String(64), nullable=True) # روزانه دولتی، شبانه، آزاد و...
    university_city = Column(String(64), nullable=True) # شهر محل دانشگاه

    # نظام وظیفه (برای آقایان)
    military_status = Column(String(64), nullable=True) # پایان خدمت، معافیت تحصیلی، معافیت دائم، در حال خدمت، مشمول

    # شهر و اصالت
    city = Column(String(64), nullable=True) # شهر سکونت فعلی
    origin_city = Column(String(64), nullable=True) # شهر اصالت و زادگاه

    # ابعاد روانشناختی و ارتباطی
    mbti = Column(String(4), nullable=True)
    personality_orientation = Column(String(32), nullable=True)
    communication_distance = Column(String(32), nullable=True)
    relationship_intentions = Column(JSON, default=list, nullable=False)

    bio = Column(Text, nullable=True)
    photo_file_id = Column(String(256), nullable=True)

    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    user = relationship("User", back_populates="profile")

class MatchingPreference(Base):
    """
    دسته ب: معیارهای ترجیحی فرد مقابل (چه کسی را می‌خواهم)
    """
    __tablename__ = "matching_preferences"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    preferred_min_age = Column(Integer, default=18, nullable=True)
    preferred_max_age = Column(Integer, default=50, nullable=True)
    preferred_genders = Column(JSON, default=list, nullable=False)

    # ترجیحات رشته‌ها و اولویت‌ها
    preferred_education_groups = Column(JSON, default=list, nullable=False)
    preferred_education_fields = Column(JSON, default=list, nullable=False)
    preferred_education_fields_ranked = Column(JSON, default=list, nullable=False) # رشته‌های هدف با اولویت رتبه‌بندی شده

    # ترجیحات مقطع و دوره دانشگاهی
    preferred_degree_levels = Column(JSON, default=list, nullable=False)
    preferred_university_types = Column(JSON, default=list, nullable=False)
    preferred_university_cities = Column(JSON, default=list, nullable=False)

    # ترجیحات نظام وظیفه
    preferred_military_statuses = Column(JSON, default=list, nullable=False)

    # ترجیحات شهر و اصالت
    preferred_cities = Column(JSON, default=list, nullable=False)
    preferred_origin_cities = Column(JSON, default=list, nullable=False)

    # ترجیحات شخصیتی و اهداف
    preferred_mbti_types = Column(JSON, default=list, nullable=False)
    preferred_orientations = Column(JSON, default=list, nullable=False)
    preferred_communication_modes = Column(JSON, default=list, nullable=False)
    preferred_intentions = Column(JSON, default=list, nullable=False)

    criteria_weights = Column(JSON, default=dict, nullable=False)

    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    user = relationship("User", back_populates="preference")

class UserInteraction(Base):
    __tablename__ = "user_interactions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    from_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    to_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)

    interaction_type = Column(SQLEnum(InteractionType), nullable=False)
    is_mutual = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

class CachedCompatibility(Base):
    __tablename__ = "cached_compatibilities"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_a_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    user_b_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)

    score_a_to_b = Column(Float, nullable=False)
    score_b_to_a = Column(Float, nullable=False)
    mutual_score = Column(Float, nullable=False)
    confidence = Column(Float, nullable=False)

    explanation = Column(JSON, default=dict, nullable=False)
    calculated_at = Column(DateTime, default=datetime.utcnow, nullable=False)

class BatchMatch(Base):
    """
    بسته ۱۰تایی پیشنهادی اختصاصی هر کاربر همراه با وضعیت انتخاب‌ها و تایید دوطرفه سایلنت
    """
    __tablename__ = "batch_matches"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    
    candidate_ids = Column(JSON, default=list, nullable=False)      # لیست ۱۰ کاندیدای پیشنهادی
    selected_ids = Column(JSON, default=list, nullable=False)       # تاییدشده‌ها توسط کاربر (تا سقف ۵ نفر)
    mutual_matched_ids = Column(JSON, default=list, nullable=False) # افرادی که هر دو تایید متقابل داده‌اند
    
    status = Column(String(32), default="PENDING_SELECTION", nullable=False) # PENDING_SELECTION, WAITING, COMPLETED
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
