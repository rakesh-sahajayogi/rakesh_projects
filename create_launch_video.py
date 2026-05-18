"""
Generates a launch video (MP4) for the Grocery Price Comparison website.
Output: launch_video.mp4  (1280x720, 30 fps, ~40 seconds)
"""

import os
import math
import struct
import zlib
from PIL import Image, ImageDraw, ImageFont

# ── Constants ────────────────────────────────────────────────────────────────
W, H = 1280, 720
FPS = 30
FONT_REG  = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
OUT_DIR   = "/tmp/launch_frames"
OUT_VIDEO = "/home/user/rakesh_projects/launch_video.mp4"

# Brand colours
BG_DARK   = (15,  20,  40)
BG_GRAD1  = (20,  30,  70)
BG_GRAD2  = (10,  15,  35)
GREEN     = (52, 199, 89)
YELLOW    = (255, 204, 0)
RED       = (255, 59, 48)
BLUE      = (0, 122, 255)
WHITE     = (255, 255, 255)
GREY      = (160, 170, 190)
ALDI_CLR  = (0,   100, 180)
COLES_CLR = (220,  30,  30)
WOOL_CLR  = (0,   140,  60)

os.makedirs(OUT_DIR, exist_ok=True)


# ── Helpers ──────────────────────────────────────────────────────────────────
def font(size, bold=False):
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size)


def lerp(a, b, t):
    return a + (b - a) * t


def ease_out(t):
    return 1 - (1 - t) ** 3


def ease_in_out(t):
    return t * t * (3 - 2 * t)


def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def alpha_blend(base, overlay, alpha):
    """Blend a solid colour onto a PIL image at given alpha (0-1)."""
    r, g, b = overlay
    overlay_img = Image.new("RGBA", base.size, (r, g, b, int(alpha * 255)))
    base_rgba = base.convert("RGBA")
    merged = Image.alpha_composite(base_rgba, overlay_img)
    return merged.convert("RGB")


def gradient_bg(w, h, c1, c2):
    img = Image.new("RGB", (w, h))
    draw = ImageDraw.Draw(img)
    for y in range(h):
        t = y / h
        r = int(lerp(c1[0], c2[0], t))
        g = int(lerp(c1[1], c2[1], t))
        b = int(lerp(c1[2], c2[2], t))
        draw.line([(0, y), (w, y)], fill=(r, g, b))
    return img


def draw_centered_text(draw, text, y, fnt, color=WHITE, shadow=True):
    bbox = draw.textbbox((0, 0), text, font=fnt)
    tw = bbox[2] - bbox[0]
    x = (W - tw) // 2
    if shadow:
        draw.text((x + 3, y + 3), text, font=fnt, fill=(0, 0, 0, 120))
    draw.text((x, y), text, font=fnt, fill=color)
    return tw


def draw_store_badge(draw, label, color, cx, cy, w=200, h=60, alpha=1.0):
    a = int(alpha * 255)
    x0, y0 = cx - w // 2, cy - h // 2
    x1, y1 = cx + w // 2, cy + h // 2
    draw.rounded_rectangle([x0, y0, x1, y1], radius=12, fill=(*color, a))
    fnt = font(26, bold=True)
    bbox = draw.textbbox((0, 0), label, font=fnt)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    draw.text((cx - tw // 2, cy - th // 2 - 2), label, font=fnt, fill=(255, 255, 255, a))


def draw_price_card(draw, name, prices, cx, cy, highlight_idx, alpha=1.0):
    cw, ch = 340, 180
    x0, y0 = cx - cw // 2, cy - ch // 2
    a = int(alpha * 255)
    draw.rounded_rectangle([x0, y0, x0 + cw, y0 + ch], radius=14,
                            fill=(30, 40, 70, a), outline=(60, 80, 120, a), width=2)
    # product name
    nfnt = font(20, bold=True)
    nb = draw.textbbox((0, 0), name, font=nfnt)
    draw.text((cx - (nb[2] - nb[0]) // 2, y0 + 12), name, font=nfnt,
              fill=(255, 255, 255, a))
    stores = [("Aldi",  prices[0], ALDI_CLR),
              ("Coles", prices[1], COLES_CLR),
              ("Woolies", prices[2], WOOL_CLR)]
    row_h = 36
    row_y = y0 + 50
    pfnt = font(18)
    for i, (store, price, clr) in enumerate(stores):
        highlight = (i == highlight_idx)
        row_color = (*clr, a) if highlight else (50, 60, 85, a)
        rx0, rx1 = x0 + 8, x0 + cw - 8
        draw.rounded_rectangle([rx0, row_y, rx1, row_y + row_h - 4],
                                radius=8, fill=row_color)
        sb = draw.textbbox((0, 0), store, font=pfnt)
        draw.text((rx0 + 12, row_y + (row_h - 4 - (sb[3] - sb[1])) // 2),
                  store, font=pfnt, fill=(255, 255, 255, a))
        ps = f"${price:.2f}"
        pb = draw.textbbox((0, 0), ps, font=pfnt)
        draw.text((rx1 - (pb[2] - pb[0]) - 12, row_y + (row_h - 4 - (pb[3] - pb[1])) // 2),
                  ps, font=pfnt, fill=(255, 255, 255, a))
        if highlight:
            tag = "BEST"
            tf = font(12, bold=True)
            tb = draw.textbbox((0, 0), tag, font=tf)
            tx = rx1 - (tb[2] - tb[0]) - 50
            draw.rounded_rectangle([tx - 6, row_y + 4, tx + (tb[2] - tb[0]) + 6,
                                     row_y + row_h - 10], radius=6,
                                    fill=(255, 220, 0, a))
            draw.text((tx, row_y + 6), tag, font=tf, fill=(0, 0, 0, a))
        row_y += row_h


def draw_star(draw, cx, cy, r, fill):
    pts = []
    for i in range(10):
        angle = math.pi / 5 * i - math.pi / 2
        radius = r if i % 2 == 0 else r * 0.45
        pts.append((cx + radius * math.cos(angle), cy + radius * math.sin(angle)))
    draw.polygon(pts, fill=fill)


# ── Frame builders ────────────────────────────────────────────────────────────

def make_bg(t_global):
    """Subtle animated gradient background."""
    shift = math.sin(t_global * 0.4) * 0.15
    c1 = tuple(int(lerp(BG_DARK[i], BG_GRAD1[i], 0.5 + shift)) for i in range(3))
    c2 = tuple(int(lerp(BG_DARK[i], BG_GRAD2[i], 0.5 - shift)) for i in range(3))
    return gradient_bg(W, H, c1, c2)


def draw_particles(draw, t):
    """Small floating dots for visual depth."""
    seed_pts = [
        (150, 120), (400, 80), (700, 150), (1000, 100), (1150, 200),
        (80, 400), (250, 580), (600, 620), (900, 560), (1200, 450),
        (320, 300), (860, 350), (1050, 580), (500, 200), (750, 500),
    ]
    for i, (bx, by) in enumerate(seed_pts):
        phase = i * 0.7
        px = bx + math.sin(t * 0.5 + phase) * 18
        py = by + math.cos(t * 0.4 + phase * 1.3) * 14
        alpha = int(40 + 25 * math.sin(t * 0.8 + phase))
        r = 2 + (i % 3)
        draw.ellipse([px - r, py - r, px + r, py + r], fill=(255, 255, 255, alpha))


# ── Scene 1: Intro / Title (0-8s, 240 frames) ────────────────────────────────
def scene_intro(frame_idx):
    total = 240
    t = frame_idx / FPS
    img = make_bg(t)
    draw = ImageDraw.Draw(img, "RGBA")
    draw_particles(draw, t)

    # Cart icon glow
    glow_r = 80 + 10 * math.sin(t * 2)
    for rr in range(int(glow_r), 0, -8):
        ga = int(15 * (rr / glow_r))
        draw.ellipse([W // 2 - rr, 160 - rr, W // 2 + rr, 160 + rr],
                     fill=(52, 199, 89, ga))

    # Cart emoji text
    cart_fnt = font(72, bold=True)
    cart_prog = clamp((frame_idx - 15) / 30)
    cart_alpha = ease_out(cart_prog)
    cart_y = int(lerp(100, 110, ease_out(cart_prog)))
    if cart_alpha > 0:
        draw.text((W // 2 - 44, cart_y), "🛒", font=cart_fnt,
                  fill=(255, 255, 255, int(cart_alpha * 255)))

    # Main title
    title = "Grocery Price Comparison"
    title_fnt = font(58, bold=True)
    prog = clamp((frame_idx - 25) / 40)
    alpha = ease_out(prog)
    off_y = int(lerp(30, 0, ease_out(prog)))
    if alpha > 0:
        b = draw.textbbox((0, 0), title, font=title_fnt)
        tw = b[2] - b[0]
        tx = (W - tw) // 2
        ty = 210 + off_y
        draw.text((tx + 3, ty + 3), title, font=title_fnt, fill=(0, 0, 0, int(alpha * 100)))
        draw.text((tx, ty), title, font=title_fnt, fill=(255, 255, 255, int(alpha * 255)))

    # Tagline
    tag = "Find the cheapest prices across Aldi, Coles & Woolworths"
    tag_fnt = font(26)
    prog2 = clamp((frame_idx - 50) / 40)
    alpha2 = ease_out(prog2)
    if alpha2 > 0:
        b2 = draw.textbbox((0, 0), tag, font=tag_fnt)
        tw2 = b2[2] - b2[0]
        draw.text(((W - tw2) // 2 + 2, 292), tag, font=tag_fnt,
                  fill=(0, 0, 0, int(alpha2 * 80)))
        draw.text(((W - tw2) // 2, 290), tag, font=tag_fnt,
                  fill=(200, 220, 255, int(alpha2 * 255)))

    # Divider line
    prog3 = clamp((frame_idx - 70) / 50)
    lw = int(ease_out(prog3) * 500)
    if lw > 0:
        draw.rectangle([W // 2 - lw // 2, 340, W // 2 + lw // 2, 342],
                       fill=(52, 199, 89, 200))

    # Store badges
    badge_data = [("Aldi",     ALDI_CLR,  W // 2 - 380),
                  ("Coles",    COLES_CLR, W // 2 - 180),
                  ("Woolworths", WOOL_CLR, W // 2 + 90)]
    for i, (label, clr, bx) in enumerate(badge_data):
        prog4 = clamp((frame_idx - 90 - i * 15) / 35)
        ba = ease_out(prog4)
        if ba > 0:
            bw = 220 if label == "Woolworths" else 160
            draw_store_badge(draw, label, clr, bx + bw // 2, 410, w=bw, h=58, alpha=ba)

    # Bottom pulse line
    pulse = 0.5 + 0.5 * math.sin(t * 3)
    prog5 = clamp((frame_idx - 120) / 40)
    if prog5 > 0:
        for i in range(W):
            wave_y = int(530 + 6 * math.sin(i * 0.025 + t * 2))
            a_wave = int(ease_out(prog5) * (120 + 60 * pulse))
            draw.point((i, wave_y), fill=(52, 199, 89, a_wave))

    # "LAUNCHING NOW" banner
    prog6 = clamp((frame_idx - 155) / 35)
    if prog6 > 0:
        banner_a = ease_out(prog6)
        flash = 0.85 + 0.15 * math.sin(t * 6)
        bfnt = font(42, bold=True)
        bb = draw.textbbox((0, 0), "LAUNCHING NOW", font=bfnt)
        bw = bb[2] - bb[0]
        bx = (W - bw) // 2
        draw.rounded_rectangle([bx - 20, 570, bx + bw + 20, 630], radius=14,
                                fill=(52, 199, 89, int(banner_a * flash * 230)))
        draw.text((bx + 2, 576), "LAUNCHING NOW", font=bfnt,
                  fill=(0, 0, 0, int(banner_a * 160)))
        draw.text((bx, 574), "LAUNCHING NOW", font=bfnt,
                  fill=(255, 255, 255, int(banner_a * 255)))

    return img


# ── Scene 2: Feature – Search (8-16s, frames 240-480) ─────────────────────────
def scene_search(frame_idx):
    local = frame_idx  # 0-239
    t = (240 + local) / FPS
    img = make_bg(t)
    draw = ImageDraw.Draw(img, "RGBA")
    draw_particles(draw, t)

    # Section header
    hdr = "🔍  Smart Search"
    prog = clamp(local / 30)
    alpha = ease_out(prog)
    hfnt = font(46, bold=True)
    hb = draw.textbbox((0, 0), hdr, font=hfnt)
    draw.text(((W - (hb[2] - hb[0])) // 2, 60), hdr, font=hfnt,
              fill=(255, 255, 255, int(alpha * 255)))

    # Search bar mockup
    bar_prog = clamp((local - 25) / 40)
    bar_alpha = ease_out(bar_prog)
    if bar_alpha > 0:
        bx0, bx1 = W // 2 - 380, W // 2 + 380
        by0, by1 = 160, 210
        draw.rounded_rectangle([bx0, by0, bx1, by1], radius=12,
                                fill=(30, 40, 70, int(bar_alpha * 230)),
                                outline=(80, 120, 200, int(bar_alpha * 200)), width=2)
        sfnt = font(24)
        # Typewriter effect
        query = "milk"
        chars = max(0, int((local - 45) / 8))
        typed = query[:chars]
        cursor = "|" if (local // 15) % 2 == 0 else ""
        draw.text((bx0 + 20, by0 + 12), typed + cursor, font=sfnt,
                  fill=(255, 255, 255, int(bar_alpha * 255)))

    # Results cards appearing
    products = [
        ("Full Cream Milk 2L", [2.49, 3.10, 2.89], 0),
        ("Skim Milk 1L",        [1.89, 2.50, 2.30], 0),
        ("Lactose-Free Milk",   [3.99, 5.20, 4.80], 0),
    ]
    for i, (name, prices, hi) in enumerate(products):
        card_prog = clamp((local - 70 - i * 20) / 40)
        if card_prog > 0:
            cx = W // 2 - 380 + i * 380 + 190
            cy = 430
            off = int(lerp(40, 0, ease_out(card_prog)))
            draw_price_card(draw, name, prices, cx, cy - off, hi,
                            alpha=ease_out(card_prog))

    # Caption
    cap = "Instantly search across all three stores"
    cap_prog = clamp((local - 100) / 40)
    if cap_prog > 0:
        cfnt = font(22)
        cb = draw.textbbox((0, 0), cap, font=cfnt)
        draw.text(((W - (cb[2] - cb[0])) // 2, 620), cap, font=cfnt,
                  fill=(180, 200, 255, int(ease_out(cap_prog) * 200)))

    return img


# ── Scene 3: Feature – Compare & Save (16-25s, frames 480-750) ────────────────
def scene_compare(frame_idx):
    local = frame_idx
    t = (480 + local) / FPS
    img = make_bg(t)
    draw = ImageDraw.Draw(img, "RGBA")
    draw_particles(draw, t)

    hdr = "💰  Compare & Save"
    prog = clamp(local / 30)
    hfnt = font(46, bold=True)
    hb = draw.textbbox((0, 0), hdr, font=hfnt)
    draw.text(((W - (hb[2] - hb[0])) // 2, 60), hdr, font=hfnt,
              fill=(255, 255, 255, int(ease_out(prog) * 255)))

    # Three price cards with staggered reveal
    items = [
        ("Bread 700g",    [2.49, 3.80, 3.60], 0),
        ("Eggs 12-pack",  [3.99, 5.50, 5.20], 0),
        ("Butter 250g",   [2.79, 4.20, 3.90], 0),
    ]
    for i, (name, prices, hi) in enumerate(items):
        card_prog = clamp((local - 30 - i * 25) / 45)
        if card_prog > 0:
            cx = W // 2 - 360 + i * 365
            cy = 330
            draw_price_card(draw, name, prices, cx, cy, hi, alpha=ease_out(card_prog))

    # Savings callout
    save_prog = clamp((local - 100) / 40)
    if save_prog > 0:
        sa = ease_out(save_prog)
        pulse = 1.0 + 0.04 * math.sin(t * 4)
        sx, sy, sw, sh = W // 2 - 230, 510, 460, 120
        draw.rounded_rectangle([sx, sy, sx + sw, sy + sh], radius=18,
                                fill=(52, 199, 89, int(sa * 220)))
        sfnt1 = font(32, bold=True)
        sfnt2 = font(20)
        s1 = "Save up to 40% on your groceries"
        s2 = "by choosing the cheapest store each week"
        s1b = draw.textbbox((0, 0), s1, font=sfnt1)
        s2b = draw.textbbox((0, 0), s2, font=sfnt2)
        draw.text(((W - (s1b[2] - s1b[0])) // 2, sy + 18),
                  s1, font=sfnt1, fill=(255, 255, 255, int(sa * 255)))
        draw.text(((W - (s2b[2] - s2b[0])) // 2, sy + 60),
                  s2, font=sfnt2, fill=(210, 240, 210, int(sa * 220)))

    # Stars
    star_prog = clamp((local - 130) / 30)
    if star_prog > 0:
        for si in range(5):
            sx2 = W // 2 - 80 + si * 42
            draw_star(draw, sx2, 658, 14,
                      fill=(255, 204, 0, int(ease_out(star_prog) * 230)))

    return img


# ── Scene 4: Feature – My List (25-33s, frames 750-990) ───────────────────────
def scene_mylist(frame_idx):
    local = frame_idx
    t = (750 + local) / FPS
    img = make_bg(t)
    draw = ImageDraw.Draw(img, "RGBA")
    draw_particles(draw, t)

    hdr = "🛍️  My Shopping List"
    prog = clamp(local / 30)
    hfnt = font(46, bold=True)
    hb = draw.textbbox((0, 0), hdr, font=hfnt)
    draw.text(((W - (hb[2] - hb[0])) // 2, 60), hdr, font=hfnt,
              fill=(255, 255, 255, int(ease_out(prog) * 255)))

    # Drawer mockup
    drawer_prog = clamp((local - 25) / 45)
    if drawer_prog > 0:
        da = ease_out(drawer_prog)
        dx0, dy0 = W // 2 - 280, 160
        dw, dh = 560, 400
        draw.rounded_rectangle([dx0, dy0, dx0 + dw, dy0 + dh], radius=16,
                                fill=(25, 35, 65, int(da * 240)),
                                outline=(80, 100, 160, int(da * 200)), width=2)

        # Header row
        draw.rounded_rectangle([dx0, dy0, dx0 + dw, dy0 + 54], radius=16,
                                fill=(40, 55, 90, int(da * 255)))
        hfnt2 = font(24, bold=True)
        draw.text((dx0 + 20, dy0 + 14), "🛍️  My List", font=hfnt2,
                  fill=(255, 255, 255, int(da * 255)))

        list_items = [
            ("Full Cream Milk 2L",  "Aldi",  "$2.49", ALDI_CLR),
            ("Bread 700g",          "Aldi",  "$2.49", ALDI_CLR),
            ("Eggs 12-pack",        "Aldi",  "$3.99", ALDI_CLR),
            ("Butter 250g",         "Aldi",  "$2.79", ALDI_CLR),
            ("Cheddar Cheese 500g", "Coles", "$5.50", COLES_CLR),
        ]
        ry = dy0 + 62
        ifnt = font(18)
        for j, (item, store, price, clr) in enumerate(list_items):
            item_prog = clamp((local - 55 - j * 14) / 30)
            if item_prog > 0:
                ia = ease_out(item_prog)
                off = int(lerp(20, 0, ease_out(item_prog)))
                row_y = ry + j * 52 - off
                draw.rounded_rectangle([dx0 + 10, row_y, dx0 + dw - 10, row_y + 44],
                                       radius=8, fill=(35, 48, 80, int(ia * 220)))
                draw.rounded_rectangle([dx0 + 14, row_y + 4, dx0 + 90, row_y + 40],
                                       radius=6, fill=(*clr, int(ia * 200)))
                sb = draw.textbbox((0, 0), store, font=font(13, bold=True))
                draw.text((dx0 + 14 + (76 - (sb[2] - sb[0])) // 2, row_y + 12),
                          store, font=font(13, bold=True),
                          fill=(255, 255, 255, int(ia * 255)))
                draw.text((dx0 + 100, row_y + 12), item, font=ifnt,
                          fill=(220, 230, 255, int(ia * 255)))
                pb = draw.textbbox((0, 0), price, font=ifnt)
                draw.text((dx0 + dw - (pb[2] - pb[0]) - 20, row_y + 12),
                          price, font=ifnt,
                          fill=(100, 240, 120, int(ia * 255)))

        # Total row
        total_prog = clamp((local - 130) / 35)
        if total_prog > 0:
            ta = ease_out(total_prog)
            ty = dy0 + dh - 56
            draw.rounded_rectangle([dx0 + 10, ty, dx0 + dw - 10, ty + 46],
                                   radius=10, fill=(52, 199, 89, int(ta * 240)))
            tfnt = font(22, bold=True)
            draw.text((dx0 + 20, ty + 10), "Total (Aldi recommended):",
                      font=tfnt, fill=(255, 255, 255, int(ta * 255)))
            draw.text((dx0 + dw - 110, ty + 10), "$17.25",
                      font=tfnt, fill=(255, 255, 255, int(ta * 255)))

    cap = "Add items to your list — get the optimal store recommendation"
    cap_prog = clamp((local - 150) / 35)
    if cap_prog > 0:
        cfnt = font(20)
        cb = draw.textbbox((0, 0), cap, font=cfnt)
        draw.text(((W - (cb[2] - cb[0])) // 2, 612), cap, font=cfnt,
                  fill=(180, 200, 255, int(ease_out(cap_prog) * 200)))

    return img


# ── Scene 5: CTA / Outro (33-40s, frames 990-1200) ────────────────────────────
def scene_outro(frame_idx):
    local = frame_idx
    t = (990 + local) / FPS
    img = make_bg(t)
    draw = ImageDraw.Draw(img, "RGBA")
    draw_particles(draw, t)

    # Confetti burst
    if local < 90:
        for ci in range(60):
            seed = ci * 137.5
            cx2 = int(W * ((seed % 100) / 100))
            speed = 120 + (ci % 5) * 30
            cy2 = int(-20 + local * speed / FPS * (0.8 + (ci % 3) * 0.2))
            if 0 <= cy2 <= H:
                conf_colors = [GREEN, YELLOW, RED, BLUE, (200, 100, 255)]
                cc = conf_colors[ci % len(conf_colors)]
                sz = 6 + ci % 5
                draw.rectangle([cx2, cy2, cx2 + sz, cy2 + sz // 2],
                               fill=(*cc, 200))

    # Main message
    msgs = [
        ("Your smarter way", 55, False, 230, 230, 255),
        ("to shop for groceries.", 55, True, 255, 255, 255),
    ]
    for i, (txt, size, bold, *clr) in enumerate(msgs):
        p = clamp((local - 20 - i * 20) / 40)
        if p > 0:
            fnt2 = font(size, bold=bold)
            b = draw.textbbox((0, 0), txt, font=fnt2)
            tw2 = b[2] - b[0]
            off = int(lerp(25, 0, ease_out(p)))
            draw.text(((W - tw2) // 2 + 2, 178 + i * 74 + off + 2), txt, font=fnt2,
                      fill=(0, 0, 0, int(ease_out(p) * 100)))
            draw.text(((W - tw2) // 2, 178 + i * 74 + off), txt, font=fnt2,
                      fill=(*clr[:3], int(ease_out(p) * 255)))

    # Store badges
    badge_data = [("Aldi",     ALDI_CLR,  W // 2 - 280),
                  ("Coles",    COLES_CLR, W // 2 - 80),
                  ("Woolworths", WOOL_CLR, W // 2 + 140)]
    for i2, (label, clr, bx) in enumerate(badge_data):
        p2 = clamp((local - 60 - i2 * 15) / 35)
        if p2 > 0:
            bw = 200 if label == "Woolworths" else 145
            draw_store_badge(draw, label, clr, bx + bw // 2, 390, w=bw, h=56,
                             alpha=ease_out(p2))

    # Auto-updated note
    note_prog = clamp((local - 100) / 35)
    if note_prog > 0:
        na = ease_out(note_prog)
        note = "Prices auto-updated every Wednesday & Saturday"
        nfnt = font(22)
        nb = draw.textbbox((0, 0), note, font=nfnt)
        draw.text(((W - (nb[2] - nb[0])) // 2, 480), note, font=nfnt,
                  fill=(180, 200, 255, int(na * 200)))

    # Website name
    site_prog = clamp((local - 120) / 40)
    if site_prog > 0:
        sa2 = ease_out(site_prog)
        pulse2 = 1.0 + 0.03 * math.sin(t * 5)
        sfnt2 = font(38, bold=True)
        site_txt = "grocery-compare"
        sb2 = draw.textbbox((0, 0), site_txt, font=sfnt2)
        sw2 = sb2[2] - sb2[0]
        sx2 = (W - sw2) // 2
        draw.rounded_rectangle([sx2 - 28, 540, sx2 + sw2 + 28, 600], radius=14,
                                fill=(52, 199, 89, int(sa2 * pulse2 * 210)))
        draw.text((sx2 + 2, 548), site_txt, font=sfnt2,
                  fill=(0, 0, 0, int(sa2 * 120)))
        draw.text((sx2, 546), site_txt, font=sfnt2,
                  fill=(255, 255, 255, int(sa2 * 255)))

    # Tagline
    tag_prog = clamp((local - 145) / 30)
    if tag_prog > 0:
        tfnt2 = font(20)
        tag2 = "Built with Claude Code  •  Open Source"
        tb2 = draw.textbbox((0, 0), tag2, font=tfnt2)
        draw.text(((W - (tb2[2] - tb2[0])) // 2, 624), tag2, font=tfnt2,
                  fill=(140, 160, 200, int(ease_out(tag_prog) * 180)))

    # Fade out
    fade_prog = clamp((local - 185) / 25)
    if fade_prog > 0:
        img = alpha_blend(img, (0, 0, 0), ease_in_out(fade_prog))

    return img


# ── Render all frames ─────────────────────────────────────────────────────────
SCENES = [
    (scene_intro,   240),   # 8 s
    (scene_search,  240),   # 8 s
    (scene_compare, 270),   # 9 s
    (scene_mylist,  240),   # 8 s
    (scene_outro,   210),   # 7 s  → total 40 s
]

total_frames = sum(n for _, n in SCENES)
print(f"Rendering {total_frames} frames at {FPS} fps ({total_frames / FPS:.1f} s) …")

frame_num = 0
for scene_fn, count in SCENES:
    for i in range(count):
        img = scene_fn(i)
        img.save(f"{OUT_DIR}/frame_{frame_num:05d}.png")
        if frame_num % 60 == 0:
            print(f"  frame {frame_num}/{total_frames}")
        frame_num += 1

print("Frames done. Encoding video …")

import subprocess
result = subprocess.run([
    "ffmpeg", "-y",
    "-framerate", str(FPS),
    "-i", f"{OUT_DIR}/frame_%05d.png",
    "-c:v", "libx264",
    "-preset", "slow",
    "-crf", "18",
    "-pix_fmt", "yuv420p",
    "-movflags", "+faststart",
    OUT_VIDEO,
], capture_output=True, text=True)

if result.returncode != 0:
    print("ffmpeg stderr:", result.stderr[-1000:])
    raise RuntimeError("ffmpeg failed")

size_mb = os.path.getsize(OUT_VIDEO) / 1024 / 1024
print(f"\nVideo saved: {OUT_VIDEO}  ({size_mb:.1f} MB)")
