"""
موتور ریاضی تطبیق سازگاری، امتیازدهی دوطرفه و رتبه‌بندی کاندیداها
AbarMatch Reciprocal Compatibility Engine
"""
import math
from typing import Dict, List, Tuple, Any, Optional
from abarmatch.core.config import settings
from abarmatch.services.taxonomy import (
    get_mbti_compatibility_score,
    get_education_affinity
)

class CompatibilityResult:
    def __init__(
        self,
        candidate_user_id: int,
        score_my_perspective: float,       # رضایت من از کاندیدا (0 تا 100)
        score_their_perspective: float,    # رضایت کاندیدا از من (0 تا 100)
        mutual_score: float,               # سازگاری دوجانبه جریمه‌شده (0 تا 100)
        confidence: float,                 # سطح اطمینان محاسبات (0 تا 100)
        dimension_scores: Dict[str, float],# نمرات تفکیک شده ابعاد
        reasons: List[str],                # دلایل تطابق و نقاط قوت
        cautions: List[str]                # تفاوت‌ها و هشدارهای تطابق
    ):
        self.candidate_user_id = candidate_user_id
        self.score_my_perspective = round(score_my_perspective * 100, 1)
        self.score_their_perspective = round(score_their_perspective * 100, 1)
        self.mutual_score = round(mutual_score * 100, 1)
        self.confidence = round(confidence * 100, 1)
        self.dimension_scores = {k: round(v * 100, 1) for k, v in dimension_scores.items()}
        self.reasons = reasons
        self.cautions = cautions

    def to_dict(self) -> Dict[str, Any]:
        return {
            "candidate_user_id": self.candidate_user_id,
            "score_my_perspective": self.score_my_perspective,
            "score_their_perspective": self.score_their_perspective,
            "mutual_score": self.mutual_score,
            "confidence": self.confidence,
            "dimension_scores": self.dimension_scores,
            "reasons": self.reasons,
            "cautions": self.cautions
        }

class MatchingEngine:
    @staticmethod
    def calculate_age_score(target_age: Optional[int], min_pref: Optional[int], max_pref: Optional[int]) -> Tuple[float, bool]:
        """
        محاسبه نمره سن با تابع زوال سیگموئید نرم
        """
        if target_age is None:
            return 0.5, False # داده وجود ندارد (نه صفر، نه یک)
        
        min_age = min_pref or 18
        max_age = max_pref or 70

        if min_age <= target_age <= max_age:
            return 1.0, True
        
        # محاسبه فاصله انحراف از بازه
        delta = min_age - target_age if target_age < min_age else target_age - max_age
        # فرمول زوال نرم پیوسته: 1 / (1 + 0.15 * delta^2)
        # برای 1 سال اختلاف = 87٪، برای 2 سال = 62٪، برای 5 سال = 21٪
        decay = 1.0 / (1.0 + 0.15 * (delta ** 2))
        return max(0.05, round(decay, 4)), True

    @staticmethod
    def calculate_intentions_score(profile_intents_a: List[Any], profile_intents_b: List[Any]) -> Tuple[float, bool]:
        """
        محاسبه شباهت اهداف رابطه بر اساس ضریب همپوشانی ژاکارد وزن‌دار
        """
        if not profile_intents_a or not profile_intents_b:
            return 0.5, False

        def extract_map(intents: List[Any]) -> Dict[str, float]:
            res = {}
            for item in intents:
                if isinstance(item, dict):
                    name = item.get("intent")
                    p = item.get("priority", 1)
                    weight = 1.0 / max(1, p)
                    if name:
                        res[name] = weight
                elif isinstance(item, str):
                    res[item] = 1.0
            return res

        map_a = extract_map(profile_intents_a)
        map_b = extract_map(profile_intents_b)

        all_keys = set(map_a.keys()).union(set(map_b.keys()))
        if not all_keys:
            return 0.5, False

        intersection_sum = sum(min(map_a.get(k, 0.0), map_b.get(k, 0.0)) for k in all_keys)
        union_sum = sum(max(map_a.get(k, 0.0), map_b.get(k, 0.0)) for k in all_keys)

        if union_sum == 0:
            return 0.5, False

        return intersection_sum / union_sum, True

    @staticmethod
    def calculate_directional_score(
        evaluator_profile: Dict[str, Any],
        evaluator_pref: Dict[str, Any],
        candidate_profile: Dict[str, Any]
    ) -> Tuple[float, float, Dict[str, float], List[str], List[str]]:
        """
        محاسبه میزان رضایت کاربر evaluator از candidate: Score(evaluator -> candidate)
        خروجی: (امتیاز نهایی، وزن ارزیابی‌شده، امتیاز ابعاد، دلایل مثبت، هشدارها)
        """
        reasons = []
        cautions = []
        dim_scores = {}
        evaluated_weight_sum = 0.0
        weighted_score_sum = 0.0

        # استخراج و نرمال‌سازی اوزان ترجیحات
        user_weights = evaluator_pref.get("criteria_weights") or {}
        base_weights = dict(settings.DEFAULT_WEIGHTS)
        for k, v in user_weights.items():
            if k in base_weights and v > 0:
                base_weights[k] = float(v)

        total_weight = sum(base_weights.values())
        norm_weights = {k: v / total_weight for k, v in base_weights.items()}

        # 1. شرط جنسیت (Gender)
        cand_gender = candidate_profile.get("gender")
        pref_genders = evaluator_pref.get("preferred_genders") or []
        if pref_genders:
            if cand_gender:
                if cand_gender in pref_genders:
                    dim_scores["gender"] = 1.0
                    evaluated_weight_sum += 0.25
                    weighted_score_sum += 0.25 * 1.0
                else:
                    # عدم تطابق جنسیت وتوکننده است
                    return 0.0, 1.0, {"gender": 0.0}, [], ["عدم تطابق با جنسیت مورد جست‌وجو"]
            else:
                dim_scores["gender"] = 0.5

        # 2. معیار سن (Age)
        cand_age = candidate_profile.get("calculated_age")
        min_age = evaluator_pref.get("preferred_min_age")
        max_age = evaluator_pref.get("preferred_max_age")
        age_score, age_has_data = MatchingEngine.calculate_age_score(cand_age, min_age, max_age)
        w_age = norm_weights.get("age", 0.2)
        if age_has_data:
            evaluated_weight_sum += w_age
            weighted_score_sum += w_age * age_score
            dim_scores["age"] = age_score
            if age_score >= 0.95:
                reasons.append(f"سن کاملاً منطبق با بازه دلخواه ({cand_age} سال)")
            elif age_score < 0.6:
                cautions.append(f"تفاوت سنی فراتر از بازه انتخابی ({cand_age} سال)")

        # 3. معیار تحصیلات، رشته و مقطع دانشگاهی (Education & Degree)
        cand_group = candidate_profile.get("education_group")
        cand_field = candidate_profile.get("education_field")
        cand_degree = candidate_profile.get("degree_level")
        cand_uni_city = candidate_profile.get("university_city")
        pref_groups = evaluator_pref.get("preferred_education_groups") or []
        pref_fields = evaluator_pref.get("preferred_education_fields") or []
        pref_degrees = evaluator_pref.get("preferred_degree_levels") or []

        w_edu = norm_weights.get("education", 0.15)
        if cand_group or cand_field or cand_degree:
            edu_score = 0.5
            if pref_fields and cand_field and cand_field in pref_fields:
                rank_bonus = 1.0
                # بررسی اولویت ذهنی رشته
                ranked_pref = evaluator_pref.get("preferred_education_fields_ranked") or []
                if ranked_pref:
                    for item in ranked_pref:
                        if item.get("field") == cand_field:
                            # اولویت بالاتر = امتیاز کامل‌تر
                            rank_bonus = max(0.85, 1.0 - (item.get("rank", 1) - 1) * 0.05)
                edu_score = rank_bonus
                reasons.append(f"رشته تحصیلی در اولویت‌های انتخابی شما: {cand_field}")
            elif pref_groups and cand_group and cand_group in pref_groups:
                edu_score = 0.85
                reasons.append(f"حوزه تحصیلی مشترک و مورد علاقه: {cand_group}")
            else:
                my_group = evaluator_profile.get("education_group")
                my_field = evaluator_profile.get("education_field")
                edu_score = get_education_affinity(my_group, my_field, cand_group, cand_field)

            # بونوس مقطع تحصیلی در صورت تطابق
            if pref_degrees and cand_degree and cand_degree in pref_degrees:
                edu_score = min(1.0, edu_score + 0.10)
                reasons.append(f"مقطع تحصیلی مطلوب: {cand_degree}")

            evaluated_weight_sum += w_edu
            weighted_score_sum += w_edu * edu_score
            dim_scores["education"] = edu_score

        # 4. معیار شخصیت MBTI
        cand_mbti = candidate_profile.get("mbti")
        pref_mbtis = evaluator_pref.get("preferred_mbti_types") or []
        my_mbti = evaluator_profile.get("mbti")
        w_mbti = norm_weights.get("mbti", 0.15)

        if cand_mbti:
            if pref_mbtis and cand_mbti in pref_mbtis:
                mbti_score = 1.0
                reasons.append(f"تیپ شخصیتی {cand_mbti} دقیقاً در اولویت‌های شما قرار دارد")
            else:
                mbti_score = get_mbti_compatibility_score(my_mbti, cand_mbti)
                if mbti_score >= 0.85:
                    reasons.append(f"هم‌افزایی عالی کارکردهای شناختی روانشناسی ({my_mbti} با {cand_mbti})")

            evaluated_weight_sum += w_mbti
            weighted_score_sum += w_mbti * mbti_score
            dim_scores["mbti"] = mbti_score

        # 5. جهت‌گیری شخصیتی (درون‌گرا / برون‌گرا)
        cand_orient = candidate_profile.get("personality_orientation")
        pref_orients = evaluator_pref.get("preferred_orientations") or []
        w_orient = norm_weights.get("orientation", 0.10)
        if cand_orient:
            orient_score = 1.0 if (pref_orients and cand_orient in pref_orients) else 0.8
            evaluated_weight_sum += w_orient
            weighted_score_sum += w_orient * orient_score
            dim_scores["orientation"] = orient_score

        # 6. جغرافیا، شهر سکونت، اصالت و شهر دانشگاه
        cand_city = candidate_profile.get("city")
        cand_origin = candidate_profile.get("origin_city")
        cand_uni_city = candidate_profile.get("university_city")
        pref_cities = evaluator_pref.get("preferred_cities") or []
        pref_origins = evaluator_pref.get("preferred_origin_cities") or []
        my_city = evaluator_profile.get("city")
        my_origin = evaluator_profile.get("origin_city")
        w_loc = norm_weights.get("location", 0.15)

        if cand_city or cand_origin or cand_uni_city:
            loc_score = 0.5
            if cand_city and (cand_city == my_city or (pref_cities and cand_city in pref_cities)):
                loc_score = 1.0
                reasons.append(f"هم‌شهری و سکونت در {cand_city}")
            elif my_origin and cand_origin and my_origin == cand_origin:
                loc_score = 0.90
                reasons.append(f"اصالت و زادگاه مشترک: {my_origin}")
            elif cand_uni_city and my_city and cand_uni_city == my_city:
                loc_score = 0.85
                reasons.append(f"محل تحصیل در شهر شما: {cand_uni_city}")
            else:
                my_comm = evaluator_profile.get("communication_distance")
                if my_comm in ["long_distance", "online_only", "flexible"]:
                    loc_score = 0.70
                else:
                    loc_score = 0.35
                    cautions.append(f"فاصله مکانی و سکونت در {cand_city or 'شهر دیگر'}")
            evaluated_weight_sum += w_loc
            weighted_score_sum += w_loc * loc_score
            dim_scores["location"] = loc_score

        # 7. اهداف رابطه (Relationship Intentions)
        cand_intents = candidate_profile.get("relationship_intentions") or []
        my_intents = evaluator_profile.get("relationship_intentions") or []
        pref_intents = evaluator_pref.get("preferred_intentions") or []
        w_intent = norm_weights.get("relationship_intent", 0.20)

        effective_eval_intents = pref_intents if pref_intents else my_intents
        intent_score, intent_has_data = MatchingEngine.calculate_intentions_score(effective_eval_intents, cand_intents)
        if intent_has_data:
            evaluated_weight_sum += w_intent
            weighted_score_sum += w_intent * intent_score
            dim_scores["relationship_intent"] = intent_score
            if intent_score >= 0.75:
                reasons.append("هم‌پوشانی بسیار بالا در اهداف و نیت ارتباطی")
            elif intent_score < 0.35:
                cautions.append("تفاوت در اولویت‌ها یا نوع ارتباط مورد نظر")

        # محاسبه نمره نهایی نرمال‌شده
        if evaluated_weight_sum > 0:
            final_directional_score = weighted_score_sum / evaluated_weight_sum
        else:
            final_directional_score = 0.5

        return final_directional_score, evaluated_weight_sum, dim_scores, reasons, cautions

    @classmethod
    def evaluate_match(
        cls,
        user_a_profile: Dict[str, Any],
        user_a_pref: Dict[str, Any],
        user_b_profile: Dict[str, Any],
        user_b_pref: Dict[str, Any],
        candidate_id: int
    ) -> CompatibilityResult:
        """
        محاسبه جامع سازگاری دوجانبه متقابل بین دو کاربر
        """
        # نمره رضایت A از B
        score_a_to_b, weight_a, dim_a, reasons_a, cautions_a = cls.calculate_directional_score(
            user_a_profile, user_a_pref, user_b_profile
        )

        # نمره رضایت B از A
        score_b_to_a, weight_b, dim_b, reasons_b, cautions_b = cls.calculate_directional_score(
            user_b_profile, user_b_pref, user_a_profile
        )

        # اگر یکی از دو طرف نمره صفر مطلق آورده باشد (مثلاً فیلتر سخت جنسیت)
        if score_a_to_b <= 0.01 or score_b_to_a <= 0.01:
            return CompatibilityResult(
                candidate_user_id=candidate_id,
                score_my_perspective=score_a_to_b,
                score_their_perspective=score_b_to_a,
                mutual_score=0.0,
                confidence=0.9,
                dimension_scores=dim_a,
                reasons=[],
                cautions=["عدم تطابق با شرایط اساسی"]
            )

        # میانگین هارمونیک برای تضمین رضایت هر دو طرف
        harmonic_mean = (2.0 * score_a_to_b * score_b_to_a) / (score_a_to_b + score_b_to_a + 1e-9)

        # جریمه عدم‌تقارن برای اولویت دادن به جفت‌های متوازن
        asymmetry = abs(score_a_to_b - score_b_to_a)
        penalty = 1.0 - (settings.ASYMMETRY_PENALTY_LAMBDA * asymmetry)
        mutual_score = max(0.0, harmonic_mean * penalty)

        # محاسبه ضریب اطمینان (Confidence) بر اساس حجم داده‌های دارای پاسخ
        confidence = math.sqrt(weight_a * weight_b)

        # ادغام دلایل مثبت
        all_reasons = reasons_a[:3]
        all_cautions = cautions_a[:2]

        return CompatibilityResult(
            candidate_user_id=candidate_id,
            score_my_perspective=score_a_to_b,
            score_their_perspective=score_b_to_a,
            mutual_score=mutual_score,
            confidence=confidence,
            dimension_scores=dim_a,
            reasons=all_reasons,
            cautions=all_cautions
        )
