"""
AbarMatch All-in-One Cloud Runner
همزمان‌ساز وب‌سرور داشبورد و ربات تلگرام در یک فرآیند واحد برای استقرار رایگان ابری
"""
import asyncio
import os
import logging
import uvicorn
from abarmatch.api import app
from abarmatch.bot.bot_app import start_bot

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("AbarMatchRunner")

async def run_web():
    port = int(os.getenv("PORT", 8089))
    host = "0.0.0.0"
    logger.info(f"Starting Web API & Admin Dashboard on {host}:{port}")
    config = uvicorn.Config(app=app, host=host, port=port, log_level="info")
    server = uvicorn.Server(config)
    await server.serve()

async def main():
    logger.info("Initializing AbarMatch Unified Service (Web + Telegram Bot)...")
    await asyncio.gather(
        run_web(),
        start_bot()
    )

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except (KeyboardInterrupt, SystemExit):
        logger.info("AbarMatch unified services stopped.")
