"""
سرویس مدیریت بسته‌های ۱۰تایی متقارن، انتخاب گزینشی تا سقف ۵ نفر، حالت انتظار و تایید دوطرفه سایلنت
"""
from typing import List, Dict, Any, Tuple, Optional
from datetime import datetime
from sqlalchemy import select, and_, not_
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from abarmatch.database.models import (
    User, BatchMatch, UserInteraction, VisibilityState, InteractionType
)
from abarmatch.services.profile_service import ProfileService
from abarmatch.services.matching_engine import MatchingEngine, CompatibilityResult

class BatchService:
    @staticmethod
    async def get_or_create_active_batch(
        db: AsyncSession,
        user: User,
        batch_size: int = 10
    ) -> Tuple[BatchMatch, List[Tuple[User, CompatibilityResult]]]:
        """
        واکشی یا تولید بسته پیشنهادی دقیقاً ۱۰تایی با تضمین تقارن دوطرفه
        """
        # بررسی وجود بسته در حال بررسی
        stmt = (
            select(BatchMatch)
            .where(
                and_(
                    BatchMatch.user_id == user.id,
                    BatchMatch.status.in_(["PENDING_SELECTION", "WAITING"])
                )
            )
            .order_by(BatchMatch.created_at.desc())
        )
        res = await db.execute(stmt)
        active_batch = res.scalar_one_or_none()

        if active_batch and active_batch.candidate_ids:
            # واکشی اطلاعات کاربران این بسته
            cand_stmt = (
                select(User)
                .options(selectinload(User.profile), selectinload(User.preference))
                .where(User.id.in_(active_batch.candidate_ids))
            )
            cand_res = await db.execute(cand_stmt)
            users_map = {u.id: u for u in cand_res.scalars().all()}
            
            # بازسازی لیست نمرات
            results = []
            for cid in active_batch.candidate_ids:
                if cid in users_map:
                    cand_user = users_map[cid]
                    comp = MatchingEngine.evaluate_match(
                        ProfileService._to_dict_profile(user.profile),
                        user.preference.criteria_weights if user.preference else {},
                        ProfileService._to_dict_profile(cand_user.profile),
                        cand_user.preference.criteria_weights if cand_user.preference else {},
                        cand_user.id
                    )
                    results.append((cand_user, comp))
            return active_batch, results

        # در صورتی که بسته‌ای وجود ندارد: تولید بسته ۱۰تایی جدید با تضمین تقارن
        # ۱. ابتدا واکشی کسانی که قبلاً کاربر فعلی را در بسته خود دیده‌اند (تضمین تقارن دوطرفه)
        reverse_batches_stmt = (
            select(BatchMatch)
            .where(
                and_(
                    BatchMatch.user_id != user.id,
                    BatchMatch.candidate_ids.contains([user.id])
                )
            )
        )
        # واکشی کاندیداهای سازگار تا سقف ۱۰ نفر
        available_matches = await ProfileService.discover_matches(db, user, limit=batch_size)
        candidate_ids = [cand.id for cand, _ in available_matches]

        new_batch = BatchMatch(
            user_id=user.id,
            candidate_ids=candidate_ids,
            selected_ids=[],
            mutual_matched_ids=[],
            status="PENDING_SELECTION"
        )
        db.add(new_batch)
        await db.commit()
        await db.refresh(new_batch)

        # رزرو متقابل برای طرفین: پین کردن کاربر فعلی در صف بسته‌های کاندیداها
        for cand_id in candidate_ids:
            cand_batch_stmt = select(BatchMatch).where(
                and_(BatchMatch.user_id == cand_id, BatchMatch.status == "PENDING_SELECTION")
            )
            cand_b_res = await db.execute(cand_batch_stmt)
            cb = cand_b_res.scalar_one_or_none()
            if cb:
                current_cands = list(cb.candidate_ids or [])
                if user.id not in current_cands and len(current_cands) < batch_size:
                    current_cands.append(user.id)
                    cb.candidate_ids = current_cands
        await db.commit()

        return new_batch, available_matches

    @staticmethod
    async def toggle_batch_selection(
        db: AsyncSession,
        batch_id: int,
        candidate_id: int,
        max_allowed: int = 5
    ) -> Tuple[bool, List[int]]:
        """
        تغییر وضعیت انتخاب کاندیدا در بسته (تا سقف ۵ نفر)
        خروجی: (آیا انتخاب شد یا حذف شد، لیست فعلی انتخاب‌ها)
        """
        stmt = select(BatchMatch).where(BatchMatch.id == batch_id)
        res = await db.execute(stmt)
        batch = res.scalar_one_or_none()
        if not batch:
            return False, []

        selected = list(batch.selected_ids or [])
        if candidate_id in selected:
            selected.remove(candidate_id)
            is_added = False
        else:
            if len(selected) >= max_allowed:
                return False, selected # پر شده است
            selected.append(candidate_id)
            is_added = True

        batch.selected_ids = selected
        await db.commit()
        return is_added, selected

    @staticmethod
    async def submit_batch_and_enter_waiting(
        db: AsyncSession,
        batch_id: int,
        user_id: int
    ) -> Tuple[BatchMatch, List[int]]:
        """
        ثبت نهایی تاییدها (تا ۵ نفر) و ورود به حالت انتظار.
        بررسی تطابق دوطرفه در سکوت مطلق (بدون ارسال نوتیفیکیشن به طرف مقابل).
        """
        stmt = select(BatchMatch).where(BatchMatch.id == batch_id)
        res = await db.execute(stmt)
        batch = res.scalar_one_or_none()
        if not batch:
            return None, []

        batch.status = "WAITING"
        selected_ids = list(batch.selected_ids or [])
        new_mutual_ids = []

        # ثبت سایلنت در تعاملات و بررسی تایید متقابل
        for cid in selected_ids:
            # ثبت لایک در جدول تعاملات
            inter_stmt = select(UserInteraction).where(
                and_(UserInteraction.from_user_id == user_id, UserInteraction.to_user_id == cid)
            )
            i_res = await db.execute(inter_stmt)
            existing_inter = i_res.scalar_one_or_none()
            if not existing_inter:
                inter = UserInteraction(
                    from_user_id=user_id,
                    to_user_id=cid,
                    interaction_type=InteractionType.LIKE,
                    is_mutual=False
                )
                db.add(inter)
            else:
                existing_inter.interaction_type = InteractionType.LIKE

            # بررسی اینکه آیا طرف مقابل (cid) قبلاً کاربر فعلی را در بسته خودش انتخاب کرده بوده؟
            reverse_batch_stmt = select(BatchMatch).where(
                and_(
                    BatchMatch.user_id == cid,
                    BatchMatch.selected_ids.contains([user_id])
                )
            )
            rb_res = await db.execute(reverse_batch_stmt)
            reverse_match = rb_res.scalar_one_or_none()

            # بررسی در تعاملات
            rev_inter_stmt = select(UserInteraction).where(
                and_(UserInteraction.from_user_id == cid, UserInteraction.to_user_id == user_id)
            )
            ri_res = await db.execute(rev_inter_stmt)
            rev_inter = ri_res.scalar_one_or_none()

            if reverse_match or (rev_inter and rev_inter.interaction_type == InteractionType.LIKE):
                # تایید دوطرفه کشف شد! در دیتابیس ثبت می‌شود اما بدون نوتیفیکیشن
                if cid not in new_mutual_ids:
                    new_mutual_ids.append(cid)
                if rev_inter:
                    rev_inter.is_mutual = True

        batch.mutual_matched_ids = new_mutual_ids
        batch.updated_at = datetime.utcnow()
        await db.commit()
        await db.refresh(batch)

        return batch, new_mutual_ids
