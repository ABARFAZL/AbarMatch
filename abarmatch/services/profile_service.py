"""
سرویس مدیریت کاربران، پروفایل‌های فردی، ترجیحات و واکشی کاندیداها
"""
from typing import Optional, List, Dict, Any, Tuple
from datetime import datetime, date
from sqlalchemy import select, and_, not_
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from abarmatch.database.models import (
    User, PersonalProfile, MatchingPreference, 
    UserInteraction, VisibilityState, InteractionType
)
from abarmatch.services.matching_engine import MatchingEngine, CompatibilityResult

class ProfileService:
    @staticmethod
    async def get_or_create_user(
        db: AsyncSession, 
        telegram_id: int, 
        username: Optional[str] = None, 
        first_name: Optional[str] = None
    ) -> User:
        stmt = (
            select(User)
            .options(selectinload(User.profile), selectinload(User.preference))
            .where(User.telegram_id == telegram_id)
        )
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()

        if not user:
            user = User(
                telegram_id=telegram_id,
                username=username,
                first_name=first_name,
                visibility_state=VisibilityState.DISCOVERABLE
            )
            db.add(user)
            await db.flush()

            # ایجاد پروفایل و ترجیحات پیش‌فرض خالی
            profile = PersonalProfile(user_id=user.id)
            preference = MatchingPreference(user_id=user.id)
            db.add_all([profile, preference])
            await db.commit()
            await db.refresh(user, ["profile", "preference"])
        else:
            # به‌روزرسانی مشخصات پایه تلگرام در صورت تغییر
            changed = False
            if username and user.username != username:
                user.username = username
                changed = True
            if first_name and user.first_name != first_name:
                user.first_name = first_name
                changed = True
            if changed:
                await db.commit()

        return user

    @staticmethod
    def calculate_completion_rates(profile: PersonalProfile, preference: MatchingPreference) -> Tuple[float, float]:
        """
        محاسبه مجزای درصد تکمیل پروفایل شخصی و درصد تکمیل ترجیحات
        """
        # فیلدهای مشخصات فردی (من کیستم)
        profile_fields = [
            profile.calculated_age or profile.birth_date,
            profile.gender,
            profile.education_group,
            profile.education_field,
            profile.mbti,
            profile.personality_orientation,
            profile.city,
            profile.relationship_intentions
        ]
        profile_filled = sum(1 for f in profile_fields if f)
        profile_percent = round((profile_filled / len(profile_fields)) * 100, 1)

        # فیلدهای ترجیحات مچینگ (چه کسی را می‌خواهم)
        pref_fields = [
            preference.preferred_min_age and preference.preferred_max_age,
            preference.preferred_genders,
            preference.preferred_education_groups or preference.preferred_education_fields,
            preference.preferred_mbti_types,
            preference.preferred_orientations,
            preference.preferred_cities,
            preference.preferred_intentions,
            preference.criteria_weights
        ]
        pref_filled = sum(1 for f in pref_fields if f)
        pref_percent = round((pref_filled / len(pref_fields)) * 100, 1)

        return profile_percent, pref_percent

    @staticmethod
    async def update_profile(
        db: AsyncSession, 
        user_id: int, 
        **kwargs
    ) -> PersonalProfile:
        stmt = select(PersonalProfile).where(PersonalProfile.user_id == user_id)
        result = await db.execute(stmt)
        profile = result.scalar_one_or_none()

        if not profile:
            profile = PersonalProfile(user_id=user_id)
            db.add(profile)

        for key, value in kwargs.items():
            if hasattr(profile, key) and value is not None:
                setattr(profile, key, value)

        profile.updated_at = datetime.utcnow()
        await db.commit()
        await db.refresh(profile)
        return profile

    @staticmethod
    async def update_preferences(
        db: AsyncSession, 
        user_id: int, 
        **kwargs
    ) -> MatchingPreference:
        stmt = select(MatchingPreference).where(MatchingPreference.user_id == user_id)
        result = await db.execute(stmt)
        pref = result.scalar_one_or_none()

        if not pref:
            pref = MatchingPreference(user_id=user_id)
            db.add(pref)

        for key, value in kwargs.items():
            if hasattr(pref, key) and value is not None:
                setattr(pref, key, value)

        pref.updated_at = datetime.utcnow()
        await db.commit()
        await db.refresh(pref)
        return pref

    @staticmethod
    async def set_visibility(db: AsyncSession, user_id: int, state: VisibilityState) -> User:
        stmt = select(User).where(User.id == user_id)
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()
        if user:
            user.visibility_state = state
            await db.commit()
            await db.refresh(user)
        return user

    @staticmethod
    def _to_dict_profile(p: Optional[PersonalProfile]) -> Dict[str, Any]:
        if not p:
            return {}
        return {
            "gender": p.gender,
            "calculated_age": p.calculated_age,
            "education_group": p.education_group,
            "education_field": p.education_field,
            "education_fields_ranked": p.education_fields_ranked or [],
            "degree_level": p.degree_level,
            "university_type": p.university_type,
            "university_city": p.university_city,
            "military_status": p.military_status,
            "city": p.city,
            "origin_city": p.origin_city,
            "mbti": p.mbti,
            "personality_orientation": p.personality_orientation,
            "communication_distance": p.communication_distance,
            "relationship_intentions": p.relationship_intentions or []
        }

    @staticmethod
    def _to_dict_pref(pr: Optional[MatchingPreference]) -> Dict[str, Any]:
        if not pr:
            return {}
        return {
            "preferred_min_age": pr.preferred_min_age,
            "preferred_max_age": pr.preferred_max_age,
            "preferred_genders": pr.preferred_genders or [],
            "preferred_education_groups": pr.preferred_education_groups or [],
            "preferred_education_fields": pr.preferred_education_fields or [],
            "preferred_education_fields_ranked": pr.preferred_education_fields_ranked or [],
            "preferred_degree_levels": pr.preferred_degree_levels or [],
            "preferred_university_types": pr.preferred_university_types or [],
            "preferred_university_cities": pr.preferred_university_cities or [],
            "preferred_military_statuses": pr.preferred_military_statuses or [],
            "preferred_mbti_types": pr.preferred_mbti_types or [],
            "preferred_orientations": pr.preferred_orientations or [],
            "preferred_cities": pr.preferred_cities or [],
            "preferred_origin_cities": pr.preferred_origin_cities or [],
            "preferred_intentions": pr.preferred_intentions or [],
            "criteria_weights": pr.criteria_weights or {}
        }

    @staticmethod
    async def discover_matches(
        db: AsyncSession, 
        current_user: User, 
        limit: int = 10
    ) -> List[Tuple[User, CompatibilityResult]]:
        """
        واکشی و رتبه‌بندی کاندیداهای سازگار با رعایت کامل حریم خصوصی و عدم تکرار افراد قبلی
        """
        # واکشی آیدی افرادی که کاربر قبلاً با آنها تعامل داشته است (لایک، رد، بلاک)
        interacted_stmt = select(UserInteraction.to_user_id).where(UserInteraction.from_user_id == current_user.id)
        interacted_res = await db.execute(interacted_stmt)
        interacted_ids = set(interacted_res.scalars().all())
        interacted_ids.add(current_user.id) # خود کاربر نیز حذف شود

        # کاندیداهای واجد شرایط: فعال، قابل کشف، غیربلاک
        candidates_stmt = (
            select(User)
            .options(selectinload(User.profile), selectinload(User.preference))
            .where(
                and_(
                    User.is_active == True,
                    User.is_blocked == False,
                    User.visibility_state == VisibilityState.DISCOVERABLE,
                    not_(User.id.in_(interacted_ids))
                )
            )
        )
        candidates_res = await db.execute(candidates_stmt)
        candidates = candidates_res.scalars().all()

        if not candidates:
            return []

        # استخراج دیکشنری پروفایل و ترجیحات کاربر جاری
        curr_prof = ProfileService._to_dict_profile(current_user.profile)
        curr_pref = ProfileService._to_dict_pref(current_user.preference)

        scored_candidates: List[Tuple[User, CompatibilityResult]] = []

        for cand in candidates:
            cand_prof = ProfileService._to_dict_profile(cand.profile)
            cand_pref = ProfileService._to_dict_pref(cand.preference)

            comp_res = MatchingEngine.evaluate_match(
                curr_prof, curr_pref, cand_prof, cand_pref, cand.id
            )

            # اگر حداقل شرایط وجود داشته باشد و سازگاری دوجانبه بالای صفر باشد
            if comp_res.mutual_score > 0:
                scored_candidates.append((cand, comp_res))

        # مرتب‌سازی بر اساس ترکیب امتیاز دوجانبه و ضریب اطمینان
        scored_candidates.sort(
            key=lambda x: x[1].mutual_score * (0.8 + 0.2 * (x[1].confidence / 100.0)),
            reverse=True
        )

        return scored_candidates[:limit]
