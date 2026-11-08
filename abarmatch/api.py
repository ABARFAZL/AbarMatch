"""
API مستقل و مدرن FastAPI برای دسترسی وب، اپلیکیشن موبایل و ادغام‌های آینده
"""
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from sqlalchemy.orm import selectinload
from fastapi.staticfiles import StaticFiles
from abarmatch.database.db import get_db, init_db
from abarmatch.database.models import User, PersonalProfile, MatchingPreference, UserInteraction, BatchMatch, VisibilityState, InteractionType
from abarmatch.services.profile_service import ProfileService
from abarmatch.services.interaction_service import InteractionService
from abarmatch.services.taxonomy import (
    MBTI_TYPES, PERSONALITY_ORIENTATIONS, EDUCATION_TAXONOMY, RELATIONSHIP_INTENTIONS
)

app = FastAPI(
    title="AbarMatch AI Matching Engine API",
    description="سرویس مستقل تطبیق سازگاری، مدیریت پروفایل و کشف اجتماعی",
    version="1.0.0"
)

import os
miniapp_dir = os.path.join(os.path.dirname(__file__), "miniapp")
if os.path.exists(miniapp_dir):
    app.mount("/app", StaticFiles(directory=miniapp_dir, html=True), name="miniapp")

@app.on_event("startup")
async def startup_event():
    await init_db()

@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy", "service": "AbarMatch Core", "version": "1.0.0"}

@app.get("/api/v1/taxonomy", tags=["Taxonomy"])
async def get_taxonomies():
    """
    دریافت درخت‌های داده‌ای و مقادیر مجاز برای فرم‌های کلاینت
    """
    return {
        "mbti_types": MBTI_TYPES,
        "personality_orientations": PERSONALITY_ORIENTATIONS,
        "education_taxonomy": EDUCATION_TAXONOMY,
        "relationship_intentions": RELATIONSHIP_INTENTIONS
    }

class TelegramAuthRequest(BaseModel):
    telegram_id: int
    username: Optional[str] = None
    first_name: Optional[str] = None

@app.post("/api/v1/auth/telegram", tags=["Auth"])
async def auth_telegram_user(req: TelegramAuthRequest, db: AsyncSession = Depends(get_db)):
    user = await ProfileService.get_or_create_user(
        db, telegram_id=req.telegram_id, username=req.username, first_name=req.first_name
    )
    profile_pct, pref_pct = ProfileService.calculate_completion_rates(user.profile, user.preference)
    return {
        "user_id": user.id,
        "telegram_id": user.telegram_id,
        "first_name": user.first_name,
        "visibility_state": user.visibility_state,
        "profile_completion": profile_pct,
        "preference_completion": pref_pct
    }

class ProfileUpdateRequest(BaseModel):
    birth_date: Optional[str] = None
    calculated_age: Optional[int] = None
    gender: Optional[str] = None
    education_group: Optional[str] = None
    education_field: Optional[str] = None
    mbti: Optional[str] = None
    personality_orientation: Optional[str] = None
    city: Optional[str] = None
    communication_distance: Optional[str] = None
    relationship_intentions: Optional[List[Dict[str, Any]]] = None
    bio: Optional[str] = None

@app.put("/api/v1/users/{user_id}/profile", tags=["Profile - Category A"])
async def update_user_profile(user_id: int, req: ProfileUpdateRequest, db: AsyncSession = Depends(get_db)):
    profile = await ProfileService.update_profile(
        db, user_id=user_id, **req.dict(exclude_unset=True)
    )
    return {"status": "success", "profile_id": profile.id}

class PreferenceUpdateRequest(BaseModel):
    preferred_min_age: Optional[int] = None
    preferred_max_age: Optional[int] = None
    preferred_genders: Optional[List[str]] = None
    preferred_education_groups: Optional[List[str]] = None
    preferred_education_fields: Optional[List[str]] = None
    preferred_mbti_types: Optional[List[str]] = None
    preferred_orientations: Optional[List[str]] = None
    preferred_cities: Optional[List[str]] = None
    preferred_intentions: Optional[List[Dict[str, Any]]] = None
    criteria_weights: Optional[Dict[str, float]] = None

@app.put("/api/v1/users/{user_id}/preferences", tags=["Preferences - Category B"])
async def update_user_preferences(user_id: int, req: PreferenceUpdateRequest, db: AsyncSession = Depends(get_db)):
    pref = await ProfileService.update_preferences(
        db, user_id=user_id, **req.dict(exclude_unset=True)
    )
    return {"status": "success", "preference_id": pref.id}

@app.get("/api/v1/users/{user_id}/discover", tags=["Matching"])
async def discover_candidates(user_id: int, limit: int = 10, db: AsyncSession = Depends(get_db)):
    stmt = select(User).where(User.id == user_id)
    res = await db.execute(stmt)
    user = res.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="کاربر یافت نشد")

    scored_cands = await ProfileService.discover_matches(db, user, limit=limit)
    response = []
    for cand, comp in scored_cands:
        response.append({
            "candidate": {
                "id": cand.id,
                "first_name": cand.first_name,
                "age": cand.profile.calculated_age if cand.profile else None,
                "city": cand.profile.city if cand.profile else None,
                "education_field": cand.profile.education_field if cand.profile else None,
                "mbti": cand.profile.mbti if cand.profile else None,
                "orientation": cand.profile.personality_orientation if cand.profile else None,
                "bio": cand.profile.bio if cand.profile else None
            },
            "compatibility": comp.to_dict()
        })
    return {"total": len(response), "matches": response}

class InteractionRequest(BaseModel):
    from_user_id: int
    to_user_id: int
    action: InteractionType

@app.post("/api/v1/interactions", tags=["Interactions"])
async def submit_interaction(req: InteractionRequest, db: AsyncSession = Depends(get_db)):
    interaction, is_mutual = await InteractionService.record_interaction(
        db, from_user_id=req.from_user_id, to_user_id=req.to_user_id, action=req.action
    )
    return {
        "status": "success",
        "action": req.action,
        "is_mutual_match": is_mutual
    }

@app.get("/admin-dashboard", response_class=HTMLResponse, tags=["Admin Dashboard"])
async def admin_dashboard(db: AsyncSession = Depends(get_db)):
    # 1. Fetch Users with relations
    users_stmt = select(User).options(selectinload(User.profile), selectinload(User.preference)).order_by(desc(User.id))
    users_res = await db.execute(users_stmt)
    users = users_res.scalars().all()

    # 2. Fetch Interactions
    interactions_stmt = select(UserInteraction).order_by(desc(UserInteraction.created_at)).limit(50)
    interactions_res = await db.execute(interactions_stmt)
    interactions = interactions_res.scalars().all()

    # 3. Fetch Batches
    batches_stmt = select(BatchMatch).order_by(desc(BatchMatch.created_at)).limit(30)
    batches_res = await db.execute(batches_stmt)
    batches = batches_res.scalars().all()

    # Build User mapping for names
    user_map = {u.id: (u.first_name or u.username or f"کاربر {u.id}") for u in users}

    # Render HTML rows
    user_rows = ""
    for u in users:
        p = u.profile
        pref = u.preference
        gender_icon = "👩" if p and p.gender == "female" else ("👨" if p and p.gender == "male" else "👤")
        age_str = f"{p.calculated_age} سال" if p and p.calculated_age else "ثبت‌نشده"
        edu_str = f"{p.degree_level or ''} {p.education_field or 'نامشخص'}" if p else "ثبت‌نشده"
        city_str = f"{p.city or 'نامشخص'} (اصالت: {p.origin_city or '-'})" if p else "-"
        mbti_badge = f'<span class="badge mbti">{p.mbti}</span>' if p and p.mbti else '<span class="badge gray">-</span>'
        vis_badge = '<span class="badge green">🟢 فعال</span>' if u.visibility_state.value == "discoverable" else '<span class="badge gray">حالت روح</span>'
        
        pref_gender = ", ".join(pref.preferred_genders) if pref and pref.preferred_genders else "همه"
        pref_age = f"{pref.preferred_min_age} تا {pref.preferred_max_age} سال" if pref else "-"
        pref_cities = ", ".join(pref.preferred_cities) if pref and pref.preferred_cities else "همه شهرها"

        user_rows += f"""
        <tr>
            <td><b>#{u.id}</b></td>
            <td>{gender_icon} <b>{u.first_name or u.username or 'بی‌نام'}</b></td>
            <td><code>{u.telegram_id}</code></td>
            <td>{vis_badge}</td>
            <td>{age_str}</td>
            <td>{edu_str}</td>
            <td>{city_str}</td>
            <td>{mbti_badge}</td>
            <td><small>جنسیت: {pref_gender} | سن: {pref_age} | شهر: {pref_cities}</small></td>
        </tr>
        """

    interaction_rows = ""
    for it in interactions:
        from_name = user_map.get(it.from_user_id, f"کاربر #{it.from_user_id}")
        to_name = user_map.get(it.to_user_id, f"کاربر #{it.to_user_id}")
        action_badge = '<span class="badge green">❤️ تایید / علاقه</span>' if it.interaction_type.value == "like" else '<span class="badge red">رد کردن</span>'
        mutual_badge = '<span class="badge purple">✨ مچ متقابل دوطرفه</span>' if it.is_mutual else '<span class="badge gray">یک‌طرفه (در انتظار)</span>'
        date_str = it.created_at.strftime("%Y-%m-%d %H:%M")

        interaction_rows += f"""
        <tr>
            <td>#{it.id}</td>
            <td><b>{from_name}</b></td>
            <td>{action_badge}</td>
            <td><b>{to_name}</b></td>
            <td>{mutual_badge}</td>
            <td><small>{date_str}</small></td>
        </tr>
        """

    total_users = len(users)
    total_females = sum(1 for u in users if u.profile and u.profile.gender == "female")
    total_males = sum(1 for u in users if u.profile and u.profile.gender == "male")
    total_interactions = len(interactions)
    total_mutual = sum(1 for it in interactions if it.is_mutual)

    html_content = f"""<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AbarMatch Admin Hub | داشبورد مدیریت و رصد هوشمند داده‌ها</title>
    <link href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css" rel="stylesheet" type="text/css" />
    <style>
        :root {{
            --bg: #090b16;
            --card-bg: rgba(22, 27, 46, 0.7);
            --border: rgba(255, 255, 255, 0.1);
            --primary: #6366f1;
            --accent: #ec4899;
            --cyan: #06b6d4;
            --text: #f8fafc;
            --text-muted: #94a3b8;
            --success: #10b981;
        }}
        * {{ box-sizing: border-box; margin: 0; padding: 0; font-family: Vazirmatn, sans-serif; }}
        body {{
            background: radial-gradient(circle at top, #151932 0%, var(--bg) 100%);
            color: var(--text);
            min-height: 100vh;
            padding: 30px 20px;
        }}
        .container {{ max-width: 1300px; margin: 0 auto; }}
        header {{
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 25px;
            border-bottom: 1px solid var(--border);
            margin-bottom: 30px;
        }}
        .brand {{ display: flex; align-items: center; gap: 15px; }}
        .brand h1 {{ font-size: 24px; font-weight: 800; background: linear-gradient(135deg, #fff, #a5b4fc); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }}
        .brand p {{ font-size: 13px; color: var(--text-muted); }}
        .stats-grid {{
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 20px;
            margin-bottom: 35px;
        }}
        .stat-card {{
            background: var(--card-bg);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 20px;
            backdrop-filter: blur(10px);
            position: relative;
            overflow: hidden;
        }}
        .stat-card::before {{
            content: '';
            position: absolute;
            top: 0; right: 0; left: 0; height: 3px;
            background: linear-gradient(90deg, var(--primary), var(--accent));
        }}
        .stat-title {{ font-size: 13px; color: var(--text-muted); margin-bottom: 8px; }}
        .stat-value {{ font-size: 28px; font-weight: 800; color: #fff; }}
        .stat-sub {{ font-size: 12px; color: var(--cyan); margin-top: 5px; }}
        
        .section-title {{
            font-size: 18px;
            font-weight: 700;
            margin-bottom: 16px;
            display: flex;
            align-items: center;
            gap: 10px;
        }}
        .table-card {{
            background: var(--card-bg);
            border: 1px solid var(--border);
            border-radius: 16px;
            overflow-x: auto;
            backdrop-filter: blur(12px);
            margin-bottom: 40px;
        }}
        table {{ width: 100%; border-collapse: collapse; text-align: right; font-size: 13px; }}
        th {{
            background: rgba(255, 255, 255, 0.04);
            padding: 14px 16px;
            color: var(--text-muted);
            font-weight: 600;
            border-bottom: 1px solid var(--border);
        }}
        td {{ padding: 14px 16px; border-bottom: 1px solid rgba(255, 255, 255, 0.05); vertical-align: middle; }}
        tr:hover {{ background: rgba(255, 255, 255, 0.02); }}
        .badge {{
            display: inline-block;
            padding: 3px 10px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 600;
        }}
        .badge.green {{ background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }}
        .badge.purple {{ background: rgba(168, 85, 247, 0.15); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.3); }}
        .badge.red {{ background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }}
        .badge.mbti {{ background: rgba(99, 102, 241, 0.15); color: #818cf8; border: 1px solid rgba(99, 102, 241, 0.3); }}
        .badge.gray {{ background: rgba(148, 163, 184, 0.15); color: #94a3b8; }}
        code {{ background: rgba(0,0,0,0.3); padding: 2px 6px; border-radius: 6px; font-size: 12px; color: #a5b4fc; }}
        .refresh-btn {{
            background: linear-gradient(135deg, var(--primary), var(--accent));
            color: #fff;
            border: none;
            padding: 10px 20px;
            border-radius: 12px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            font-size: 13px;
        }}
    </style>
</head>
<body>
    <div class="container">
        <header>
            <div class="brand">
                <div>
                    <h1>AbarMatch Admin Hub</h1>
                    <p>پایگاه متمرکز رصد داده‌ها، شناسنامه کاربران، تاریخچه مچ‌ها و تعاملات هوشمند</p>
                </div>
            </div>
            <a href="/admin-dashboard" class="refresh-btn">🔄 به‌روزرسانی زنده داده‌ها</a>
        </header>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-title">👥 کل کاربران ثبت‌شده</div>
                <div class="stat-value">{total_users} نفر</div>
                <div class="stat-sub">آماده همسان‌گزینی شناختی</div>
            </div>
            <div class="stat-card">
                <div class="stat-title">👩👩‍🦰 تفکیک جنسیتی</div>
                <div class="stat-value">{total_females} خانم / {total_males} آقا</div>
                <div class="stat-sub">توازن جامعه آماری</div>
            </div>
            <div class="stat-card">
                <div class="stat-title">💬 تعاملات و تصمیمات ثبت‌شده</div>
                <div class="stat-value">{total_interactions} اقدام</div>
                <div class="stat-sub">تایید یا رد در بسته‌ها</div>
            </div>
            <div class="stat-card">
                <div class="stat-title">✨ تاییدهای دوطرفه (مچ قطعی)</div>
                <div class="stat-value">{total_mutual} پیوند متقابل</div>
                <div class="stat-sub">اتصال شناختی مشترک</div>
            </div>
        </div>

        <div class="section-title">
            <span>📋 پایگاه شناسنامه کاربران (Category A & B)</span>
        </div>
        <div class="table-card">
            <table>
                <thead>
                    <tr>
                        <th>شناسه</th>
                        <th>نام کاربر</th>
                        <th>آیدی تلگرام</th>
                        <th>وضعیت دیده‌شدن</th>
                        <th>سن</th>
                        <th>مقطع و رشته تحصیلی</th>
                        <th>شهر و اصالت</th>
                        <th>تیپ MBTI</th>
                        <th>خلاصه ترجیحات پارتنر دلخواه</th>
                    </tr>
                </thead>
                <tbody>
                    {user_rows}
                </tbody>
            </table>
        </div>

        <div class="section-title">
            <span>📜 تاریخچه تعاملات و لاگ رفتاری کاربران (Interaction Logs)</span>
        </div>
        <div class="table-card">
            <table>
                <thead>
                    <tr>
                        <th>شماره لاگ</th>
                        <th>کاربر مبدا (تصمیم‌گیرنده)</th>
                        <th>نوع تصمیم</th>
                        <th>کاربر مقصد (پیشنهادشده)</th>
                        <th>وضعیت اتصال متقابل</th>
                        <th>تاریخ و ساعت ثبت</th>
                    </tr>
                </thead>
                <tbody>
                    {interaction_rows if interaction_rows else '<tr><td colspan="6" style="text-align:center; padding: 25px; color:#94a3b8;">هنوز تعاملی در سیستم ثبت نشده است. با ارسال تایید در بسته‌های پیشنهادی، این جدول به‌روزرسانی می‌شود.</td></tr>'}
                </tbody>
            </table>
        </div>
    </div>
</body>
</html>"""
    return HTMLResponse(content=html_content)

