"""
ماژول تولید تصاویر محو (Blur) و کارت‌های گرافیکی مدرن
"""
import os
from typing import Optional
from PIL import Image, ImageDraw, ImageFilter

def create_blurred_avatar(
    input_path: Optional[str] = None,
    output_path: str = "blurred_avatar.png"
) -> str:
    width, height = 400, 400
    if input_path and os.path.exists(input_path):
        try:
            im = Image.open(input_path).convert("RGBA")
            im = im.resize((width, height))
            blurred = im.filter(ImageFilter.GaussianBlur(radius=22))
            blurred.save(output_path, "PNG")
            return output_path
        except Exception:
            pass

    base = Image.new("RGBA", (width, height), (30, 36, 56, 255))
    draw = ImageDraw.Draw(base)

    draw.ellipse([(60, 60), (340, 340)], fill=(99, 102, 241, 200))
    draw.ellipse([(120, 100), (280, 260)], fill=(236, 72, 153, 200))
    draw.ellipse([(140, 240), (260, 360)], fill=(16, 185, 129, 200))

    blurred = base.filter(ImageFilter.GaussianBlur(radius=30))
    draw_blur = ImageDraw.Draw(blurred)
    draw_blur.rectangle([(160, 170), (240, 240)], fill=(15, 23, 42, 180), outline=(255, 255, 255, 120), width=2)
    draw_blur.text((180, 195), "🔒", fill=(255, 255, 255, 255))

    blurred.save(output_path, "PNG")
    return output_path

def generate_profile_card(
    name: str = "سارا",
    age: int = 24,
    field: str = "مهندسی کامپیوتر",
    city: str = "تهران",
    mbti: str = "INTJ",
    mutual_score: int = 88,
    is_verified: bool = True,
    output_path: str = "sample_card.png"
) -> str:
    width, height = 800, 500
    img = Image.new("RGBA", (width, height), (18, 22, 36, 255))
    draw = ImageDraw.Draw(img)

    for i in range(4):
        draw.rounded_rectangle(
            [(10 + i, 10 + i), (width - 10 - i, height - 10 - i)],
            radius=28,
            outline=(100 + i * 20, 70 + i * 30, 220, 200 - i * 40),
            width=2
        )

    draw.rounded_rectangle([(16, 16), (width - 16, height - 16)], radius=24, fill=(24, 30, 48, 255))

    circle_cx, circle_cy, radius = 140, 160, 90
    draw.ellipse(
        [(circle_cx - radius, circle_cy - radius), (circle_cx + radius, circle_cy + radius)],
        fill=(30, 40, 68, 255),
        outline=(0, 230, 153, 255),
        width=6
    )

    draw.text((circle_cx - 45, circle_cy - 30), f"{mutual_score}%", fill=(0, 255, 170, 255))
    draw.text((circle_cx - 40, circle_cy + 15), "MATCH", fill=(160, 180, 210, 255))

    draw.text((320, 70), f"Name: {name}", fill=(255, 255, 255, 255))
    if is_verified:
        draw.text((320, 110), "[ Verified Identity ]", fill=(0, 210, 255, 255))

    draw.text((320, 160), f"Age: {age}  |  City: {city}", fill=(200, 210, 230, 255))
    draw.text((320, 210), f"Field: {field}", fill=(200, 210, 230, 255))
    draw.text((320, 260), f"Personality: {mbti} (Analyst)", fill=(240, 160, 255, 255))

    draw.rounded_rectangle([(40, 370), (width - 40, 460)], radius=16, fill=(16, 20, 32, 255))
    draw.text(
        (60, 395),
        "Top Synergy: Shared Intentions & High Cognitive Complementarity",
        fill=(140, 220, 180, 255)
    )
    draw.text(
        (60, 425),
        "Privacy: Identity and contact revealed only upon Mutual Interest.",
        fill=(130, 140, 160, 255)
    )

    img.save(output_path, "PNG")
    return output_path
