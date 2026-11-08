"""
نقطه ورود اصلی اجرای پلتفرم AbarMatch
"""
import sys
import asyncio
import uvicorn
from abarmatch.database.db import init_db
from abarmatch.bot.bot_app import start_bot
from abarmatch.api import app

def run_api():
    print("Starting AbarMatch FastAPI server on http://127.0.0.1:8000...")
    uvicorn.run("abarmatch.api:app", host="127.0.0.1", port=8000, reload=False)

def run_bot():
    print("Starting AbarMatch Telegram Bot...")
    asyncio.run(start_bot())

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "bot":
        run_bot()
    elif len(sys.argv) > 1 and sys.argv[1] == "api":
        run_api()
    else:
        print("Usage: python -m abarmatch.main [api|bot]")
