import sys
import os
import asyncio
import time

# Add Telegram_API path
sys.path.append(r"C:\Users\ABAROQ-FDK\Desktop\flutter projects\Telegram_API")
from telegram_api import get_client

AVATAR_PATH = os.path.abspath("abarmatch_avatar.png")
BOT_USERNAME = "@matchbarmakingbot"

async def set_avatar():
    client = get_client()
    await client.connect()
    
    if not await client.is_user_authorized():
        print("ERROR: User session is not authorized!")
        await client.disconnect()
        return False

    print("Connected to Telegram Client successfully!")
    
    try:
        botfather = await client.get_entity("@BotFather")
        print(f"Got BotFather entity: {botfather.id}")

        # Step 1: Send /setuserpic
        print("Sending /setuserpic to BotFather...")
        await client.send_message(botfather, "/setuserpic")
        await asyncio.sleep(2.5)

        # Read BotFather's reply
        async for msg in client.iter_messages(botfather, limit=1):
            print(f"BotFather replied: {msg.text}")
            break

        # Step 2: Send the bot username
        print(f"Sending bot username {BOT_USERNAME}...")
        await client.send_message(botfather, BOT_USERNAME)
        await asyncio.sleep(2.5)

        # Read BotFather's reply
        async for msg in client.iter_messages(botfather, limit=1):
            print(f"BotFather replied: {msg.text}")
            break

        # Step 3: Send the photo
        print(f"Uploading avatar image {AVATAR_PATH}...")
        # In Telethon, sending a file without force_document sends it as a photo
        await client.send_file(botfather, AVATAR_PATH, force_document=False)
        await asyncio.sleep(3.5)

        # Read BotFather's final confirmation
        success = False
        async for msg in client.iter_messages(botfather, limit=1):
            print(f"BotFather Final Response: {msg.text}")
            if "Success" in msg.text or "updated" in msg.text or "موفق" in msg.text:
                success = True
                print(">>> AVATAR SET SUCCESSFULLY! <<<")
            else:
                print("Check BotFather message for details.")
            break

        return success

    except Exception as e:
        print(f"Exception during set_avatar: {e}")
        import traceback
        traceback.print_exc()
        return False
    finally:
        await client.disconnect()

if __name__ == "__main__":
    result = asyncio.run(set_avatar())
    print(f"Finished with result: {result}")
