"""
سرویس تعاملات، لایک، رد (Pass)، گزارش و بررسی اتصال دوطرفه (Mutual Match)
"""
from typing import Tuple, Optional
from datetime import datetime
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession
from abarmatch.database.models import User, UserInteraction, InteractionType

class InteractionService:
    @staticmethod
    async def record_interaction(
        db: AsyncSession,
        from_user_id: int,
        to_user_id: int,
        action: InteractionType
    ) -> Tuple[UserInteraction, bool]:
        """
        ثبت تعامل و بررسی برقراری تطابق دوطرفه (Mutual Match)
        خروجی: (رکورد تعامل، آیا تطابق دوطرفه شد یا خیر)
        """
        # بررسی وجود تعامل قبلی
        stmt = select(UserInteraction).where(
            and_(
                UserInteraction.from_user_id == from_user_id,
                UserInteraction.to_user_id == to_user_id
            )
        )
        res = await db.execute(stmt)
        existing = res.scalar_one_or_none()

        if existing:
            existing.interaction_type = action
            interaction = existing
        else:
            interaction = UserInteraction(
                from_user_id=from_user_id,
                to_user_id=to_user_id,
                interaction_type=action,
                is_mutual=False
            )
            db.add(interaction)

        is_new_mutual = False

        # اگر کاربر فعلی طرف مقابل را لایک کرده است، بررسی کنیم آیا طرف مقابل هم قبلاً لایک کرده بوده؟
        if action == InteractionType.LIKE:
            reverse_stmt = select(UserInteraction).where(
                and_(
                    UserInteraction.from_user_id == to_user_id,
                    UserInteraction.to_user_id == from_user_id,
                    UserInteraction.interaction_type == InteractionType.LIKE
                )
            )
            reverse_res = await db.execute(reverse_stmt)
            reverse_interaction = reverse_res.scalar_one_or_none()

            if reverse_interaction:
                interaction.is_mutual = True
                reverse_interaction.is_mutual = True
                is_new_mutual = True

        await db.commit()
        await db.refresh(interaction)
        return interaction, is_new_mutual

    @staticmethod
    async def report_user(
        db: AsyncSession,
        from_user_id: int,
        reported_user_id: int,
        reason: Optional[str] = None
    ) -> bool:
        """
        ثبت گزارش تخلف و بررسی انسداد خودکار در صورت تعدد گزارش‌ها
        """
        stmt = select(UserInteraction).where(
            and_(
                UserInteraction.from_user_id == from_user_id,
                UserInteraction.to_user_id == reported_user_id,
                UserInteraction.interaction_type == InteractionType.REPORT
            )
        )
        res = await db.execute(stmt)
        if not res.scalar_one_or_none():
            report = UserInteraction(
                from_user_id=from_user_id,
                to_user_id=reported_user_id,
                interaction_type=InteractionType.REPORT
            )
            db.add(report)

            # شمارش کل گزارش‌های این کاربر
            count_stmt = select(UserInteraction).where(
                and_(
                    UserInteraction.to_user_id == reported_user_id,
                    UserInteraction.interaction_type == InteractionType.REPORT
                )
            )
            count_res = await db.execute(count_stmt)
            total_reports = len(count_res.scalars().all()) + 1

            # اگر بیش از ۳ گزارش ثبت شود، جهت بررسی مدیر به حالت مسدود موقت درمی‌آید
            if total_reports >= 3:
                user_stmt = select(User).where(User.id == reported_user_id)
                user_res = await db.execute(user_stmt)
                user = user_res.scalar_one_or_none()
                if user:
                    user.is_blocked = True

            await db.commit()
            return True
        return False
