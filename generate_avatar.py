import os
import math
import random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

def create_abarmatch_avatar(output_path="abarmatch_avatar.png", size=1024):
    # 1. Base dark cosmic canvas
    img = Image.new("RGBA", (size, size), (6, 7, 19, 255))
    draw = ImageDraw.Draw(img)

    # 2. Smooth Radial Background Gradient
    center_x, center_y = size // 2, size // 2 - 20
    max_radius = size * 0.72

    # Draw gradient circles from outside to inside
    steps = 140
    for i in range(steps, 0, -1):
        r = max_radius * (i / steps)
        factor = i / steps
        # Color transition from dark outer to vibrant rich indigo/magenta center
        r_c = int(6 + (28 - 6) * (1 - factor)**1.5)
        g_c = int(7 + (12 - 7) * (1 - factor)**1.5)
        b_c = int(19 + (58 - 19) * (1 - factor)**1.5)
        draw.ellipse(
            [center_x - r, center_y - r, center_x + r, center_y + r],
            fill=(r_c, g_c, b_c, 255)
        )

    # 3. Soft ambient ambient glow layer (Magenta & Cyan clouds)
    glow_layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow_layer)

    # Left ambient glow (Cyan / Electric Blue)
    glow_draw.ellipse(
        [center_x - 320, center_y - 200, center_x + 80, center_y + 200],
        fill=(0, 242, 254, 45)
    )
    # Right ambient glow (Neon Magenta / Pink)
    glow_draw.ellipse(
        [center_x - 80, center_y - 200, center_x + 320, center_y + 200],
        fill=(255, 46, 147, 45)
    )
    # Center core purple glow
    glow_draw.ellipse(
        [center_x - 180, center_y - 180, center_x + 180, center_y + 180],
        fill=(140, 40, 255, 55)
    )
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(85))
    img = Image.alpha_composite(img, glow_layer)

    # 4. Circular Outer HUD Ring (Telegram avatar boundary indicator & luxury ring)
    ring_layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ring_draw = ImageDraw.Draw(ring_layer)
    avatar_radius = int(size * 0.46)  # Fits nicely inside Telegram circle
    
    # Outer subtle ring
    ring_draw.ellipse(
        [center_x - avatar_radius, center_y - avatar_radius, center_x + avatar_radius, center_y + avatar_radius],
        outline=(255, 255, 255, 25),
        width=2
    )
    # Dashed/tick circular decorative elements
    num_ticks = 48
    for i in range(num_ticks):
        angle = (2 * math.pi / num_ticks) * i
        r1 = avatar_radius - 8
        r2 = avatar_radius - (14 if i % 4 == 0 else 10)
        x1 = center_x + r1 * math.cos(angle)
        y1 = center_y + r1 * math.sin(angle)
        x2 = center_x + r2 * math.cos(angle)
        y2 = center_y + r2 * math.sin(angle)
        alpha = 70 if i % 4 == 0 else 28
        color = (0, 242, 254, alpha) if math.cos(angle) < 0 else (255, 46, 147, alpha)
        ring_draw.line([(x1, y1), (x2, y2)], fill=color, width=2)

    # 5. Connected Synapse / Constellation Dots
    random.seed(42)
    dots = []
    for _ in range(36):
        rand_angle = random.uniform(0, 2 * math.pi)
        rand_dist = random.uniform(80, avatar_radius - 30)
        dx = center_x + rand_dist * math.cos(rand_angle)
        dy = center_y + rand_dist * math.sin(rand_angle)
        size_dot = random.choice([2, 3, 4, 5])
        brightness = random.randint(70, 200)
        ring_draw.ellipse([dx - size_dot, dy - size_dot, dx + size_dot, dy + size_dot], fill=(255, 255, 255, brightness))
        dots.append((dx, dy))

    # Connect some nearby stars with delicate constellation lines
    for i in range(len(dots)):
        for j in range(i + 1, len(dots)):
            dist = math.hypot(dots[i][0] - dots[j][0], dots[i][1] - dots[j][1])
            if dist < 95:
                ring_draw.line([dots[i], dots[j]], fill=(180, 200, 255, int(25 * (1 - dist / 95))), width=1)

    img = Image.alpha_composite(img, ring_layer)

    # 6. Central Iconic Logo: Neon Interlocking Dual Hearts / Infinity Mind Match
    # We create high-res glow layers + sharp core lines
    def draw_heart(d, cx, cy, scale, fill_col, outline_col, width):
        # Parametric heart curve
        points = []
        for t_step in range(0, 360, 2):
            t = math.radians(t_step)
            # Standard smooth heart equation: x = 16 sin^3(t), y = 13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t)
            hx = 16 * (math.sin(t) ** 3)
            hy = -(13 * math.cos(t) - 5 * math.cos(2*t) - 2 * math.cos(3*t) - math.cos(4*t))
            points.append((cx + hx * scale, cy + hy * scale))
        if fill_col:
            d.polygon(points, fill=fill_col)
        if outline_col and width > 0:
            d.line(points + [points[0]], fill=outline_col, width=width, joint="curve")

    # Layer for the glowing neon emblem
    neon_glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    glow_d = ImageDraw.Draw(neon_glow)

    # Left Heart (Cyan - Cognitive Logic)
    heart_scale = 10.8
    offset_x = 48
    offset_y = -35

    # Multi-pass heavy blur for neon bloom
    for w, a in [(32, 25), (20, 50), (12, 90), (6, 160)]:
        # Left Glow
        draw_heart(glow_d, center_x - offset_x, center_y + offset_y, heart_scale, None, (0, 242, 254, a), w)
        # Right Glow (Magenta - Emotional Affinity)
        draw_heart(glow_d, center_x + offset_x, center_y + offset_y, heart_scale, None, (255, 46, 147, a), w)

    # Center intersection bloom
    glow_d.ellipse([center_x - 70, center_y + offset_y - 70, center_x + 70, center_y + offset_y + 70], fill=(220, 100, 255, 80))

    blurred_glow = neon_glow.filter(ImageFilter.GaussianBlur(16))
    img = Image.alpha_composite(img, blurred_glow)

    # Sharp core lines for the neon tubes
    sharp_layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sharp_d = ImageDraw.Draw(sharp_layer)

    # Core Neon stroke - Left (Cyan)
    draw_heart(sharp_d, center_x - offset_x, center_y + offset_y, heart_scale, (0, 242, 254, 25), (0, 242, 254, 230), 5)
    # Core Neon stroke - Right (Magenta)
    draw_heart(sharp_d, center_x + offset_x, center_y + offset_y, heart_scale, (255, 46, 147, 25), (255, 46, 147, 230), 5)

    # Pure White Inner Hot Core
    draw_heart(sharp_d, center_x - offset_x, center_y + offset_y, heart_scale, None, (255, 255, 255, 220), 2)
    draw_heart(sharp_d, center_x + offset_x, center_y + offset_y, heart_scale, None, (255, 255, 255, 220), 2)

    # Add a glowing spark/star at the central intersection point
    spark_y = center_y + offset_y - 28
    for r_s, alpha_s in [(24, 60), (14, 140), (6, 255)]:
        sharp_d.ellipse([center_x - r_s, spark_y - r_s, center_x + r_s, spark_y + r_s], fill=(255, 255, 255, alpha_s))

    # Spark 4-pointed diamond star
    star_len = 38
    sharp_d.line([(center_x - star_len, spark_y), (center_x + star_len, spark_y)], fill=(255, 255, 255, 230), width=2)
    sharp_d.line([(center_x, spark_y - star_len), (center_x, spark_y + star_len)], fill=(255, 255, 255, 230), width=2)

    img = Image.alpha_composite(img, sharp_layer)

    # 7. Typography Branding: ABARMATCH
    text_layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    text_d = ImageDraw.Draw(text_layer)

    # Load system font
    font_bold = None
    font_sub = None
    possible_fonts = [
        "C:\\Windows\\Fonts\\segoeuib.ttf",
        "C:\\Windows\\Fonts\\arialbd.ttf",
        "C:\\Windows\\Fonts\\calibrib.ttf",
        "arial.ttf"
    ]
    for p_font in possible_fonts:
        if os.path.exists(p_font):
            try:
                font_bold = ImageFont.truetype(p_font, 62)
                font_sub = ImageFont.truetype(p_font.replace("bd.ttf", ".ttf").replace("b.ttf", ".ttf"), 20)
                break
            except Exception:
                pass
    if not font_bold:
        font_bold = ImageFont.load_default()
        font_sub = ImageFont.load_default()

    brand_text = "A B A R M A T C H"
    sub_text = "AI COGNITIVE MATCHING"

    # Draw Brand Title with soft glow
    tb = text_d.textbbox((0, 0), brand_text, font=font_bold)
    text_w = tb[2] - tb[0]
    tx = (size - text_w) // 2
    ty = size - 265

    # Glow behind title
    for ox in [-2, 0, 2]:
        for oy in [-2, 0, 2]:
            text_d.text((tx + ox, ty + oy), brand_text, font=font_bold, fill=(140, 50, 255, 90))
    text_d.text((tx, ty), brand_text, font=font_bold, fill=(255, 255, 255, 250))

    # Gradient accent line under title
    line_y = ty + 75
    line_half = 140
    for x in range(center_x - line_half, center_x + line_half):
        factor = (x - (center_x - line_half)) / (2 * line_half)
        # Gradient from Cyan to Magenta
        r_l = int(0 + 255 * factor)
        g_l = int(242 - 196 * factor)
        b_l = int(254 - 107 * factor)
        alpha_l = int(220 * math.sin(factor * math.pi))
        text_d.line([(x, line_y), (x, line_y + 2)], fill=(r_l, g_l, b_l, alpha_l))

    # Center dot under line
    text_d.ellipse([center_x - 3, line_y - 2, center_x + 3, line_y + 4], fill=(255, 255, 255, 240))

    # Subtitle
    sb = text_d.textbbox((0, 0), sub_text, font=font_sub)
    sub_w = sb[2] - sb[0]
    sx = (size - sub_w) // 2
    sy = line_y + 16
    text_d.text((sx, sy), sub_text, font=font_sub, fill=(185, 205, 235, 190))

    img = Image.alpha_composite(img, text_layer)

    # 8. Convert to RGB and save with max quality
    final_img = img.convert("RGB")
    final_img.save(output_path, "PNG", quality=100)
    print(f"Avatar successfully generated at: {output_path}")
    return output_path

if __name__ == "__main__":
    create_abarmatch_avatar("abarmatch_avatar.png", 1024)
