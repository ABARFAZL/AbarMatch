"""
بانک جامع و سلسله‌مراتبی (مایند مپ) رشته‌های دانشگاهی، دسته‌بندی‌ها و موتور تطابق فازی
"""
from typing import Dict, List, Any, Optional, Tuple

# ۱۶ تیپ شخصیتی MBTI
MBTI_TYPES = [
    "INTJ", "INTP", "ENTJ", "ENTP", # تحلیل‌گران
    "INFJ", "INFP", "ENFJ", "ENFP", # دیپلمات‌ها
    "ISTJ", "ISFJ", "ESTJ", "ESFJ", # نگهبانان
    "ISTP", "ISFP", "ESTP", "ESFP"  # کاوشگران
]

# جهت‌گیری شخصیتی
PERSONALITY_ORIENTATIONS = {
    "introvert": "درون‌گرا",
    "extrovert": "برون‌گرا",
    "ambivert": "میان‌گرا (متعادل)"
}

# مایند مپ و بانک جامع رشته‌های دانشگاهی ایران و بین‌الملل
COMPREHENSIVE_ACADEMIC_TREE = {
    "engineering": {
        "title": "ریاضی و فنی‌مهندسی 📐",
        "fields": [
            "مهندسی کامپیوتر و نرم‌افزار",
            "هوش مصنوعی و علوم داده",
            "مهندسی فناوری اطلاعات (IT)",
            "مهندسی برق و الکترونیک",
            "مهندسی مکانیک",
            "مهندسی عمران",
            "مهندسی صنایع و تحلیل سیستم‌ها",
            "معماری و طراحی شهری",
            "مهندسی هوافضا",
            "مهندسی شیمی و پلیمر",
            "مهندسی مواد و متالورژی",
            "ریاضیات و آمار کاربردی"
        ],
        "aliases": {
            "کامپیوتر": "مهندسی کامپیوتر و نرم‌افزار",
            "نرم افزار": "مهندسی کامپیوتر و نرم‌افزار",
            "برنامه نویسی": "مهندسی کامپیوتر و نرم‌افزار",
            "هوش مصنوعی": "هوش مصنوعی و علوم داده",
            "دیتا": "هوش مصنوعی و علوم داده",
            "ای تی": "مهندسی فناوری اطلاعات (IT)",
            "it": "مهندسی فناوری اطلاعات (IT)",
            "برق": "مهندسی برق و الکترونیک",
            "مکانیک": "مهندسی مکانیک",
            "عمران": "مهندسی عمران",
            "صنایع": "مهندسی صنایع و تحلیل سیستم‌ها",
            "معماری": "معماری و طراحی شهری",
            "شیمی": "مهندسی شیمی و پلیمر",
            "هوافضا": "مهندسی هوافضا",
            "ریاضی": "ریاضیات و آمار کاربردی"
        }
    },
    "medical": {
        "title": "علوم تجربی، پزشکی و سلامت 🩺",
        "fields": [
            "پزشکی عمومی و تخصص",
            "دندان‌پزشکی",
            "داروسازی",
            "روان‌شناسی بالینی",
            "فیزیوتراپی و توانبخشی",
            "پرستاری و مامایی",
            "علوم آزمایشگاهی",
            "زیست‌شناسی و ژنتیک",
            "تغذیه و رژیم‌درمانی",
            "دامپزشکی",
            "رادیولوژی و پرتوپزشکی"
        ],
        "aliases": {
            "پزشکی": "پزشکی عمومی و تخصص",
            "دندان": "دندان‌پزشکی",
            "دندانپزشکی": "دندان‌پزشکی",
            "دارو": "داروسازی",
            "داروسازی": "داروسازی",
            "روانشناسی بالینی": "روان‌شناسی بالینی",
            "فیزیوتراپی": "فیزیوتراپی و توانبخشی",
            "پرستاری": "پرستاری و مامایی",
            "مامایی": "پرستاری و مامایی",
            "آزمایشگاه": "علوم آزمایشگاهی",
            "ژنتیک": "زیست‌شناسی و ژنتیک",
            "زیست": "زیست‌شناسی و ژنتیک",
            "تغذیه": "تغذیه و رژیم‌درمانی",
            "دامپزشکی": "دامپزشکی"
        }
    },
    "humanities": {
        "title": "علوم انسانی و مدیریت ⚖️",
        "fields": [
            "حقوق و وکالت",
            "روان‌شناسی عمومی و مشاوره",
            "مدیریت بازرگانی و MBA",
            "مدیریت مالی و سرمایه‌گذاری",
            "حسابداری و حسابرسی",
            "اقتصاد و توسعه",
            "علوم سیاسی و روابط بین‌الملل",
            "ادبیات فارسی و زبان‌شناسی",
            "جامعه‌شناسی و مددکاری",
            "فلسفه و منطق",
            "علوم ارتباطات و روزنامه‌نگاری"
        ],
        "aliases": {
            "حقوق": "حقوق و وکالت",
            "وکالت": "حقوق و وکالت",
            "روانشناسی": "روان‌شناسی عمومی و مشاوره",
            "مشاوره": "روان‌شناسی عمومی و مشاوره",
            "مدیریت": "مدیریت بازرگانی و MBA",
            "mba": "مدیریت بازرگانی و MBA",
            "مالی": "مدیریت مالی و سرمایه‌گذاری",
            "حسابداری": "حسابداری و حسابرسی",
            "اقتصاد": "اقتصاد و توسعه",
            "علوم سیاسی": "علوم سیاسی و روابط بین‌الملل",
            "ادبیات": "ادبیات فارسی و زبان‌شناسی",
            "جامعه شناسی": "جامعه‌شناسی و مددکاری",
            "فلسفه": "فلسفه و منطق"
        }
    },
    "art": {
        "title": "هنر، سینما و طراحی 🎨",
        "fields": [
            "سینما، کارگردانی و تدوین",
            "طراحی گرافیک و تصویرسازی",
            "طراحی صنعتی و محصول",
            "عکاسی و تصویربرداری",
            "موسیقی و نوازندگی",
            "طراحی لباس و مد",
            "تئاتر و بازیگری",
            "نقاشی و هنرهای تجسمی"
        ],
        "aliases": {
            "سینما": "سینما، کارگردانی و تدوین",
            "کارگردانی": "سینما، کارگردانی و تدوین",
            "گرافیک": "طراحی گرافیک و تصویرسازی",
            "طراحی صنعتی": "طراحی صنعتی و محصول",
            "عکاسی": "عکاسی و تصویربرداری",
            "موسیقی": "موسیقی و نوازندگی",
            "طراحی لباس": "طراحی لباس و مد",
            "مد": "طراحی لباس و مد",
            "تئاتر": "تئاتر و بازیگری",
            "بازیگری": "تئاتر و بازیگری",
            "نقاشی": "نقاشی و هنرهای تجسمی"
        }
    },
    "languages": {
        "title": "زبان‌های خارجی و بین‌الملل 🌐",
        "fields": [
            "زبان و ادبیات انگلیسی",
            "مترجمی زبان",
            "زبان و ادبیات آلمانی",
            "زبان و ادبیات فرانسه",
            "زبان‌های آسیای شرقی (چینی/کره‌ای)"
        ],
        "aliases": {
            "انگلیسی": "زبان و ادبیات انگلیسی",
            "مترجمی": "مترجمی زبان",
            "المانی": "زبان و ادبیات آلمانی",
            "آلمانی": "زبان و ادبیات آلمانی",
            "فرانسه": "زبان و ادبیات فرانسه"
        }
    }
}

# اهداف رابطه و ارتباط
RELATIONSHIP_INTENTIONS = {
    "study_companion": "همراه تحصیلی و مطالعاتی",
    "friendship": "دوستی اجتماعی و صمیمانه",
    "romantic": "رابطه عاطفی و آشنایی",
    "marriage": "ازدواج و همراهی پایدار",
    "deep_talk": "هم‌صحبتی و همنشینی فکری",
    "hobby_partner": "پارتنر تفریح، ورزش و سرگرمی"
}

def search_field_in_taxonomy(query: str) -> Tuple[bool, Optional[str], Optional[str], List[str]]:
    """
    موتور تطابق هوشمند و فازی نام رشته تایپ‌شده با مایند مپ دانشگاهی
    خروجی: (آیا پیدا شد؟، نام رسمی رشته، گروه اصلی، لیست پیشنهادات نزدیک در صورت عدم تطابق)
    """
    clean_query = query.strip().lower().replace("‌", " ")
    
    # 1. تطابق با کلمات کلیدی و اسامی مستعار (Aliases)
    for group_key, group_data in COMPREHENSIVE_ACADEMIC_TREE.items():
        aliases = group_data.get("aliases", {})
        for alias_k, canonical in aliases.items():
            if alias_k in clean_query or clean_query in alias_k:
                return True, canonical, group_key, []

    # 2. تطابق با نام‌های رسمی رشته‌ها
    matches = []
    for group_key, group_data in COMPREHENSIVE_ACADEMIC_TREE.items():
        for field in group_data["fields"]:
            field_clean = field.lower().replace("‌", " ")
            if clean_query in field_clean or any(word in field_clean for word in clean_query.split() if len(word) >= 3):
                matches.append((field, group_key))

    if matches:
        best_field, best_group = matches[0]
        return True, best_field, best_group, []

    # 3. در صورت نیافتن، تولید پیشنهادات نزدیک
    suggestions = []
    for g_data in COMPREHENSIVE_ACADEMIC_TREE.values():
        suggestions.extend(g_data["fields"][:2])

    return False, None, None, suggestions[:5]

def get_mbti_compatibility_score(type_a: str, type_b: str) -> float:
    if not type_a or not type_b:
        return 0.5
    type_a = type_a.upper().strip()
    type_b = type_b.upper().strip()
    if type_a == type_b:
        return 0.85

    golden_pairs = {
        ("INTJ", "ENFP"), ("ENFP", "INTJ"),
        ("INTP", "ENTJ"), ("ENTJ", "INTP"),
        ("INFJ", "ENTP"), ("ENTP", "INFJ"),
        ("INFP", "ENFJ"), ("ENFJ", "INFP"),
        ("ISTJ", "ESFP"), ("ESFP", "ISTJ"),
        ("ISFJ", "ESTP"), ("ESTP", "ISFJ"),
        ("ISTP", "ESTJ"), ("ESTJ", "ISTP"),
        ("ISFP", "ESFJ"), ("ESFJ", "ISFP"),
        ("INTJ", "ENTP"), ("ENTP", "INTJ"),
        ("INFJ", "ENFP"), ("ENFP", "INFJ")
    }
    if (type_a, type_b) in golden_pairs:
        return 0.98

    matches = sum(1 for a, b in zip(type_a, type_b) if a == b)
    if matches == 3:
        return 0.80
    elif matches == 2:
        return 0.65
    elif matches == 1:
        return 0.50
    return 0.40

def get_education_affinity(group_a: str, field_a: str, group_b: str, field_b: str) -> float:
    if not group_a or not group_b:
        return 0.5
    if field_a and field_b and field_a.strip().lower() == field_b.strip().lower():
        return 1.0
    if group_a == group_b:
        return 0.85
    return 0.55

# مدل‌های ارتباطی و فاصله
COMMUNICATION_MODES = {
    "in_person": "دیدار حضوری و منظم",
    "flexible": "منعطف (حضوری یا آنلاین بسته به شرایط)",
    "online_only": "ارتباط صرفاً آنلاین و چت",
    "long_distance": "رابطه از راه دور (Long-Distance)"
}

# مقاطع تحصیلی دانشگاهی
DEGREE_LEVELS = {
    "any": "🤷 مهم نیست / فرقی ندارد",
    "phd": "دکتری تخصصی (PhD)",
    "masters": "کارشناسی ارشد (فوق‌لیسانس)",
    "bachelors": "کارشناسی (لیسانس)",
    "associate": "کاردانی (فوق‌دیپلم)",
    "high_school": "دیپلم و پیش‌دانشگاهی",
    "dropout": "دانشجوی انصرافی",
    "academic_leave": "مرخصی تحصیلی"
}

# نوع دوره و دانشگاه
UNIVERSITY_TYPES = {
    "public_day": "دولتی روزانه",
    "public_night": "دولتی نوبت دوم (شبانه)",
    "autonomous": "پردیس خودگردان / بین‌الملل",
    "azad": "دانشگاه آزاد اسلامی",
    "non_profit": "دانشگاه غیرانتفاعی",
    "payam_noor": "دانشگاه پیام‌نور",
    "abroad": "دانشگاه‌های خارج از کشور"
}

# وضعیت نظام وظیفه
MILITARY_STATUSES = {
    "completed": "کارت پایان خدمت",
    "student_exemption": "معافیت تحصیلی",
    "permanent_exemption": "معافیت دائم (پزشکی/کفالت)",
    "serving": "در حال انجام خدمت",
    "eligible": "مشمول خدمت"
}

ALL_ACADEMIC_FIELDS = []
for g_data in COMPREHENSIVE_ACADEMIC_TREE.values():
    for f in g_data["fields"]:
        if f not in ALL_ACADEMIC_FIELDS:
            ALL_ACADEMIC_FIELDS.append(f)

EDUCATION_TAXONOMY = COMPREHENSIVE_ACADEMIC_TREE
