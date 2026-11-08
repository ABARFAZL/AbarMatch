import asyncio
import os
import sys
from datetime import datetime, date
from sqlalchemy import select, delete
from abarmatch.database.db import AsyncSessionLocal, init_db
from abarmatch.database.models import (
    User, PersonalProfile, MatchingPreference, VisibilityState
)
from abarmatch.services.card_generator import generate_profile_card, create_blurred_avatar

DUMMY_USERS = [
    {
        "telegram_id": 90001,
        "username": "ava_ai",
        "first_name": "آوا",
        "gender": "female",
        "age": 25,
        "birth_date": date(2001, 4, 15),
        "education_group": "فنی و مهندسی",
        "education_field": "مهندسی کامپیوتر و هوش مصنوعی",
        "education_fields_ranked": [{"rank": 1, "field": "مهندسی کامپیوتر"}, {"rank": 2, "field": "هوش مصنوعی"}],
        "degree_level": "کارشناسی ارشد",
        "university_type": "روزانه دولتی",
        "university_city": "تهران",
        "military_status": "ندارد",
        "city": "تهران",
        "origin_city": "اصفهان",
        "mbti": "ENFP",
        "personality_orientation": "extrovert",
        "communication_distance": "balanced",
        "relationship_intentions": ["ازدواج دائم", "رشد فردی و هم‌افزایی"],
        "bio": "علاقه‌مند به کتاب، سفر و هوش مصنوعی. به دنبال رابطه پایدار و بر پایه احترام متقابل.",
        # Preferences
        "pref_genders": ["male"],
        "pref_min_age": 25,
        "pref_max_age": 34,
        "pref_degrees": ["کارشناسی", "کارشناسی ارشد", "دکتری"],
        "pref_cities": ["تهران", "اصفهان"],
        "pref_intentions": ["ازدواج دائم", "رشد فردی و هم‌افزایی"]
    },
    {
        "telegram_id": 90002,
        "username": "sara_psy",
        "first_name": "سارا",
        "gender": "female",
        "age": 27,
        "birth_date": date(1999, 8, 20),
        "education_group": "علوم انسانی",
        "education_field": "روانشناسی بالینی",
        "education_fields_ranked": [{"rank": 1, "field": "روانشناسی"}, {"rank": 2, "field": "علوم شناختی"}],
        "degree_level": "کارشناسی ارشد",
        "university_type": "روزانه دولتی",
        "university_city": "تهران",
        "military_status": "ندارد",
        "city": "تهران",
        "origin_city": "تبریز",
        "mbti": "INFJ",
        "personality_orientation": "introvert",
        "communication_distance": "deep",
        "relationship_intentions": ["ازدواج دائم", "رابطه عمیق و متعهدانه"],
        "bio": "مشاور و پژوهشگر. اولویت اول من درک متقابل، گفت‌وگو و آرامش در مسیر زندگیه.",
        # Preferences
        "pref_genders": ["male"],
        "pref_min_age": 26,
        "pref_max_age": 35,
        "pref_degrees": ["کارشناسی ارشد", "دکتری"],
        "pref_cities": ["تهران"],
        "pref_intentions": ["ازدواج دائم", "رابطه عمیق و متعهدانه"]
    },
    {
        "telegram_id": 90003,
        "username": "niloufar_med",
        "first_name": "نیلوفر",
        "gender": "female",
        "age": 24,
        "birth_date": date(2002, 1, 10),
        "education_group": "علوم پزشکی",
        "education_field": "پزشکی عمومی",
        "education_fields_ranked": [{"rank": 1, "field": "پزشکی عمومی"}],
        "degree_level": "دکتری حرفه‌ای",
        "university_type": "روزانه دولتی",
        "university_city": "مشهد",
        "military_status": "ندارد",
        "city": "مشهد",
        "origin_city": "مشهد",
        "mbti": "INTJ",
        "personality_orientation": "ambivert",
        "communication_distance": "balanced",
        "relationship_intentions": ["ازدواج دائم"],
        "bio": "انترن پزشکی. عاشق یادگیری مستمر و ساختن یک زندگی هدفمند و صمیمی.",
        # Preferences
        "pref_genders": ["male"],
        "pref_min_age": 25,
        "pref_max_age": 33,
        "pref_degrees": ["دکتری حرفه‌ای", "کارشناسی ارشد", "دکتری"],
        "pref_cities": ["مشهد", "تهران"],
        "pref_intentions": ["ازدواج دائم"]
    },
    {
        "telegram_id": 90004,
        "username": "kimia_arch",
        "first_name": "کیمیا",
        "gender": "female",
        "age": 26,
        "birth_date": date(2000, 6, 5),
        "education_group": "هنر و معماری",
        "education_field": "معماری و دکوراسیون داخلی",
        "education_fields_ranked": [{"rank": 1, "field": "معماری"}],
        "degree_level": "کارشناسی ارشد",
        "university_type": "روزانه دولتی",
        "university_city": "شیراز",
        "military_status": "ندارد",
        "city": "شیراز",
        "origin_city": "شیراز",
        "mbti": "ISFP",
        "personality_orientation": "introvert",
        "communication_distance": "warm",
        "relationship_intentions": ["آشنایی هدفمند", "ازدواج دائم"],
        "bio": "طراح معمار، عاشق هنر و طبیعت‌گردی. دنبال کسی که در کنار هم رشد کنیم.",
        # Preferences
        "pref_genders": ["male"],
        "pref_min_age": 26,
        "pref_max_age": 34,
        "pref_degrees": ["کارشناسی", "کارشناسی ارشد"],
        "pref_cities": ["شیراز", "تهران"],
        "pref_intentions": ["آشنایی هدفمند", "ازدواج دائم"]
    },
    {
        "telegram_id": 90005,
        "username": "helia_pharma",
        "first_name": "هلیا",
        "gender": "female",
        "age": 28,
        "birth_date": date(1998, 11, 14),
        "education_group": "علوم پزشکی",
        "education_field": "داروسازی",
        "education_fields_ranked": [{"rank": 1, "field": "داروسازی"}],
        "degree_level": "دکتری حرفه‌ای",
        "university_type": "روزانه دولتی",
        "university_city": "تهران",
        "military_status": "ندارد",
        "city": "تهران",
        "origin_city": "رشت",
        "mbti": "ENTJ",
        "personality_orientation": "extrovert",
        "communication_distance": "direct",
        "relationship_intentions": ["ازدواج دائم", "مشارکت در اهداف زندگی"],
        "bio": "دکتر داروساز، اهل برنامه‌ریزی، ورزش و توسعه فردی.",
        # Preferences
        "pref_genders": ["male"],
        "pref_min_age": 28,
        "pref_max_age": 38,
        "pref_degrees": ["دکتری", "کارشناسی ارشد"],
        "pref_cities": ["تهران", "رشت"],
        "pref_intentions": ["ازدواج دائم"]
    },
    {
        "telegram_id": 90006,
        "username": "maryam_law",
        "first_name": "مریم",
        "gender": "female",
        "age": 25,
        "birth_date": date(2001, 2, 28),
        "education_group": "علوم انسانی",
        "education_field": "حقوق خصوصی",
        "education_fields_ranked": [{"rank": 1, "field": "حقوق"}],
        "degree_level": "کارشناسی ارشد",
        "university_type": "روزانه دولتی",
        "university_city": "تهران",
        "military_status": "ندارد",
        "city": "تهران",
        "origin_city": "اصفهان",
        "mbti": "ENFJ",
        "personality_orientation": "extrovert",
        "communication_distance": "warm",
        "relationship_intentions": ["ازدواج دائم"],
        "bio": "کارآموز وکالت، صبور و دقیق. ارزش زیادی برای خانواده و صداقت قائلم.",
        # Preferences
        "pref_genders": ["male"],
        "pref_min_age": 26,
        "pref_max_age": 34,
        "pref_degrees": ["کارشناسی ارشد", "دکتری"],
        "pref_cities": ["تهران", "اصفهان"],
        "pref_intentions": ["ازدواج دائم"]
    },
    # Male Dummy Profiles (برای کاربرانی که خانم هستند یا تست دوجانبه)
    {
        "telegram_id": 90007,
        "username": "armin_dev",
        "first_name": "آرمین",
        "gender": "male",
        "age": 28,
        "birth_date": date(1998, 5, 12),
        "education_group": "فنی و مهندسی",
        "education_field": "مهندسی نرم‌افزار",
        "education_fields_ranked": [{"rank": 1, "field": "مهندسی کامپیوتر"}],
        "degree_level": "کارشناسی ارشد",
        "university_type": "روزانه دولتی",
        "university_city": "تهران",
        "military_status": "پایان خدمت",
        "city": "تهران",
        "origin_city": "تهران",
        "mbti": "INTJ",
        "personality_orientation": "introvert",
        "communication_distance": "balanced",
        "relationship_intentions": ["ازدواج دائم", "رشد فردی و هم‌افزایی"],
        "bio": "مدیر فنی پروژه نرم‌افزاری. عاشق تکنولوژی، موسیقی و کوهنوردی.",
        # Preferences
        "pref_genders": ["female"],
        "pref_min_age": 22,
        "pref_max_age": 29,
        "pref_degrees": ["کارشناسی", "کارشناسی ارشد"],
        "pref_cities": ["تهران"],
        "pref_intentions": ["ازدواج دائم"]
    },
    {
        "telegram_id": 90008,
        "username": "parham_civ",
        "first_name": "پرهام",
        "gender": "male",
        "age": 30,
        "birth_date": date(1996, 9, 3),
        "education_group": "فنی و مهندسی",
        "education_field": "مهندسی عمران و سازه",
        "education_fields_ranked": [{"rank": 1, "field": "مهندسی عمران"}],
        "degree_level": "کارشناسی ارشد",
        "university_type": "روزانه دولتی",
        "university_city": "شیراز",
        "military_status": "معافیت دائم",
        "city": "شیراز",
        "origin_city": "شیراز",
        "mbti": "ENTP",
        "personality_orientation": "extrovert",
        "communication_distance": "friendly",
        "relationship_intentions": ["ازدواج دائم", "رابطه عاطفی هدفمند"],
        "bio": "مهندس مشاور پروژه‌های عمرانی. خوش‌بین، پرانرژی و به دنبال همسفر واقعی زندگی.",
        # Preferences
        "pref_genders": ["female"],
        "pref_min_age": 23,
        "pref_max_age": 30,
        "pref_degrees": ["کارشناسی", "کارشناسی ارشد"],
        "pref_cities": ["شیراز", "تهران"],
        "pref_intentions": ["ازدواج دائم"]
    },
    {
        "telegram_id": 90009,
        "username": "soheil_ee",
        "first_name": "سهیل",
        "gender": "male",
        "age": 27,
        "birth_date": date(1999, 3, 21),
        "education_group": "فنی و مهندسی",
        "education_field": "مهندسی برق و الکترونیک",
        "education_fields_ranked": [{"rank": 1, "field": "مهندسی برق"}],
        "degree_level": "دکتری",
        "university_type": "روزانه دولتی",
        "university_city": "تهران",
        "military_status": "معافیت تحصیلی",
        "city": "تهران",
        "origin_city": "اصفهان",
        "mbti": "INTP",
        "personality_orientation": "introvert",
        "communication_distance": "deep",
        "relationship_intentions": ["ازدواج دائم"],
        "bio": "دانشجوی دکتری برق. اهل پادکست، علم و مکالمات عمیق.",
        # Preferences
        "pref_genders": ["female"],
        "pref_min_age": 22,
        "pref_max_age": 28,
        "pref_degrees": ["کارشناسی", "کارشناسی ارشد", "دکتری"],
        "pref_cities": ["تهران", "اصفهان"],
        "pref_intentions": ["ازدواج دائم"]
    },
    {
        "telegram_id": 90010,
        "username": "danial_dent",
        "first_name": "دانیال",
        "gender": "male",
        "age": 31,
        "birth_date": date(1995, 7, 18),
        "education_group": "علوم پزشکی",
        "education_field": "دندانپزشکی",
        "education_fields_ranked": [{"rank": 1, "field": "دندانپزشکی"}],
        "degree_level": "دکتری حرفه‌ای",
        "university_type": "روزانه دولتی",
        "university_city": "مشهد",
        "military_status": "پایان خدمت",
        "city": "مشهد",
        "origin_city": "مشهد",
        "mbti": "ENTJ",
        "personality_orientation": "extrovert",
        "communication_distance": "warm",
        "relationship_intentions": ["ازدواج دائم"],
        "bio": "دندانپزشک، هدفمند، ورزشکار و پایبند به ارزش‌های اصیل اخلاقی.",
        # Preferences
        "pref_genders": ["female"],
        "pref_min_age": 23,
        "pref_max_age": 29,
        "pref_degrees": ["دکتری حرفه‌ای", "کارشناسی ارشد"],
        "pref_cities": ["مشهد", "تهران"],
        "pref_intentions": ["ازدواج دائم"]
    }
]

async def seed_data():
    await init_db()
    async with AsyncSessionLocal() as session:
        print("--- Starting to seed realistic test dummy profiles ---")

        for d in DUMMY_USERS:
            # Check if user already exists
            res = await session.execute(select(User).where(User.telegram_id == d["telegram_id"]))
            user = res.scalar_one_or_none()

            if not user:
                user = User(
                    telegram_id=d["telegram_id"],
                    username=d["username"],
                    first_name=d["first_name"],
                    visibility_state=VisibilityState.DISCOVERABLE,
                    is_active=True
                )
                session.add(user)
                await session.flush()
                print(f"Created user: {d['username']} (ID: {user.id})")
            else:
                user.first_name = d["first_name"]
                user.username = d["username"]
                user.visibility_state = VisibilityState.DISCOVERABLE
                await session.flush()
                print(f"Updating user: {d['username']} (ID: {user.id})")

            # Check profile
            prof_res = await session.execute(select(PersonalProfile).where(PersonalProfile.user_id == user.id))
            profile = prof_res.scalar_one_or_none()
            if not profile:
                profile = PersonalProfile(user_id=user.id)
                session.add(profile)

            profile.gender = d["gender"]
            profile.calculated_age = d["age"]
            profile.birth_date = d["birth_date"]
            profile.education_group = d["education_group"]
            profile.education_field = d["education_field"]
            profile.education_fields_ranked = d["education_fields_ranked"]
            profile.degree_level = d["degree_level"]
            profile.university_type = d["university_type"]
            profile.university_city = d["university_city"]
            profile.military_status = d["military_status"]
            profile.city = d["city"]
            profile.origin_city = d["origin_city"]
            profile.mbti = d["mbti"]
            profile.personality_orientation = d["personality_orientation"]
            profile.communication_distance = d["communication_distance"]
            profile.relationship_intentions = d["relationship_intentions"]
            profile.bio = d["bio"]

            # Preferences
            pref_res = await session.execute(select(MatchingPreference).where(MatchingPreference.user_id == user.id))
            pref = pref_res.scalar_one_or_none()
            if not pref:
                pref = MatchingPreference(user_id=user.id)
                session.add(pref)

            pref.preferred_genders = d["pref_genders"]
            pref.preferred_min_age = d["pref_min_age"]
            pref.preferred_max_age = d["pref_max_age"]
            pref.preferred_degree_levels = d["pref_degrees"]
            pref.preferred_cities = d["pref_cities"]
            pref.preferred_intentions = d["pref_intentions"]

            # Update timestamps
            profile.updated_at = datetime.utcnow()
            pref.updated_at = datetime.utcnow()

        await session.commit()
        print("SUCCESS: All dummy profiles successfully seeded into database!")

if __name__ == "__main__":
    asyncio.run(seed_data())
