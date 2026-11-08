"""
راه‌انداز اصلی ربات تلگرام و ثبت روترها
"""
import asyncio
import logging
from aiogram import Bot, Dispatcher
from aiogram.client.session.aiohttp import AiohttpSession
from aiogram.fsm.storage.memory import MemoryStorage
from abarmatch.core.config import settings
from abarmatch.bot.handlers import router
from abarmatch.database.db import init_db

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def start_bot():
    await init_db()
    
    if not settings.BOT_TOKEN or settings.BOT_TOKEN == "MOCK_TOKEN_FOR_TESTING":
        logger.warning(
            "توکن ربات تلگرام تنظیم نشده است (TELEGRAM_BOT_TOKEN). "
            "سیستم پایگاه داده و موتور مچینگ آماده کار هستند و ربات پس از دریافت توکن معتبر از BotFather متصل خواهد شد."
        )
        return

    session = AiohttpSession(proxy=settings.TELEGRAM_PROXY) if settings.TELEGRAM_PROXY else None
    bot = Bot(token=settings.BOT_TOKEN, session=session)
    dp = Dispatcher(storage=MemoryStorage())
    dp.include_router(router)

    logger.info("ربات همسان‌گزینی AbarMatch با موفقیت آغاز به کار کرد.")
    try:
        await dp.start_polling(bot)
    finally:
        await bot.session.close()

if __name__ == "__main__":
    asyncio.run(start_bot())
