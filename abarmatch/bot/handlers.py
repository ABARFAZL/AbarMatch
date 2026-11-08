"""
هندلرهای پلتفرم AbarMatch با پشتیبانی کامل از بسته ۱۰تایی متقارن، عکس‌های بلور، تایید تا سقف ۵ نفر و حالت انتظار سایلنت
"""
from typing import List, Dict, Any, Optional
from aiogram import Router, F
from aiogram.types import Message, CallbackQuery, InlineKeyboardMarkup, InlineKeyboardButton, FSInputFile
from aiogram.filters import CommandStart, Command
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from sqlalchemy import select, and_

from abarmatch.database.db import AsyncSessionLocal
from abarmatch.services.profile_service import ProfileService
from abarmatch.services.interaction_service import InteractionService
from abarmatch.services.batch_service import BatchService
from abarmatch.services.card_generator import create_blurred_avatar, generate_profile_card
from abarmatch.services.taxonomy import (
    ALL_ACADEMIC_FIELDS, search_field_in_taxonomy,
    DEGREE_LEVELS, UNIVERSITY_TYPES, MILITARY_STATUSES
)
from abarmatch.database.models import (
    VisibilityState, InteractionType, UserInteraction, User, BatchMatch
)
from abarmatch.bot.keyboards import (
    get_main_menu_keyboard, get_batch_checklist_keyboard,
    get_case_view_keyboard, get_preferences_menu_keyboard,
    get_all_fields_flat_keyboard, get_degree_level_keyboard,
    get_university_type_keyboard, get_military_status_keyboard,
    get_gender_keyboard, get_mbti_keyboard, get_chat_reply_keyboard,
    NUMBER_EMOJIS
)

router = Router()

class FormStates(StatesGroup):
    waiting_for_manual_field = State()
    waiting_for_city_input = State()
    waiting_for_origin_city_input = State()
    waiting_for_uni_city_input = State()
    waiting_for_age_input = State()

@router.message(CommandStart())
async def handle_start(message: Message, state: FSMContext):
    await state.clear()
    async with AsyncSessionLocal() as db:
        user = await ProfileService.get_or_create_user(
            db,
            telegram_id=message.from_user.id,
            username=message.from_user.username,
            first_name=message.from_user.first_name
        )
        profile_pct, pref_pct = ProfileService.calculate_completion_rates(user.profile, user.preference)
        
        p_str = f"{int(profile_pct)}٪"
        pref_str = f"{int(pref_pct)}٪"
        vis_status = "🟢 فعال و قابل کشف" if user.visibility_state == VisibilityState.DISCOVERABLE else "👻 حالت روح (مخفی)"

        welcome_text = (
            f"<b>پلتفرم هوشمند همسان‌گزینی و تطبیق سازگاری AbarMatch</b>\n\n"
            f"در این پلتفرم، اولویت بر «کیفیت ارتباط» و تطابق عمیق علایق، رشته‌ها، اهداف و اصالت است.\n"
            f"سیستم در هر نوبت یک بسته ۱۰تایی از بهترین کیس‌های سازگار را به شما پیشنهاد می‌دهد.\n\n"
            f"📊 <b>وضعیت حساب شما:</b>\n"
            f"• تکمیل مشخصات فردی: <b>{p_str}</b>\n"
            f"• تکمیل معیارهای جست‌وجو: <b>{pref_str}</b>\n"
            f"• وضعیت دیده شدن: <b>{vis_status}</b>\n\n"
            f"جهت مشاهده بسته پیشنهادی یا ویرایش اطلاعات، از منوی زیر استفاده کنید:"
        )
        await message.answer(welcome_text, reply_markup=get_chat_reply_keyboard(), parse_mode="HTML")
        await message.answer("داشبورد دسترسی سریع:", reply_markup=get_main_menu_keyboard(user.visibility_state), parse_mode="HTML")

# --- پاسخ‌های مستقیم کیبورد پایین صفحه (Reply Keyboard) ---

@router.message(F.text.in_(["🏠 صفحه اصلی / داشبورد", "داشبورد", "صفحه اصلی"]))
async def handle_text_dashboard(message: Message, state: FSMContext):
    await state.clear()
    async with AsyncSessionLocal() as db:
        user = await ProfileService.get_or_create_user(db, telegram_id=message.from_user.id)
        profile_pct, pref_pct = ProfileService.calculate_completion_rates(user.profile, user.preference)
        text = (
            f"<b>داشبورد اصلی پلتفرم</b>\n\n"
            f"• مشخصات فردی: <b>{int(profile_pct)}٪</b> | معیارهای جست‌وجو: <b>{int(pref_pct)}٪</b>\n\n"
            f"بخش مورد نظر خود را انتخاب فرمایید:"
        )
        await message.answer(text, reply_markup=get_main_menu_keyboard(user.visibility_state), parse_mode="HTML")

# --- منطق بسته ۱۰تایی پیشنهادی، عکس بلور، سهمیه ۵ نفره و حالت انتظار ---

@router.message(F.text.in_(["🔍 کشف افراد سازگار", "🔍 کشف افراد"]))
async def handle_text_discover_batch(message: Message):
    async with AsyncSessionLocal() as db:
        user = await ProfileService.get_or_create_user(db, telegram_id=message.from_user.id)
        batch, scored_candidates = await BatchService.get_or_create_active_batch(db, user, batch_size=10)

        if not scored_candidates:
            await message.answer(
                "🔍 <b>درحال حاضر کیس جدیدی منطبق با فیلترهای شما در سیستم وجود ندارد.</b>\n\n"
                "پیشنهاد:\n"
                "• در بخش «🎯 ترجیحات من»، بازه سنی را گسترش دهید یا رشته‌های بیشتری انتخاب کنید.",
                parse_mode="HTML"
            )
            return

        # اگر کاربر قبلاً ثبت نهایی کرده و در حالت انتظار است
        if batch.status == "WAITING":
            sel_count = len(batch.selected_ids or [])
            wait_text = (
                f"🔒 <b>شما هم‌اکنون در «حالت انتظار» هستید.</b>\n\n"
                f"تعداد {sel_count} کیس از بسته ۱۰تایی قبلی توسط شما تایید شده و انتخاب‌های شما محفوظ است.\n\n"
                f"🛡️ <b>سیاست آرامش و حریم خصوصی:</b>\n"
                f"هیچ پیام، هشدار یا نوتیفیکیشنی برای طرف مقابل ارسال نمی‌شود تا زمانی که خود آنها نیز "
                f"در بسته پیشنهادی‌شان به شما تمایل نشان دهند."
            )
            keyboard = [[InlineKeyboardButton(text="🔙 منوی اصلی", callback_data="btn_back_main")]]
            await message.answer(wait_text, reply_markup=InlineKeyboardMarkup(inline_keyboard=keyboard), parse_mode="HTML")
            return

        # حالت در حال انتخاب: نمایش لیست ۱۰تایی
        candidates_data = []
        for cand, comp in scored_candidates:
            p = cand.profile
            candidates_data.append({
                "id": cand.id,
                "name": cand.first_name or "کاربر",
                "score": int(round(comp.mutual_score)),
                "field": p.education_field or (p.city if p and p.city else "دانشگاهی")
            })

        sel_ids = list(batch.selected_ids or [])
        list_text = (
            f"✨ <b>بسته ۱۰تایی کیس‌های پیشنهادی برای شما:</b>\n\n"
            f"• از بین ۱۰ نفر زیر، می‌توانید <b>حداکثر تا ۵ نفر</b> را که می‌پسندید تیک بزنید.\n"
            f"• پس از انتخاب، دکمه <b>«تایید و ورود به حالت انتظار»</b> را لمس کنید.\n"
            f"• برای حفظ آرامش و احترام، هیچ نوتیفیکیشنی برای طرف مقابل ارسال نخواهد شد.\n\n"
            f"تعداد انتخاب شده تا این لحظه: <b>{len(sel_ids)} از ۵ نفر</b>"
        )
        await message.answer(
            list_text,
            reply_markup=get_batch_checklist_keyboard(batch.id, candidates_data, sel_ids, max_allowed=5),
            parse_mode="HTML"
        )

@router.callback_query(F.data == "btn_open_batch")
async def handle_cb_open_batch(call: CallbackQuery):
    await call.answer()
    await handle_text_discover_batch(call.message)

@router.callback_query(F.data.startswith("b_toggle_"))
async def handle_cb_batch_toggle(call: CallbackQuery):
    parts = call.data.split("_")
    batch_id = int(parts[2])
    candidate_id = int(parts[3])

    async with AsyncSessionLocal() as db:
        added, selected = await BatchService.toggle_batch_selection(db, batch_id, candidate_id, max_allowed=5)
        
        if not added and len(selected) >= 5 and candidate_id not in selected:
            await call.answer("⚠️ سقف انتخاب شما (۵ نفر) تکمیل است! برای انتخاب این فرد، یکی از موارد قبلی را لغو کنید.", show_alert=True)
            return

        msg = "کیس به انتخاب‌های شما افزوده شد." if added else "کیس از انتخاب‌ها حذف شد."
        await call.answer(msg)

        # واکشی اطلاعات بسته جهت رفرش منو
        user = await ProfileService.get_or_create_user(db, telegram_id=call.from_user.id)
        batch, scored_candidates = await BatchService.get_or_create_active_batch(db, user, batch_size=10)

        candidates_data = []
        for cand, comp in scored_candidates:
            p = cand.profile
            candidates_data.append({
                "id": cand.id,
                "name": cand.first_name or "کاربر",
                "score": int(round(comp.mutual_score)),
                "field": p.education_field or (p.city if p and p.city else "دانشگاهی")
            })

        list_text = (
            f"✨ <b>بسته ۱۰تایی کیس‌های پیشنهادی برای شما:</b>\n\n"
            f"• از بین ۱۰ نفر زیر، می‌توانید <b>حداکثر تا ۵ نفر</b> را که می‌پسندید تیک بزنید.\n"
            f"• پس از انتخاب، دکمه <b>«تایید و ورود به حالت انتظار»</b> را لمس کنید.\n"
            f"• هیچ نوتیفیکیشنی برای طرف مقابل ارسال نخواهد شد.\n\n"
            f"تعداد انتخاب شده تا این لحظه: <b>{len(selected)} از ۵ نفر</b>"
        )
        try:
            await call.message.edit_text(
                list_text,
                reply_markup=get_batch_checklist_keyboard(batch.id, candidates_data, selected, max_allowed=5),
                parse_mode="HTML"
            )
        except Exception:
            pass

@router.callback_query(F.data.startswith("b_submit_"))
async def handle_cb_batch_submit(call: CallbackQuery):
    batch_id = int(call.data.replace("b_submit_", ""))
    async with AsyncSessionLocal() as db:
        user = await ProfileService.get_or_create_user(db, telegram_id=call.from_user.id)
        batch, mutual_ids = await BatchService.submit_batch_and_enter_waiting(db, batch_id, user.id)

        sel_count = len(batch.selected_ids or [])
        if sel_count == 0:
            await call.answer("لطفاً حداقل ۱ کیس را برای تایید انتخاب فرمایید.", show_alert=True)
            return

        await call.answer("✅ انتخاب‌های شما تایید شد و وارد حالت انتظار شدید.", show_alert=True)
        
        text = (
            f"🔒 <b>انتخاب‌های شما با موفقیت ثبت شد و وارد «حالت انتظار» شدید.</b>\n\n"
            f"• تعداد کیس‌های تاییدشده توسط شما: <b>{sel_count} نفر</b>\n"
            f"• طبق قوانین حفظ حریم خصوصی و آرامش کاربران، <b>هیچ پیامی برای طرف مقابل ارسال نخواهد شد</b>.\n"
            f"• در صورتی که طرف مقابل هم در بسته پیشنهادی‌اش شما را تایید کند، سیستم تایید دوطرفه را ثبت خواهد کرد."
        )
        keyboard = [[InlineKeyboardButton(text="🏠 بازگشت به داشبورد", callback_data="btn_back_main")]]
        await call.message.edit_text(text, reply_markup=InlineKeyboardMarkup(inline_keyboard=keyboard), parse_mode="HTML")

# --- سایر منوها و شناسنامه ---

@router.message(F.text == "👤 شناسنامه من")
async def handle_text_profile(message: Message):
    async with AsyncSessionLocal() as db:
        user = await ProfileService.get_or_create_user(db, telegram_id=message.from_user.id)
        p = user.profile
        degree_txt = DEGREE_LEVELS.get(p.degree_level, p.degree_level or "اختیاری / ثبت نشده")
        uni_type_txt = UNIVERSITY_TYPES.get(p.university_type, p.university_type or "ثبت نشده")
        mil_txt = MILITARY_STATUSES.get(p.military_status, p.military_status or "ثبت نشده")

        fields_display = "تعیین نشده"
        ranked_f = p.education_fields_ranked or []
        if ranked_f:
            fields_display = "، ".join([f"{item.get('rank', 1)}️⃣ {item.get('field')}" for item in ranked_f])
        elif p.education_field:
            fields_display = p.education_field

        text = (
            f"<b>👤 شناسنامه مشخصات فردی من (من کیستم)</b>\n\n"
            f"• رشته‌های تحصیلی من: <b>{fields_display}</b>\n"
            f"• مقطع تحصیلی: <b>{degree_txt}</b>\n"
            f"• دوره دانشگاه: <b>{uni_type_txt}</b>\n"
            f"• شهر دانشگاه: <b>{p.university_city or 'تعیین نشده'}</b>\n"
            f"• وضعیت نظام وظیفه: <b>{mil_txt}</b>\n"
            f"• شهر سکونت فعلی: <b>{p.city or 'تعیین نشده'}</b>\n"
            f"• شهر اصالت و زادگاه: <b>{p.origin_city or 'تعیین نشده'}</b>\n"
            f"• جنسیت: <b>{'آقا' if p.gender == 'male' else 'خانم' if p.gender == 'female' else 'نامشخص'}</b>\n"
            f"• تیپ شخصیتی MBTI: <b>{p.mbti or 'نامشخص'}</b>\n\n"
            f"جهت ویرایش هر بخش، دکمه مربوطه را لمس فرمایید:"
        )
        keyboard = [
            [InlineKeyboardButton(text="🎓 انتخاب و اولویت‌بندی رشته‌های من", callback_data="flat_open_profile_0")],
            [
                InlineKeyboardButton(text="🎓 مقطع تحصیلی (اختیاری)", callback_data="btn_edit_degree"),
                InlineKeyboardButton(text="🏛️ نوع دوره دانشگاه", callback_data="btn_edit_unitype")
            ],
            [
                InlineKeyboardButton(text="🎖️ وضعیت نظام وظیفه", callback_data="btn_edit_military"),
                InlineKeyboardButton(text="🏙️ شهر سکونت و اصالت", callback_data="btn_edit_cities_menu")
            ],
            [
                InlineKeyboardButton(text="👨/👩 جنسیت", callback_data="set_gender_menu"),
                InlineKeyboardButton(text="🧠 تیپ MBTI", callback_data="set_mbti_menu")
            ],
            [InlineKeyboardButton(text="🔙 بازگشت به داشبورد", callback_data="btn_back_main")]
        ]
        await message.answer(text, reply_markup=InlineKeyboardMarkup(inline_keyboard=keyboard), parse_mode="HTML")

@router.message(F.text == "🎯 ترجیحات من")
async def handle_text_preferences(message: Message):
    async with AsyncSessionLocal() as db:
        user = await ProfileService.get_or_create_user(db, telegram_id=message.from_user.id)
        pref = user.preference
        genders = "همه"
        if pref and pref.preferred_genders:
            genders = "، ".join(["آقا" if g == "male" else "خانم" for g in pref.preferred_genders])
        
        ranked_f = pref.preferred_education_fields_ranked or []
        if ranked_f:
            fields_str = "، ".join([f"{item.get('rank', 1)}️⃣ {item.get('field')}" for item in ranked_f[:3]])
        elif pref.preferred_education_fields:
            fields_str = "، ".join(pref.preferred_education_fields[:3])
        else:
            fields_str = "همه رشته‌ها"

        degree_str = "مهم نیست / همه مقاطع"
        if pref and pref.preferred_degree_levels:
            degree_str = "، ".join([DEGREE_LEVELS.get(d, d) for d in pref.preferred_degree_levels])

        text = (
            f"<b>🎯 منوی آزاد ترجیحات من (چه کسی را می‌خواهم)</b>\n\n"
            f"• بازه سنی دلخواه: <b>{pref.preferred_min_age or 18} تا {pref.preferred_max_age or 50} سال</b>\n"
            f"• جنسیت هدف: <b>{genders}</b>\n"
            f"• مقطع تحصیلی مورد نظر: <b>{degree_str}</b>\n"
            f"• رشته‌های اولویت‌دار هدف: <b>{fields_str}</b>\n"
            f"• شهرهای هدف: <b>{', '.join(pref.preferred_cities) if pref.preferred_cities else 'همه شهرها'}</b>\n\n"
            f"<i>شما آزادید هر بخشی را که مایلید به ترتیب دلخواه کامل کنید:</i>"
        )
        await message.answer(text, reply_markup=get_preferences_menu_keyboard(), parse_mode="HTML")

@router.message(F.text == "📊 آمار سازگاری")
async def handle_text_stats(message: Message):
    async with AsyncSessionLocal() as db:
        user = await ProfileService.get_or_create_user(db, telegram_id=message.from_user.id)
        prof_pct, pref_pct = ProfileService.calculate_completion_rates(user.profile, user.preference)
        
        likes_stmt = select(UserInteraction).where(
            and_(UserInteraction.from_user_id == user.id, UserInteraction.interaction_type == InteractionType.LIKE)
        )
        likes_res = await db.execute(likes_stmt)
        total_likes = len(likes_res.scalars().all())

        mutual_stmt = select(UserInteraction).where(
            and_(UserInteraction.from_user_id == user.id, UserInteraction.is_mutual == True)
        )
        mutual_res = await db.execute(mutual_stmt)
        total_mutual = len(mutual_res.scalars().all())

        text = (
            f"<b>📊 آمار و شاخص‌های حساب کاربری شما</b>\n\n"
            f"• تکمیل مشخصات فردی: <b>{int(prof_pct)}٪</b>\n"
            f"• تکمیل معیارهای جست‌وجو: <b>{int(pref_pct)}٪</b>\n"
            f"• تعداد کیس‌های تاییدشده توسط شما: <b>{total_likes}</b>\n"
            f"• تاییدهای متقابل دوطرفه در سیستم: <b>{total_mutual} مورد 🎉</b>\n\n"
            f"💡 <i>نکته: تکمیل مقطع و اصالت، شانس قرارگیری در صدر بسته‌های پیشنهادی افراد را افزایش می‌دهد.</i>"
        )
        await message.answer(text, parse_mode="HTML")

@router.message(F.text == "👁️ وضعیت دیده‌شدن (حالت روح)")
async def handle_text_toggle_visibility(message: Message):
    async with AsyncSessionLocal() as db:
        user = await ProfileService.get_or_create_user(db, telegram_id=message.from_user.id)
        new_state = VisibilityState.HIDDEN if user.visibility_state == VisibilityState.DISCOVERABLE else VisibilityState.DISCOVERABLE
        await ProfileService.set_visibility(db, user.id, new_state)
        
        if new_state == VisibilityState.HIDDEN:
            msg = "👻 <b>حالت روح فعال شد.</b>\nپروفایل شما در بسته‌های پیشنهادی جدید دیگران قرار نخواهد گرفت."
        else:
            msg = "🟢 <b>حالت قابل کشف فعال شد.</b>\nپروفایل شما در بسته‌های پیشنهادی افراد سازگار قرار می‌گیرد."
        await message.answer(msg, reply_markup=get_chat_reply_keyboard(), parse_mode="HTML")

@router.callback_query(F.data == "btn_back_main")
async def handle_back_main(call: CallbackQuery, state: FSMContext):
    await call.answer()
    await state.clear()
    async with AsyncSessionLocal() as db:
        user = await ProfileService.get_or_create_user(db, telegram_id=call.from_user.id)
        profile_pct, pref_pct = ProfileService.calculate_completion_rates(user.profile, user.preference)
        
        text = (
            f"<b>داشبورد اصلی پلتفرم</b>\n\n"
            f"• تکمیل مشخصات فردی: <b>{int(profile_pct)}٪</b>\n"
            f"• تکمیل معیارهای جست‌وجو: <b>{int(pref_pct)}٪</b>\n\n"
            f"گزینه مورد نظر خود را انتخاب فرمایید:"
        )
        await call.message.edit_text(text, reply_markup=get_main_menu_keyboard(user.visibility_state), parse_mode="HTML")

# --- سیستم فهرست یکپارچه رشته‌ها ---

@router.callback_query(F.data.startswith("flat_open_") | F.data.startswith("btn_ranked_fields_"))
async def handle_open_flat_fields(call: CallbackQuery, state: FSMContext):
    await call.answer()
    context = "pref" if "pref" in call.data else "profile"
    page = 0

    async with AsyncSessionLocal() as db:
        user = await ProfileService.get_or_create_user(db, telegram_id=call.from_user.id)
        if context == "pref":
            ranked_items = user.preference.preferred_education_fields_ranked or []
            current_ranked = [item.get("field") for item in ranked_items if item.get("field")]
            if not current_ranked and user.preference.preferred_education_fields:
                current_ranked = list(user.preference.preferred_education_fields)
        else:
            ranked_items = user.profile.education_fields_ranked or []
            current_ranked = [item.get("field") for item in ranked_items if item.get("field")]
            if not current_ranked and user.profile.education_field:
                current_ranked = [user.profile.education_field]

    await state.update_data(flat_ranked=current_ranked, flat_context=context, flat_page=page)

    sel_text = "هیچ رشته‌ای انتخاب نشده است."
    if current_ranked:
        sel_text = "\n".join([f"{NUMBER_EMOJIS[i] if i < len(NUMBER_EMOJIS) else f'[{i+1}]'} {f}" for i, f in enumerate(current_ranked)])

    target_title = "ترجیحات پارتنر مطلوب" if context == "pref" else "شناسنامه فردی شما"
    text = (
        f"<b>🎓 فهرست کامل رشته‌های دانشگاهی ({target_title})</b>\n\n"
        f"• تمامی رشته‌ها بدون محدودیت دسته در دسترس هستند.\n"
        f"• با زدن روی هر رشته، شماره اولویت (1️⃣ 2️⃣ ...) دریافت می‌کند.\n"
        f"• از دکمه‌های «صفحه بعد / قبل» برای ورق زدن لیست استفاده کنید.\n\n"
        f"<b>📋 اولویت‌های انتخابی شما:</b>\n{sel_text}"
    )
    await call.message.edit_text(
        text,
        reply_markup=get_all_fields_flat_keyboard(current_ranked, context, page),
        parse_mode="HTML"
    )

@router.callback_query(F.data.startswith("flat_page_"))
async def handle_flat_page_switch(call: CallbackQuery, state: FSMContext):
    await call.answer()
    parts = call.data.split("_")
    context = parts[2]
    new_page = int(parts[3])

    data = await state.get_data()
    current_ranked = data.get("flat_ranked", [])
    await state.update_data(flat_page=new_page)

    sel_text = "هیچ رشته‌ای انتخاب نشده است."
    if current_ranked:
        sel_text = "\n".join([f"{NUMBER_EMOJIS[i] if i < len(NUMBER_EMOJIS) else f'[{i+1}]'} {f}" for i, f in enumerate(current_ranked)])

    text = (
        f"<b>🎓 فهرست کامل رشته‌های دانشگاهی</b>\n\n"
        f"• با لمس هر رشته، اولویت عددی به آن اختصاص می‌یابد.\n\n"
        f"<b>📋 اولویت‌های انتخابی شما:</b>\n{sel_text}"
    )
    await call.message.edit_text(
        text,
        reply_markup=get_all_fields_flat_keyboard(current_ranked, context, new_page),
        parse_mode="HTML"
    )

@router.callback_query(F.data.startswith("flat_toggle_"))
async def handle_flat_toggle(call: CallbackQuery, state: FSMContext):
    await call.answer()
    parts = call.data.split("_")
    context = parts[2]
    page = int(parts[3])
    field_idx = int(parts[4])

    if field_idx >= len(ALL_ACADEMIC_FIELDS):
        return

    field_name = ALL_ACADEMIC_FIELDS[field_idx]
    data = await state.get_data()
    ranked_list = list(data.get("flat_ranked", []))

    if field_name in ranked_list:
        ranked_list.remove(field_name)
    else:
        ranked_list.append(field_name)

    await state.update_data(flat_ranked=ranked_list)

    sel_text = "هیچ رشته‌ای انتخاب نشده است."
    if ranked_list:
        sel_text = "\n".join([f"{NUMBER_EMOJIS[i] if i < len(NUMBER_EMOJIS) else f'[{i+1}]'} {f}" for i, f in enumerate(ranked_list)])

    text = (
        f"<b>🎓 فهرست کامل رشته‌های دانشگاهی</b>\n\n"
        f"• با لمس هر رشته، اولویت عددی به آن اختصاص می‌یابد.\n\n"
        f"<b>📋 اولویت‌های انتخابی شما:</b>\n{sel_text}"
    )
    await call.message.edit_text(
        text,
        reply_markup=get_all_fields_flat_keyboard(ranked_list, context, page),
        parse_mode="HTML"
    )

@router.callback_query(F.data.startswith("flat_clear_"))
async def handle_flat_clear(call: CallbackQuery, state: FSMContext):
    await call.answer("اولویت‌ها پاک شدند.")
    parts = call.data.split("_")
    context = parts[2]
    page = int(parts[3])
    await state.update_data(flat_ranked=[])

    text = (
        f"<b>🎓 فهرست کامل رشته‌های دانشگاهی</b>\n\n"
        f"<b>📋 اولویت‌های انتخابی شما:</b>\nهیچ رشته‌ای انتخاب نشده است."
    )
    await call.message.edit_text(
        text,
        reply_markup=get_all_fields_flat_keyboard([], context, page),
        parse_mode="HTML"
    )

@router.callback_query(F.data.startswith("flat_save_"))
async def handle_flat_save(call: CallbackQuery, state: FSMContext):
    await call.answer("✅ اولویت‌های رشته با موفقیت تایید و ثبت شدند!", show_alert=True)
    parts = call.data.split("_")
    context = parts[2]
    data = await state.get_data()
    ranked_list = data.get("flat_ranked", [])

    ranked_objects = [{"rank": i + 1, "field": f} for i, f in enumerate(ranked_list)]

    async with AsyncSessionLocal() as db:
        user = await ProfileService.get_or_create_user(db, telegram_id=call.from_user.id)
        if context == "pref":
            await ProfileService.update_preferences(
                db, user.id,
                preferred_education_fields=ranked_list,
                preferred_education_fields_ranked=ranked_objects
            )
            msg = f"✅ <b>تعداد {len(ranked_list)} رشته به ترتیب اولویت در ترجیحات ذخیره شد.</b>"
            await call.message.edit_text(msg, reply_markup=get_preferences_menu_keyboard(), parse_mode="HTML")
        else:
            primary = ranked_list[0] if ranked_list else None
            await ProfileService.update_profile(
                db, user.id,
                education_field=primary,
                education_fields_ranked=ranked_objects
            )
            msg = f"✅ <b>رشته‌های تحصیلی شما به ترتیب اولویت ذخیره شدند (رشته اصلی: {primary or 'تعیین نشده'}).</b>"
            await call.message.edit_text(msg, reply_markup=get_main_menu_keyboard(user.visibility_state), parse_mode="HTML")

# --- دستورات ادمین و کارت گرافیکی نمونه ---

@router.message(Command("admin"))
async def handle_admin_panel(message: Message):
    async with AsyncSessionLocal() as db:
        u_stmt = select(User)
        u_res = await db.execute(u_stmt)
        all_users = u_res.scalars().all()
        total_users = len(all_users)
        discoverable_users = sum(1 for u in all_users if u.visibility_state == VisibilityState.DISCOVERABLE)
        hidden_users = sum(1 for u in all_users if u.visibility_state == VisibilityState.HIDDEN)

        inter_stmt = select(UserInteraction)
        inter_res = await db.execute(inter_stmt)
        all_interactions = inter_res.scalars().all()
        total_likes = sum(1 for i in all_interactions if i.interaction_type == InteractionType.LIKE)
        total_mutual = sum(1 for i in all_interactions if i.is_mutual) // 2

        admin_text = (
            f"👑 <b>پنل آمار و مدیریت سیستم AbarMatch</b>\n\n"
            f"👥 <b>تعداد کل مخاطبان و کاربران ثبت‌شده:</b> <code>{total_users}</code> نفر\n"
            f"• کاربران فعال و قابل کشف: <b>{discoverable_users}</b> نفر\n"
            f"• کاربران در حالت روح (مخفی): <b>{hidden_users}</b> نفر\n\n"
            f"💬 <b>آمار تعاملات و اتصال‌ها:</b>\n"
            f"• کل لایک‌های ارسالی: <b>{total_likes}</b>\n"
            f"• کل مچ‌های دوطرفه موفق: <b>{total_mutual}</b> مچ 🎉\n\n"
            f"<i>این آمار به صورت لحظه‌ای از پایگاه داده واکشی شده است.</i>"
        )
        await message.answer(admin_text, parse_mode="HTML")

@router.message(Command("card"))
async def handle_send_sample_card(message: Message):
    path = "sample_card.png"
    generate_profile_card(output_path=path)
    photo = FSInputFile(path)
    await message.answer_photo(
        photo,
        caption="✨ <b>نمونه کارت گرافیکی پروفایل AbarMatch</b>\nاین کارت‌ها به صورت خودکار برای افراد با درصد سازگاری بالا تولید و ارسال می‌شوند."
    )

@router.callback_query(F.data == "btn_my_profile")
async def handle_cb_profile(call: CallbackQuery):
    await call.answer()
    await handle_text_profile(call.message)

@router.callback_query(F.data == "btn_my_preferences")
async def handle_cb_preferences(call: CallbackQuery):
    await call.answer()
    await handle_text_preferences(call.message)

@router.callback_query(F.data == "btn_my_stats")
async def handle_cb_stats(call: CallbackQuery):
    await call.answer()
    await handle_text_stats(call.message)

@router.callback_query(F.data == "btn_toggle_visibility")
async def handle_cb_visibility(call: CallbackQuery):
    await call.answer("وضعیت تغییر یافت.")
    await handle_text_toggle_visibility(call.message)

@router.callback_query(F.data == "noop")
async def handle_noop(call: CallbackQuery):
    await call.answer()
