"""
کیبوردهای مدرن، بسته ۱۰تایی با سقف انتخاب ۵ نفر، حالت انتظار و چک‌لیست کیس‌ها
"""
from typing import List, Dict, Any, Optional
from aiogram.types import (
    InlineKeyboardMarkup, InlineKeyboardButton,
    ReplyKeyboardMarkup, KeyboardButton
)
from abarmatch.services.taxonomy import (
    MBTI_TYPES, ALL_ACADEMIC_FIELDS,
    DEGREE_LEVELS, UNIVERSITY_TYPES, MILITARY_STATUSES
)
from abarmatch.database.models import VisibilityState

NUMBER_EMOJIS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"]

def get_chat_reply_keyboard() -> ReplyKeyboardMarkup:
    keyboard = [
        [KeyboardButton(text="🏠 صفحه اصلی / داشبورد"), KeyboardButton(text="🔍 کشف افراد سازگار")],
        [KeyboardButton(text="👤 شناسنامه من"), KeyboardButton(text="🎯 ترجیحات من")],
        [KeyboardButton(text="📊 آمار سازگاری"), KeyboardButton(text="👁️ وضعیت دیده‌شدن (حالت روح)")]
    ]
    return ReplyKeyboardMarkup(keyboard=keyboard, resize_keyboard=True)

def get_main_menu_keyboard(visibility: VisibilityState = VisibilityState.DISCOVERABLE) -> InlineKeyboardMarkup:
    vis_btn_text = "🟢 وضعیت: فعال و قابل کشف" if visibility == VisibilityState.DISCOVERABLE else "👻 وضعیت: حالت روح (مخفی)"
    keyboard = [
        [InlineKeyboardButton(text="🔍 دریافت بسته پیشنهادی (۱۰ کیس منتخب)", callback_data="btn_open_batch")],
        [
            InlineKeyboardButton(text="👤 شناسنامه من", callback_data="btn_my_profile"),
            InlineKeyboardButton(text="🎯 ترجیحات من", callback_data="btn_my_preferences")
        ],
        [
            InlineKeyboardButton(text="🎓 انتخاب رشته‌ها با اولویت", callback_data="btn_ranked_fields_profile"),
            InlineKeyboardButton(text="📊 آمار سازگاری", callback_data="btn_my_stats")
        ],
        [InlineKeyboardButton(text=vis_btn_text, callback_data="btn_toggle_visibility")]
    ]
    return InlineKeyboardMarkup(inline_keyboard=keyboard)

def get_batch_checklist_keyboard(
    batch_id: int,
    candidates: List[Dict[str, Any]],
    selected_ids: List[int],
    max_allowed: int = 5
) -> InlineKeyboardMarkup:
    """
    کیبورد بسته ۱۰تایی: دکمه تیک برای هر کیس و دکمه تایید نهایی
    """
    keyboard = []
    sel_count = len(selected_ids)

    for idx, c in enumerate(candidates):
        cid = c["id"]
        is_sel = cid in selected_ids
        icon = "✅" if is_sel else "⬜"
        num = NUMBER_EMOJIS[idx] if idx < len(NUMBER_EMOJIS) else f"[{idx+1}]"
        name = c["name"]
        score = c["score"]
        field = c["field"]

        btn_text = f"{icon} {num} {name} ({score}٪) • {field}"
        keyboard.append([
            InlineKeyboardButton(text=btn_text, callback_data=f"b_toggle_{batch_id}_{cid}")
        ])

    # دکمه تایید نهایی و رفتن به حالت انتظار
    keyboard.append([
        InlineKeyboardButton(
            text=f"🔒 تایید انتخاب‌ها ({sel_count} از {max_allowed}) و ورود به حالت انتظار",
            callback_data=f"b_submit_{batch_id}"
        )
    ])
    keyboard.append([
        InlineKeyboardButton(text="🔙 منوی اصلی", callback_data="btn_back_main")
    ])

    return InlineKeyboardMarkup(inline_keyboard=keyboard)

def get_case_view_keyboard(batch_id: int, candidate_id: int, is_selected: bool) -> InlineKeyboardMarkup:
    toggle_text = "❌ لغو انتخاب این کیس" if is_selected else "✅ تایید و انتخاب این کیس"
    keyboard = [
        [InlineKeyboardButton(text=toggle_text, callback_data=f"b_toggle_{batch_id}_{candidate_id}")],
        [InlineKeyboardButton(text="📋 بازگشت به لیست ۱۰تایی", callback_data=f"b_view_list_{batch_id}")],
        [InlineKeyboardButton(text="🏠 منوی اصلی", callback_data="btn_back_main")]
    ]
    return InlineKeyboardMarkup(inline_keyboard=keyboard)

def get_preferences_menu_keyboard() -> InlineKeyboardMarkup:
    keyboard = [
        [InlineKeyboardButton(text="🎓 رشته‌های دانشگاهی هدف (با اولویت)", callback_data="btn_ranked_fields_pref")],
        [
            InlineKeyboardButton(text="🎓 مقطع تحصیلی هدف", callback_data="btn_pref_degree"),
            InlineKeyboardButton(text="👨/👩 جنسیت هدف", callback_data="set_pref_gender")
        ],
        [
            InlineKeyboardButton(text="⏳ بازه سنی مطلوب", callback_data="btn_pref_age"),
            InlineKeyboardButton(text="🏙️ شهرها و اصالت هدف", callback_data="btn_pref_cities")
        ],
        [
            InlineKeyboardButton(text="🧠 تیپ‌های شخصیتی MBTI", callback_data="set_mbti_menu"),
            InlineKeyboardButton(text="❤️ اهداف رابطه و ارتباط", callback_data="btn_pref_intentions")
        ],
        [InlineKeyboardButton(text="🔙 بازگشت به منوی اصلی", callback_data="btn_back_main")]
    ]
    return InlineKeyboardMarkup(inline_keyboard=keyboard)

def get_all_fields_flat_keyboard(
    ranked_list: List[str], 
    context: str = "profile",
    page: int = 0,
    page_size: int = 8
) -> InlineKeyboardMarkup:
    total_fields = len(ALL_ACADEMIC_FIELDS)
    total_pages = (total_fields + page_size - 1) // page_size
    page = max(0, min(page, total_pages - 1))

    start_idx = page * page_size
    end_idx = min(start_idx + page_size, total_fields)
    page_fields = ALL_ACADEMIC_FIELDS[start_idx:end_idx]

    keyboard = []
    for local_idx, field in enumerate(page_fields):
        global_idx = start_idx + local_idx
        if field in ranked_list:
            rank_idx = ranked_list.index(field)
            emoji_rank = NUMBER_EMOJIS[rank_idx] if rank_idx < len(NUMBER_EMOJIS) else f"[{rank_idx+1}]"
            btn_text = f"{emoji_rank} {field}"
        else:
            btn_text = f"➕ {field}"
        
        keyboard.append([
            InlineKeyboardButton(text=btn_text, callback_data=f"flat_toggle_{context}_{page}_{global_idx}")
        ])

    nav_row = []
    if page > 0:
        nav_row.append(InlineKeyboardButton(text="➡️ صفحه قبل", callback_data=f"flat_page_{context}_{page - 1}"))
    nav_row.append(InlineKeyboardButton(text=f"📄 {page + 1} از {total_pages}", callback_data="noop"))
    if page < total_pages - 1:
        nav_row.append(InlineKeyboardButton(text="صفحه بعد ⬅️", callback_data=f"flat_page_{context}_{page + 1}"))
    keyboard.append(nav_row)

    keyboard.append([
        InlineKeyboardButton(text="✍️ تایپ دستی نام رشته", callback_data=f"flat_type_{context}"),
        InlineKeyboardButton(text="🗑️ پاک کردن اولویت‌ها", callback_data=f"flat_clear_{context}_{page}")
    ])
    keyboard.append([
        InlineKeyboardButton(text="✅ تایید و ذخیره نهایی اولویت‌ها", callback_data=f"flat_save_{context}"),
        InlineKeyboardButton(text="🔙 منوی اصلی", callback_data="btn_back_main")
    ])
    return InlineKeyboardMarkup(inline_keyboard=keyboard)

def get_degree_level_keyboard(prefix: str = "save_degree", allow_skip: bool = True) -> InlineKeyboardMarkup:
    keyboard = []
    for key, name in DEGREE_LEVELS.items():
        keyboard.append([InlineKeyboardButton(text=name, callback_data=f"{prefix}_{key}")])
    if allow_skip:
        keyboard.append([InlineKeyboardButton(text="⏭️ رد کردن این مرحله (بعداً)", callback_data=f"{prefix}_skip")])
    keyboard.append([InlineKeyboardButton(text="🔙 بازگشت", callback_data="btn_my_profile")])
    return InlineKeyboardMarkup(inline_keyboard=keyboard)

def get_university_type_keyboard(prefix: str = "save_unitype") -> InlineKeyboardMarkup:
    keyboard = []
    for key, name in UNIVERSITY_TYPES.items():
        keyboard.append([InlineKeyboardButton(text=name, callback_data=f"{prefix}_{key}")])
    keyboard.append([InlineKeyboardButton(text="⏭️ رد کردن این مرحله", callback_data=f"{prefix}_skip")])
    keyboard.append([InlineKeyboardButton(text="🔙 بازگشت", callback_data="btn_my_profile")])
    return InlineKeyboardMarkup(inline_keyboard=keyboard)

def get_military_status_keyboard(prefix: str = "save_military") -> InlineKeyboardMarkup:
    keyboard = []
    for key, name in MILITARY_STATUSES.items():
        keyboard.append([InlineKeyboardButton(text=name, callback_data=f"{prefix}_{key}")])
    keyboard.append([InlineKeyboardButton(text="⏭️ رد کردن این مرحله", callback_data=f"{prefix}_skip")])
    keyboard.append([InlineKeyboardButton(text="🔙 بازگشت", callback_data="btn_my_profile")])
    return InlineKeyboardMarkup(inline_keyboard=keyboard)

def get_gender_keyboard(prefix: str = "set_gender") -> InlineKeyboardMarkup:
    keyboard = [
        [
            InlineKeyboardButton(text="👨 آقا", callback_data=f"{prefix}_male"),
            InlineKeyboardButton(text="👩 خانم", callback_data=f"{prefix}_female")
        ],
        [InlineKeyboardButton(text="🔙 بازگشت", callback_data="btn_back_main")]
    ]
    return InlineKeyboardMarkup(inline_keyboard=keyboard)

def get_mbti_keyboard(prefix: str = "set_mbti") -> InlineKeyboardMarkup:
    buttons = []
    for i in range(0, len(MBTI_TYPES), 4):
        row = [
            InlineKeyboardButton(text=mbti, callback_data=f"{prefix}_{mbti}")
            for mbti in MBTI_TYPES[i:i+4]
        ]
        buttons.append(row)
    buttons.append([
        InlineKeyboardButton(
            text="🔗 انجام آزمون فارسی در 16Personalities",
            url="https://www.16personalities.com/fa/%D8%A2%D8%B2%D9%85%D9%88%D9%86-%D8%B4%D8%AE%D8%B5%DB%8C%D8%AA"
        )
    ])
    buttons.append([
        InlineKeyboardButton(text="⏭️ رد کردن این بخش", callback_data=f"{prefix}_skip"),
        InlineKeyboardButton(text="🔙 بازگشت", callback_data="btn_back_main")
    ])
    return InlineKeyboardMarkup(inline_keyboard=buttons)
