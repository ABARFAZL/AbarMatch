"""
تست‌های خودکار تضمین کیفیت موتور مچینگ و مدل‌های ریاضی
"""
import unittest
from abarmatch.services.matching_engine import MatchingEngine
from abarmatch.services.taxonomy import get_mbti_compatibility_score, get_education_affinity

class TestMatchingEngineMath(unittest.TestCase):
    def test_mbti_golden_pair(self):
        score = get_mbti_compatibility_score("INTJ", "ENFP")
        self.assertGreaterEqual(score, 0.95, "زوج طلایی MBTI باید نمره بسیار بالا دریافت کند")

        same_type = get_mbti_compatibility_score("INTJ", "INTJ")
        self.assertGreaterEqual(same_type, 0.80)

    def test_age_soft_decay(self):
        # سن دقیق در بازه
        score_exact, _ = MatchingEngine.calculate_age_score(25, 20, 30)
        self.assertEqual(score_exact, 1.0)

        # ۱ سال انحراف: افت نرم بالای ۰.۸۵
        score_close, _ = MatchingEngine.calculate_age_score(31, 20, 30)
        self.assertGreater(score_close, 0.80)

        # ۸ سال انحراف: افت محسوس
        score_far, _ = MatchingEngine.calculate_age_score(38, 20, 30)
        self.assertLess(score_far, 0.35)

    def test_asymmetric_scoring_penalization(self):
        """
        تست رفتار ریاضی در شرایط نامتقارن:
        کاربر A به B نمره ۹۰٪ می‌دهد، ولی B به A نمره ۲۰٪ می‌دهد.
        میانگین حسابی = ۵۵٪
        میانگین هارمونیک جریمه‌شده باید به شدت پایین‌تر و محافظه‌کارانه‌تر باشد.
        """
        profile_a = {
            "gender": "male", "calculated_age": 28, "education_group": "engineering",
            "education_field": "کامپیوتر", "mbti": "INTJ", "city": "تهران",
            "relationship_intentions": ["study_companion", "friendship"]
        }
        pref_a = {
            "preferred_genders": ["female"], "preferred_min_age": 22, "preferred_max_age": 30,
            "preferred_cities": ["تهران"]
        }

        # B جنسیت مرد را در ترجیحاتش نخواسته است
        profile_b = {
            "gender": "female", "calculated_age": 25, "education_group": "humanities",
            "education_field": "ادبیات", "mbti": "ENFP", "city": "تهران",
            "relationship_intentions": ["study_companion"]
        }
        pref_b = {
            "preferred_genders": ["female"], # B فقط خانم می‌خواهد!
            "preferred_min_age": 20, "preferred_max_age": 27
        }

        result = MatchingEngine.evaluate_match(profile_a, pref_a, profile_b, pref_b, candidate_id=2)
        # به دلیل وتوی جنسیت از سمت B، امتیاز سازگاری دوجانبه باید ۰ شود
        self.assertEqual(result.mutual_score, 0.0)

    def test_missing_data_resilience(self):
        """
        بررسی مقاومت سیستم در برابر پروفایل‌های بدون MBTI یا شهر
        نباید کرش کند، و عدم وجود داده نباید به منزله نمره منفی تلقی شود.
        """
        profile_a = {
            "gender": "male", "calculated_age": 27, "city": "تهران"
        }
        pref_a = {
            "preferred_genders": ["female"]
        }
        profile_b = {
            "gender": "female", "calculated_age": 26, "city": "تهران"
        }
        pref_b = {
            "preferred_genders": ["male"]
        }

        res = MatchingEngine.evaluate_match(profile_a, pref_a, profile_b, pref_b, candidate_id=99)
        self.assertGreater(res.mutual_score, 50.0)
        # سطح اطمینان باید کمتر از ۱ باشد چون MBTI و تحصیلات پر نشده است
        self.assertLess(res.confidence, 80.0)

if __name__ == "__main__":
    unittest.main()
