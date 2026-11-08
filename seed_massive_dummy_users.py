import asyncio
import os
import sys
import random
from datetime import datetime, date
from sqlalchemy import select
from abarmatch.database.db import AsyncSessionLocal, init_db
from abarmatch.database.models import (
    User, PersonalProfile, MatchingPreference, VisibilityState
)

# Comprehensive list of Iranian cities
CITIES = [
    ("تهران", "تهران"), ("مشهد", "مشهد"), ("اصفهان", "اصفهان"), ("شیراز", "شیراز"),
    ("تبریز", "تبریز"), ("کرج", "قزوین"), ("اهواز", "دزفول"), ("رشت", "لاهیجان"),
    ("همدان", "همدان"), ("یزد", "یزد"), ("کرمانشاه", "کرمانشاه"), ("کرمان", "رفسنجان"),
    ("ارومیه", "ارومیه"), ("بوشهر", "شیراز"), ("گرگان", "گنبد کاووس"), ("ساری", "بابل"),
    ("زنجان", "ابهر"), ("بندرعباس", "بندر لنگه"), ("سنندج", "سنندج"), ("کاشان", "کاشان")
]

MBTI_LIST = ["INFJ", "INTJ", "ENFP", "ENTJ", "INFP", "INTP", "ENFJ", "ENTP", "ISFJ", "ISTJ", "ESFJ", "ESTJ", "ISFP", "ISTP", "ESFP", "ESTP"]

FIELDS_DATA = [
    ("علوم پزشکی", "پزشکی عمومی", "دکتری حرفه‌ای"),
    ("علوم پزشکی", "دندانپزشکی", "دکتری حرفه‌ای"),
    ("علوم پزشکی", "داروسازی", "دکتری حرفه‌ای"),
    ("علوم پزشکی", "پرستاری و مراقبت‌های ویژه", "کارشناسی ارشد"),
    ("فنی و مهندسی", "مهندسی کامپیوتر و هوش مصنوعی", "کارشناسی ارشد"),
    ("فنی و مهندسی", "مهندسی برق و مکاترونیک", "دکتری"),
    ("فنی و مهندسی", "مهندسی صنایع و تحلیل سیستم", "کارشناسی ارشد"),
    ("فنی و مهندسی", "مهندسی عمران و مدیریت ساخت", "کارشناسی ارشد"),
    ("فنی و مهندسی", "مهندسی مکانیک و بیومکانیک", "کارشناسی"),
    ("علوم انسانی", "روانشناسی بالینی و سلامت", "کارشناسی ارشد"),
    ("علوم انسانی", "حقوق بین‌الملل و تجارت", "کارشناسی ارشد"),
    ("علوم انسانی", "مدیریت مالی و سرمایه‌گذاری", "کارشناسی ارشد"),
    ("علوم انسانی", "علوم اقتصادی و داده‌های مالی", "کارشناسی"),
    ("هنر و معماری", "معماری پایدار و طراحی داخلی", "کارشناسی ارشد"),
    ("هنر و معماری", "طراحی گرافیک و چندرسانه‌ای", "کارشناسی"),
    ("هنر و معماری", "طراحی صنعتی و خلاقیت", "کارشناسی")
]

FEMALE_NAMES = [
    "روژان", "ملیکا", "آیناز", "فرنوش", "غزاله", "یاسمن", "مهسا", "پریناز", "نگار", 
    "الهام", "شیدا", "ترانه", "رها", "بهار", "سوگند", "طنین", "سحر", "درسا", "دنیا", "نسترن"
]

MALE_NAMES = [
    "امیرعلی", "بردیا", "سینا", "کسری", "ماهان", "آرتین", "نوید", "شاهین", "بهراد",
    "سپهر", "کیان", "امید", "سامان", "فرهاد", "سروش", "میلاد", "پوریا", "رضا", "هومان", "آیدین"
]

BIO_TEMPLATES = [
    "علاقه‌مند به مطالعه، سفر و موسیقی. به دنبال فردی بااخلاق و مصمم برای همسفری در مسیر زندگی.",
    "ورزشکار، اهل یادگیری مداوم و پادکست‌های علمی. اولویت من در رابطه صداقت، احترام و گفت‌وگوی بالغانه است.",
    "طراح و ایده‌پرداز. به دنبال یک پیوند صمیمی، رشد دونفره و آینده‌ای سرشار از آرامش.",
    "پژوهشگر دانشگاهی. ارزش‌های اخلاقی و تفکر منطقی همراه با درک عاطفی عمیق برام خیلی مهمن.",
    "مشغول به فعالیت حرفه‌ای و توسعه فردی. معتقدم یک رابطه عالی با تفاهم و حمایت دوجانبه ساخته میشه."
]

async def seed_massive_dummy_users():
    await init_db()
    async with AsyncSessionLocal() as session:
        print("--- Starting generation of 40 diverse Iranian dummy users ---")
        
        start_id = 90100
        total_created = 0

        # Generate 20 Females
        for i, name in enumerate(FEMALE_NAMES):
            tg_id = start_id + i
            city_pair = CITIES[i % len(CITIES)]
            field_info = FIELDS_DATA[i % len(FIELDS_DATA)]
            mbti_val = MBTI_LIST[i % len(MBTI_LIST)]
            age_val = random.randint(22, 33)
            birth_year = 2026 - age_val

            res = await session.execute(select(User).where(User.telegram_id == tg_id))
            user = res.scalar_one_or_none()
            if not user:
                user = User(
                    telegram_id=tg_id,
                    username=f"user_{name.lower()}_{tg_id}",
                    first_name=name,
                    visibility_state=VisibilityState.DISCOVERABLE,
                    is_active=True
                )
                session.add(user)
                await session.flush()

            # Profile
            prof_res = await session.execute(select(PersonalProfile).where(PersonalProfile.user_id == user.id))
            prof = prof_res.scalar_one_or_none()
            if not prof:
                prof = PersonalProfile(user_id=user.id)
                session.add(prof)

            prof.gender = "female"
            prof.calculated_age = age_val
            prof.birth_date = date(birth_year, random.randint(1, 12), random.randint(1, 28))
            prof.education_group = field_info[0]
            prof.education_field = field_info[1]
            prof.education_fields_ranked = [{"rank": 1, "field": field_info[1]}]
            prof.degree_level = field_info[2]
            prof.university_type = "روزانه دولتی" if i % 2 == 0 else "دانشگاه آزاد اسلامی"
            prof.university_city = city_pair[0]
            prof.military_status = "ندارد"
            prof.city = city_pair[0]
            prof.origin_city = city_pair[1]
            prof.mbti = mbti_val
            prof.personality_orientation = "extrovert" if "E" in mbti_val else "introvert"
            prof.communication_distance = "warm"
            prof.relationship_intentions = ["ازدواج دائم", "رشد فردی و هم‌افزایی"]
            prof.bio = BIO_TEMPLATES[i % len(BIO_TEMPLATES)]

            # Preferences
            pref_res = await session.execute(select(MatchingPreference).where(MatchingPreference.user_id == user.id))
            pref = pref_res.scalar_one_or_none()
            if not pref:
                pref = MatchingPreference(user_id=user.id)
                session.add(pref)

            pref.preferred_genders = ["male"]
            pref.preferred_min_age = max(22, age_val - 2)
            pref.preferred_max_age = min(42, age_val + 7)
            pref.preferred_degree_levels = ["کارشناسی", "کارشناسی ارشد", "دکتری"]
            pref.preferred_cities = [city_pair[0], "تهران"]
            pref.preferred_intentions = ["ازدواج دائم"]
            
            total_created += 1

        # Generate 20 Males
        for i, name in enumerate(MALE_NAMES):
            tg_id = start_id + 50 + i
            city_pair = CITIES[(i + 5) % len(CITIES)]
            field_info = FIELDS_DATA[(i + 3) % len(FIELDS_DATA)]
            mbti_val = MBTI_LIST[(i + 2) % len(MBTI_LIST)]
            age_val = random.randint(24, 35)
            birth_year = 2026 - age_val
            military_options = ["پایان خدمت", "معافیت تحصیلی", "معافیت دائم", "در حال خدمت"]

            res = await session.execute(select(User).where(User.telegram_id == tg_id))
            user = res.scalar_one_or_none()
            if not user:
                user = User(
                    telegram_id=tg_id,
                    username=f"user_{name.lower()}_{tg_id}",
                    first_name=name,
                    visibility_state=VisibilityState.DISCOVERABLE,
                    is_active=True
                )
                session.add(user)
                await session.flush()

            prof_res = await session.execute(select(PersonalProfile).where(PersonalProfile.user_id == user.id))
            prof = prof_res.scalar_one_or_none()
            if not prof:
                prof = PersonalProfile(user_id=user.id)
                session.add(prof)

            prof.gender = "male"
            prof.calculated_age = age_val
            prof.birth_date = date(birth_year, random.randint(1, 12), random.randint(1, 28))
            prof.education_group = field_info[0]
            prof.education_field = field_info[1]
            prof.education_fields_ranked = [{"rank": 1, "field": field_info[1]}]
            prof.degree_level = field_info[2]
            prof.university_type = "روزانه دولتی" if i % 2 == 1 else "دانشگاه آزاد اسلامی"
            prof.university_city = city_pair[0]
            prof.military_status = military_options[i % len(military_options)]
            prof.city = city_pair[0]
            prof.origin_city = city_pair[1]
            prof.mbti = mbti_val
            prof.personality_orientation = "extrovert" if "E" in mbti_val else "introvert"
            prof.communication_distance = "balanced"
            prof.relationship_intentions = ["ازدواج دائم"]
            prof.bio = BIO_TEMPLATES[(i + 2) % len(BIO_TEMPLATES)]

            pref_res = await session.execute(select(MatchingPreference).where(MatchingPreference.user_id == user.id))
            pref = pref_res.scalar_one_or_none()
            if not pref:
                pref = MatchingPreference(user_id=user.id)
                session.add(pref)

            pref.preferred_genders = ["female"]
            pref.preferred_min_age = max(20, age_val - 6)
            pref.preferred_max_age = min(36, age_val + 2)
            pref.preferred_degree_levels = ["کارشناسی", "کارشناسی ارشد", "دکتری"]
            pref.preferred_cities = [city_pair[0], "تهران"]
            pref.preferred_intentions = ["ازدواج دائم"]

            total_created += 1

        await session.commit()
        print(f"SUCCESS: Successfully added/updated {total_created} diverse dummy profiles across multiple Iranian cities!")

if __name__ == "__main__":
    asyncio.run(seed_massive_dummy_users())
