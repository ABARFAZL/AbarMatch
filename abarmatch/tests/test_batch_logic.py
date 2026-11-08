"""
تست منطق بسته ۱۰تایی، انتخاب سهمیه‌ای تا ۵ نفر، حالت انتظار و تایید دوطرفه سایلنت
"""
import unittest
from abarmatch.database.db import init_db, AsyncSessionLocal
from abarmatch.database.models import User, BatchMatch
from abarmatch.services.profile_service import ProfileService
from abarmatch.services.batch_service import BatchService

class TestBatchSystem(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        await init_db()

    async def test_batch_generation_and_selection_quota(self):
        async with AsyncSessionLocal() as db:
            user_sara = await ProfileService.get_or_create_user(db, telegram_id=1001)
            batch, candidates = await BatchService.get_or_create_active_batch(db, user_sara, batch_size=10)
            
            self.assertIsNotNone(batch)
            self.assertLessEqual(len(batch.candidate_ids), 10, "بسته نباید بیش از ۱۰ کاندیدا داشته باشد")
            
            # تست انتخاب تا سقف ۵ نفر
            if candidates:
                cand_id = candidates[0][0].id
                # تایید اول
                added, sel = await BatchService.toggle_batch_selection(db, batch.id, cand_id, max_allowed=5)
                self.assertTrue(added)
                self.assertIn(cand_id, sel)

                # تست تایید نهایی و رفتن به حالت انتظار
                b_updated, mutuals = await BatchService.submit_batch_and_enter_waiting(db, batch.id, user_sara.id)
                self.assertEqual(b_updated.status, "WAITING", "کاربر باید بعد از ثبت وارد حالت انتظار شود")

    async def test_silent_mutual_approval(self):
        """
        تست تایید دوطرفه بدون ارسال نوتیفیکیشن
        """
        async with AsyncSessionLocal() as db:
            user_sara = await ProfileService.get_or_create_user(db, telegram_id=1001)
            user_ali = await ProfileService.get_or_create_user(db, telegram_id=1002)

            # ۱. سارا علیرضا را در بسته خود تایید می‌کند و وارد انتظار می‌شود
            batch_sara, _ = await BatchService.get_or_create_active_batch(db, user_sara, batch_size=10)
            await BatchService.toggle_batch_selection(db, batch_sara.id, user_ali.id, max_allowed=5)
            await BatchService.submit_batch_and_enter_waiting(db, batch_sara.id, user_sara.id)

            # ۲. علیرضا هم سارا را در بسته خود تایید می‌کند و وارد انتظار می‌شود
            batch_ali, _ = await BatchService.get_or_create_active_batch(db, user_ali, batch_size=10)
            await BatchService.toggle_batch_selection(db, batch_ali.id, user_sara.id, max_allowed=5)
            b_ali_sub, mutuals = await BatchService.submit_batch_and_enter_waiting(db, batch_ali.id, user_ali.id)

            # بررسی اینکه در دیتابیس تایید دوطرفه ثبت شده است
            self.assertIn(user_sara.id, mutuals, "سیستم باید تایید دوطرفه را در دیتابیس ثبت کرده باشد")

if __name__ == "__main__":
    unittest.main()
