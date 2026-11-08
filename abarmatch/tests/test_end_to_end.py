"""
تست یکپارچگی End-to-End برای ارزیابی کشف، انطباق دوجانبه و اتصال دوطرفه
"""
import unittest
import asyncio
from abarmatch.database.db import init_db, AsyncSessionLocal
from abarmatch.services.profile_service import ProfileService
from abarmatch.services.interaction_service import InteractionService
from abarmatch.database.models import InteractionType, VisibilityState, UserInteraction

class TestEndToEndSystem(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        await init_db()
        # پاکسازی تعاملات قبلی برای ایزولاسیون کامل تست‌ها
        async with AsyncSessionLocal() as db:
            from sqlalchemy import delete
            await db.execute(delete(UserInteraction))
            await db.commit()

    async def test_candidate_discovery_and_matching(self):
        async with AsyncSessionLocal() as db:
            # واکشی کاربر علیرضا (مهندس کامپیوتر، ENFP، تهران)
            user_ali = await ProfileService.get_or_create_user(db, telegram_id=1002)
            
            # جست‌وجوی افراد سازگار برای علیرضا
            matches = await ProfileService.discover_matches(db, user_ali, limit=5)
            
            self.assertGreater(len(matches), 0, "باید حداقل یک کاندیدای سازگار برای علیرضا پیدا شود")
            
            top_user, top_score = matches[0]
            # سارا باید در صدر پیشنهادات باشد چون: کامپیوتر + هوش مصنوعی، INTJ (زوج طلایی با ENFP)، تهران، هدف همراهی تحصیلی
            self.assertEqual(top_user.telegram_id, 1001, "سارا باید بالاترین امتیاز انطباق را با علیرضا داشته باشد")
            self.assertGreater(top_score.mutual_score, 80.0, "امتیاز سازگاری دوجانبه سارا و علیرضا باید بالای ۸۰٪ باشد")
            self.assertGreater(top_score.confidence, 70.0, "ضریب اطمینان اطلاعات باید بالای ۷۰٪ باشد")

    async def test_double_opt_in_mutual_match(self):
        async with AsyncSessionLocal() as db:
            user_sara = await ProfileService.get_or_create_user(db, telegram_id=1001)
            user_ali = await ProfileService.get_or_create_user(db, telegram_id=1002)

            # ۱. علیرضا سارا را لایک می‌کند
            inter_1, is_mutual_1 = await InteractionService.record_interaction(
                db, from_user_id=user_ali.id, to_user_id=user_sara.id, action=InteractionType.LIKE
            )
            self.assertFalse(is_mutual_1, "لایک یک‌طرفه هنوز نباید به مچ دوطرفه تبدیل شود")

            # ۲. سارا هم علیرضا را لایک می‌کند
            inter_2, is_mutual_2 = await InteractionService.record_interaction(
                db, from_user_id=user_sara.id, to_user_id=user_ali.id, action=InteractionType.LIKE
            )
            self.assertTrue(is_mutual_2, "وقتی هر دو لایک کردند باید مچ دوطرفه (Double Opt-in) فعال شود")

    async def test_ghost_mode_visibility(self):
        """
        کاربری که به حالت مخفی (HIDDEN) برود نباید در دیسکاوری دیگران نمایش داده شود
        """
        async with AsyncSessionLocal() as db:
            user_farhad = await ProfileService.get_or_create_user(db, telegram_id=1004)
            await ProfileService.set_visibility(db, user_farhad.id, VisibilityState.HIDDEN)

            user_mina = await ProfileService.get_or_create_user(db, telegram_id=1003)
            matches_for_mina = await ProfileService.discover_matches(db, user_mina, limit=10)
            
            matched_user_ids = [u.id for u, _ in matches_for_mina]
            self.assertNotIn(user_farhad.id, matched_user_ids, "کاربر مخفی نباید در دیسکاوری پیشنهاد شود")

            # بازگرداندن به حالت فعال
            await ProfileService.set_visibility(db, user_farhad.id, VisibilityState.DISCOVERABLE)

if __name__ == "__main__":
    unittest.main()
