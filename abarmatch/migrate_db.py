import asyncio
import aiosqlite

async def migrate():
    async with aiosqlite.connect("abarmatch.db") as db:
        cols_prof = [
            "degree_level TEXT",
            "university_type TEXT",
            "university_city TEXT",
            "military_status TEXT",
            "origin_city TEXT",
            "education_fields_ranked JSON"
        ]
        for col in cols_prof:
            name = col.split()[0]
            try:
                await db.execute(f"ALTER TABLE personal_profiles ADD COLUMN {col}")
                print(f"Added {name} to personal_profiles")
            except Exception as e:
                print(f"Column {name}: {e}")

        cols_pref = [
            "preferred_degree_levels JSON",
            "preferred_university_types JSON",
            "preferred_university_cities JSON",
            "preferred_military_statuses JSON",
            "preferred_origin_cities JSON",
            "preferred_education_fields_ranked JSON"
        ]
        for col in cols_pref:
            name = col.split()[0]
            try:
                await db.execute(f"ALTER TABLE matching_preferences ADD COLUMN {col}")
                print(f"Added {name} to matching_preferences")
            except Exception as e:
                print(f"Column {name}: {e}")

        await db.commit()

if __name__ == "__main__":
    asyncio.run(migrate())
