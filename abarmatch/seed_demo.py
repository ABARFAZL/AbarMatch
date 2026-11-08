"""
اسکریپت ایجاد دیتای نمونه و سناریوهای مچینگ واقعی جهت تست و ارزیابی سیستم
"""
import asyncio
from abarmatch.database.db import init_db, AsyncSessionLocal
from abarmatch.services.profile_service import ProfileService
from abarmatch.database.models import VisibilityState

SAMPLE_USERS = [
    {
        "telegram_id": 1001,
        "username": "sara_ai",
        "first_name": "سارا",
        "profile": {
            "gender": "female",
            "calculated_age": 24,
            "education_group": "engineering",
            "education_field": "مهندسی کامپیوتر و هوش مصنوعی",
            "mbti": "INTJ",
            "personality_orientation": "introvert",
            "city": "تهران",
            "communication_distance": "in_person",
            "relationship_intentions": [
                {"intent": "study_companion", "priority": 1},
                {"intent": "friendship", "priority": 2}
            ],
            "bio": "دانشجوی ارشد هوش مصنوعی شریف. به مطالعه، کدنویسی، و گفت‌وگوهای عمیق فلسفی علاقه‌مندم."
        },
        "preference": {
            "preferred_min_age": 22,
            "preferred_max_age": 30,
            "preferred_genders": ["male", "female"],
            "preferred_education_groups": ["engineering", "humanities"],
            "preferred_education_fields": ["مهندسی کامپیوتر و هوش مصنوعی"],
            "preferred_mbti_types": ["ENFP", "ENTP", "INTJ"],
            "preferred_orientations": ["introvert", "ambivert"],
            "preferred_cities": ["تهران"],
            "preferred_intentions": [
                {"intent": "study_companion", "priority": 1},
                {"intent": "friendship", "priority": 2}
            ],
            "criteria_weights": {
                "education": 0.30,
                "relationship_intent": 0.25,
                "mbti": 0.20,
                "age": 0.15,
                "location": 0.10
            }
        }
    },
    {
        "telegram_id": 1002,
        "username": "ali_reza",
        "first_name": "علیرضا",
        "profile": {
            "gender": "male",
            "calculated_age": 26,
            "education_group": "engineering",
            "education_field": "مهندسی کامپیوتر و هوش مصنوعی",
            "mbti": "ENFP",
            "personality_orientation": "ambivert",
            "city": "تهران",
            "communication_distance": "flexible",
            "relationship_intentions": [
                {"intent": "study_companion", "priority": 1},
                {"intent": "romantic", "priority": 2}
            ],
            "bio": "علاقه‌مند به معماری نرم‌افزار، طبیعت‌گردی و کتاب‌خوانی."
        },
        "preference": {
            "preferred_min_age": 22,
            "preferred_max_age": 28,
            "preferred_genders": ["female"],
            "preferred_education_groups": ["engineering"],
            "preferred_mbti_types": ["INTJ", "INFJ"],
            "preferred_cities": ["تهران"],
            "preferred_intentions": [
                {"intent": "study_companion", "priority": 1}
            ]
        }
    },
    {
        "telegram_id": 1003,
        "username": "mina_med",
        "first_name": "مینا",
        "profile": {
            "gender": "female",
            "calculated_age": 27,
            "education_group": "experimental",
            "education_field": "پزشکی عمومی",
            "mbti": "INFJ",
            "personality_orientation": "introvert",
            "city": "اصفهان",
            "communication_distance": "flexible",
            "relationship_intentions": [
                {"intent": "deep_talk", "priority": 1},
                {"intent": "romantic", "priority": 2}
            ],
            "bio": "پزشک، عاشق ادبیات، موسیقی سنتی و آرامش."
        },
        "preference": {
            "preferred_min_age": 25,
            "preferred_max_age": 34,
            "preferred_genders": ["male"],
            "preferred_education_groups": ["experimental", "humanities", "engineering"],
            "preferred_mbti_types": ["ENFP", "ENTP"],
            "preferred_cities": ["اصفهان", "تهران"]
        }
    },
    {
        "telegram_id": 1004,
        "username": "farhad_art",
        "first_name": "فرهاد",
        "profile": {
            "gender": "male",
            "calculated_age": 29,
            "education_group": "humanities",
            "education_field": "سینما، تئاتر و هنرهای تجسمی",
            "mbti": "ENTP",
            "personality_orientation": "extrovert",
            "city": "تهران",
            "communication_distance": "in_person",
            "relationship_intentions": [
                {"intent": "deep_talk", "priority": 1},
                {"intent": "hobby_partner", "priority": 2}
            ],
            "bio": "فیلم‌ساز مستقل، اهل کافه‌گردی، گپ‌های فلسفی و تماشای فیلم."
        },
        "preference": {
            "preferred_min_age": 23,
            "preferred_max_age": 31,
            "preferred_genders": ["female"],
            "preferred_mbti_types": ["INFJ", "INTJ"],
            "preferred_cities": ["تهران"]
        }
    }
]

async def seed_data():
    await init_db()
    async with AsyncSessionLocal() as db:
        for item in SAMPLE_USERS:
            user = await ProfileService.get_or_create_user(
                db,
                telegram_id=item["telegram_id"],
                username=item["username"],
                first_name=item["first_name"]
            )
            await ProfileService.update_profile(db, user.id, **item["profile"])
            await ProfileService.update_preferences(db, user.id, **item["preference"])
        print("Sample users seeded successfully.")

if __name__ == "__main__":
    asyncio.run(seed_data())
