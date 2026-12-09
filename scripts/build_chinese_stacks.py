#!/usr/bin/env python3
"""Generate Chinese ancient-style sprite-stacking slice strips & Panda AppIcons for AimHSK.

Uses the installed `sprite-stacking` skill (`articulate.py` VoxelVolume):
  - 4 Chinese Wuxia/Hanfu heroes (`hero_knight`=Võ Đang, `hero_axe`=Quan Vũ, `hero_assassin`=Hiệp Nữ, `hero_mage`=Học Sĩ)
  - 4 Chinese skill VFX (`skill_knight`, `skill_axe`, `skill_assassin`, `skill_mage`)
  - 12 Chinese landmarks & living props across HSK1 Jiangnan, HSK2 Chang'an, HSK3 West Lake, HSK4 Forbidden City
  - 4 crisp 3/4 portrait PNGs + visual verification showcase + supersampled Panda AppIcons (Web, iOS, Android).
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SKILL_SCRIPTS = ROOT / ".agents" / "skills" / "sprite-stacking" / "scripts"
sys.path.insert(0, str(SKILL_SCRIPTS))

from articulate import MAT_CHROME, MAT_GLASS, MAT_MATTE, MAT_SATIN, VoxelVolume  # noqa: E402

OUT_DIR = ROOT / "public" / "sprites" / "stacked"
PORTRAIT_DIR = OUT_DIR / "portraits"
PREVIEW_PATH = (
    Path(r"C:\Users\ADMIN\.gemini\antigravity\brain\9d9042c7-4845-4b46-ab07-9224dd9f1cbf\scratch")
    / "aimhsk_sprite_showcase.png"
)

# ---------------------------------------------------------------------------
# Chinese Imperial & Jiangnan 3-tone palette
# ---------------------------------------------------------------------------
SKIN = (248, 212, 182)
SKIN_BLUSH = (242, 154, 148)
EYE_INK = (24, 24, 34)
EYE_WHITE = (254, 252, 248)
HAIR_BLACK = (36, 38, 52)

IMPERIAL_GOLD = (248, 200, 62)
GOLD_DARK = (196, 138, 32)
VERMILION = (214, 46, 48)
VERMILION_DARK = (152, 26, 32)
JADE = (58, 196, 148)
JADE_DARK = (32, 132, 102)
JADE_GLOW = (118, 252, 214)
AZURE_SILK = (62, 136, 224)
AZURE_DARK = (34, 82, 162)
INDIGO_ROBE = (46, 52, 128)
WHITE_SILK = (246, 244, 236)
SLATE_ROOF = (62, 72, 92)
SLATE_DARK = (42, 48, 64)
WOOD = (144, 92, 52)
WOOD_DARK = (92, 56, 32)
BAMBOO = (196, 172, 108)
STONE = (196, 194, 186)
STONE_DARK = (138, 138, 134)
STEEL = (204, 216, 230)
PEACH_PINK = (248, 152, 182)
PEACH_LIGHT = (255, 202, 218)
WILLOW_GREEN = (98, 188, 96)
AMBER_GLOW = (255, 222, 96)
FLAME_ORANGE = (255, 134, 42)
LOTUS_GLOW = (255, 158, 214)


def add_sphere(v: VoxelVolume, cx, cy, cz, rx, ry, rz, col, *, emissive=False, material=MAT_MATTE):
    xa, xb = max(0, int(math.floor(cx - rx))), min(v.W - 1, int(math.ceil(cx + rx)))
    ya, yb = max(0, int(math.floor(cy - ry))), min(v.L - 1, int(math.ceil(cy + ry)))
    za, zb = max(0, int(math.floor(cz - rz))), min(v.H - 1, int(math.ceil(cz + rz)))
    if xa > xb or ya > yb or za > zb:
        return
    zz, yy, xx = np.mgrid[za : zb + 1, ya : yb + 1, xa : xb + 1]
    m = ((xx - cx) / max(0.5, rx)) ** 2 + ((yy - cy) / max(0.5, ry)) ** 2 + ((zz - cz) / max(0.5, rz)) ** 2 <= 1.0
    v.occ[za : zb + 1, ya : yb + 1, xa : xb + 1][m] = True
    v.rgb[za : zb + 1, ya : yb + 1, xa : xb + 1][m] = col
    v.emi[za : zb + 1, ya : yb + 1, xa : xb + 1][m] = emissive
    v.mat[za : zb + 1, ya : yb + 1, xa : xb + 1][m] = material


def add_cone_z(v: VoxelVolume, cx, cy, z0, z1, r0, r1, col, *, emissive=False, material=MAT_MATTE):
    span = max(1, z1 - z0)
    for z in range(z0, z1 + 1):
        r = r0 + (r1 - r0) * ((z - z0) / span)
        if r >= 0.45:
            v.cyl_z(cx, cy, r, z, z, col, emissive=emissive, material=material)


def add_hanfu_base(v: VoxelVolume, cx, cy, robe_col, trim_col, sash_col, cape_col=None):
    """Chibi Hanfu hero body centered at (cx, cy), front facing +y."""
    # Boots
    v.rrect_prism(cx - 5, cx - 1, cy - 2, cy + 4, 0, 3, 1.4, HAIR_BLACK)
    v.rrect_prism(cx + 1, cx + 5, cy - 2, cy + 4, 0, 3, 1.4, HAIR_BLACK)
    # Flowing flared Hanfu skirt (z=2..18)
    add_cone_z(v, cx, cy, 2, 17, 7.2, 5.2, robe_col, material=MAT_SATIN)
    v.cyl_z(cx, cy, 7.4, 2, 3, trim_col, r_in=5.8, material=MAT_CHROME)
    # Cross-collar lapel V-trim on chest (+y)
    v.box(cx - 2.6, cx + 2.6, cy + 3.6, cy + 5.2, 13, 17, trim_col)
    # Waist silk sash + jade pendant
    v.cyl_z(cx, cy, 6.4, 10, 11, sash_col, r_in=4.4, material=MAT_SATIN)
    v.box(cx - 1.2, cx + 1.2, cy + 5.2, cy + 6.4, 6, 11, IMPERIAL_GOLD, material=MAT_CHROME)
    if cape_col is not None:
        for z in range(4, 18):
            spread = 5.4 + (18 - z) * 0.16
            y_back = cy - 4.6 - (18 - z) * 0.15
            v.box(cx - spread, cx + spread, y_back - 1.4, y_back + 0.4, z, z, cape_col)
    # Chibi Head (z=18..29) + Black hair back + Cute eyes
    add_sphere(v, cx, cy, 23.2, 6.0, 5.5, 5.4, SKIN)
    add_sphere(v, cx, cy - 0.8, 24.4, 6.4, 5.8, 5.2, HAIR_BLACK)
    v.box(cx - 4.8, cx + 4.8, cy + 2.5, cy + 7.0, 19, 25, (0, 0, 0), fill=False)
    add_sphere(v, cx, cy + 0.4, 23.0, 5.2, 4.9, 4.4, SKIN)
    for ex in (cx - 2.3, cx + 2.3):
        v.box(ex - 0.8, ex + 0.8, cy + 4.4, cy + 5.4, 22, 24, EYE_INK)
        v.set(ex - 0.3, cy + 5.4, 24, EYE_WHITE, emissive=True)
    v.box(cx - 4.4, cx - 3.4, cy + 4.2, cy + 5.0, 21, 21, SKIN_BLUSH)
    v.box(cx + 3.4, cx + 4.4, cy + 4.2, cy + 5.0, 21, 21, SKIN_BLUSH)


# ---------------------------------------------------------------------------
# 1. FOUR CHINESE WUXIA HEROES (38 x 38 x 38)
# ---------------------------------------------------------------------------
def build_hero_knight() -> VoxelVolume:
    """Kiếm Khách Võ Đang — White-Azure Taoist Robe, Jade Topknot, Glowing Taiji Sword."""
    v = VoxelVolume(38, 38, 38)
    cx, cy = 18.5, 18.5
    add_hanfu_base(v, cx, cy, WHITE_SILK, AZURE_SILK, AZURE_DARK, AZURE_SILK)
    # Taoist hair topknot + jade hairpin crown (z=29..34)
    v.cyl_z(cx, cy - 0.5, 2.5, 29, 33, HAIR_BLACK)
    v.cyl_z(cx, cy - 0.5, 2.8, 29, 30, IMPERIAL_GOLD, r_in=1.8, material=MAT_CHROME)
    v.box(cx - 5.5, cx + 5.5, cy - 1.2, cy + 0.2, 31, 32, JADE_GLOW, emissive=True)
    # Floating white headband ribbons trailing back
    v.tube((cx - 3.5, cy - 5.5, 26), (cx - 6.0, cy - 11.5, 22), 1.1, WHITE_SILK)
    v.tube((cx + 3.5, cy - 5.5, 26), (cx + 6.0, cy - 11.5, 22), 1.1, WHITE_SILK)
    # Left hand forming sword-seal gesture
    v.tube((cx - 6.5, cy, 15), (cx - 10.2, cy + 4.5, 14), 1.7, WHITE_SILK)
    v.box(cx - 11.2, cx - 9.4, cy + 4.2, cy + 6.0, 13, 15, SKIN)
    # Right arm + Glowing Jade Taiji Jian (Straight Chinese Sword)
    v.tube((cx + 6.5, cy, 15), (cx + 10.5, cy + 5.0, 14), 1.7, WHITE_SILK)
    v.box(cx + 9.2, cx + 12.6, cy + 4.5, cy + 6.5, 15, 17, IMPERIAL_GOLD, material=MAT_CHROME)
    v.tube((cx + 11.0, cy + 5.8, 17), (cx + 12.4, cy + 13.5, 34), 1.25, STEEL, material=MAT_CHROME)
    v.tube((cx + 11.0, cy + 6.0, 19), (cx + 12.2, cy + 13.0, 32), 0.75, JADE_GLOW, emissive=True)
    v.bevel_edges(1)
    v.shade_surface(warm_top=1.14, cool_shadow=0.76)
    return v


def build_hero_axe() -> VoxelVolume:
    """Chiến Tướng Quan Vũ — Emerald-Gold Armor, Long Beard, Green Dragon Crescent Blade."""
    v = VoxelVolume(38, 38, 38)
    cx, cy = 18.5, 18.5
    add_hanfu_base(v, cx, cy, JADE_DARK, IMPERIAL_GOLD, VERMILION, VERMILION_DARK)
    # Imperial golden shoulder armor pauldrons
    add_sphere(v, cx - 7.4, cy, 16.5, 2.9, 2.9, 2.6, IMPERIAL_GOLD, material=MAT_CHROME)
    add_sphere(v, cx + 7.4, cy, 16.5, 2.9, 2.9, 2.6, IMPERIAL_GOLD, material=MAT_CHROME)
    # Legendary flowing dark beard of Guan Yu on +y chin
    v.box(cx - 3.6, cx + 3.6, cy + 4.4, cy + 6.4, 15, 21, HAIR_BLACK)
    v.box(cx - 2.2, cx + 2.2, cy + 4.8, cy + 6.8, 11, 16, HAIR_BLACK)
    # Emerald Scholar-General Turban Cap + Gold Dragon Crest + Red Plume (z=26..36)
    v.rrect_prism(cx - 6.6, cx + 6.6, cy - 6.0, cy + 5.8, 26, 30, 2.6, JADE_DARK, material=MAT_SATIN)
    v.box(cx - 2.4, cx + 2.4, cy + 4.8, cy + 6.5, 26, 29, IMPERIAL_GOLD, material=MAT_CHROME)
    v.tube((cx, cy, 30), (cx, cy - 6.5, 36), 1.6, VERMILION)
    # Left armored hand
    v.tube((cx - 7.5, cy, 15), (cx - 10.5, cy + 4.2, 13), 1.8, JADE_DARK)
    # Right hand + Iconic Green Dragon Crescent Blade (Thanh Long Yển Nguyệt Đao)
    v.tube((cx + 7.5, cy, 15), (cx + 11.0, cy + 4.5, 14), 1.8, JADE_DARK)
    v.tube((cx + 11.2, cy + 2.5, 3), (cx + 12.2, cy + 8.5, 27), 1.15, GOLD_DARK, material=MAT_CHROME)
    # Curved crescent halberd blade with crimson tassel & flame-gold edge!
    v.rrect_prism(cx + 10.8, cx + 13.4, cy + 5.5, cy + 15.8, 25, 34, 2.2, STEEL, material=MAT_CHROME)
    v.box(cx + 10.4, cx + 13.8, cy + 13.8, cy + 16.2, 26, 33, FLAME_ORANGE, emissive=True)
    v.box(cx + 10.5, cx + 13.5, cy + 6.0, cy + 9.0, 22, 25, VERMILION)
    v.bevel_edges(1)
    v.shade_surface(warm_top=1.14, cool_shadow=0.75)
    return v


def build_hero_assassin() -> VoxelVolume:
    """Hiệp Nữ Trường An — Crimson-Gold Tang Hanfu, Twin Hair Buns, Glowing Lotus Fans."""
    v = VoxelVolume(38, 38, 38)
    cx, cy = 18.5, 18.5
    add_hanfu_base(v, cx, cy, VERMILION, IMPERIAL_GOLD, WHITE_SILK, PEACH_PINK)
    # Cute Tang Dynasty Twin Hair Buns (z=28..33) with golden phoenix pins!
    add_sphere(v, cx - 5.2, cy - 0.5, 30.0, 2.8, 2.8, 2.8, HAIR_BLACK)
    add_sphere(v, cx + 5.2, cy - 0.5, 30.0, 2.8, 2.8, 2.8, HAIR_BLACK)
    v.box(cx - 8.5, cx - 3.5, cy - 1.0, cy + 0.5, 30, 31, IMPERIAL_GOLD, material=MAT_CHROME)
    v.box(cx + 3.5, cx + 8.5, cy - 1.0, cy + 0.5, 30, 31, IMPERIAL_GOLD, material=MAT_CHROME)
    v.box(cx - 5.8, cx - 4.4, cy + 1.4, cy + 2.6, 29, 31, PEACH_PINK)
    v.box(cx + 4.4, cx + 5.8, cy + 1.4, cy + 2.6, 29, 31, PEACH_PINK)
    # Left & Right arms wielding Glowing Twin Tang War Fans!
    v.tube((cx - 6.5, cy, 15), (cx - 10.2, cy + 4.5, 14), 1.6, VERMILION)
    v.rrect_prism(cx - 14.2, cx - 9.2, cy + 3.5, cy + 10.5, 12, 20, 2.0, PEACH_LIGHT, material=MAT_SATIN)
    v.box(cx - 14.4, cx - 9.0, cy + 9.4, cy + 11.0, 13, 19, LOTUS_GLOW, emissive=True)
    v.tube((cx + 6.5, cy, 15), (cx + 10.2, cy + 5.0, 14), 1.6, VERMILION)
    v.rrect_prism(cx + 9.2, cx + 14.2, cy + 4.0, cy + 11.5, 13, 21, 2.0, PEACH_LIGHT, material=MAT_SATIN)
    v.box(cx + 9.0, cx + 14.4, cy + 10.4, cy + 12.0, 14, 20, LOTUS_GLOW, emissive=True)
    v.bevel_edges(1)
    v.shade_surface(warm_top=1.15, cool_shadow=0.76)
    return v


def build_hero_mage() -> VoxelVolume:
    """Học Sĩ Thái Cực — Indigo-Gold Imperial Scholar Cap, Bamboo Scroll, Glowing Calligraphy Brush."""
    v = VoxelVolume(38, 38, 38)
    cx, cy = 18.5, 18.5
    add_hanfu_base(v, cx, cy, INDIGO_ROBE, IMPERIAL_GOLD, JADE, INDIGO_ROBE)
    # Classic Song/Ming Imperial Scholar Winged Hat (Ô Sa Mão, z=27..33)
    v.rrect_prism(cx - 6.0, cx + 6.0, cy - 5.5, cy + 5.5, 27, 32, 2.4, HAIR_BLACK, material=MAT_SATIN)
    v.box(cx - 2.0, cx + 2.0, cy + 4.8, cy + 6.0, 28, 30, IMPERIAL_GOLD, material=MAT_CHROME)
    # Iconic horizontal scholar hat wings (2px thick so never blink!)
    v.box(cx - 13.5, cx - 5.5, cy - 1.5, cy + 1.5, 28, 29, HAIR_BLACK)
    v.box(cx + 5.5, cx + 13.5, cy - 1.5, cy + 1.5, 28, 29, HAIR_BLACK)
    # Left hand holding open glowing Bamboo Scroll
    v.tube((cx - 6.5, cy, 14), (cx - 10.2, cy + 4.5, 14), 1.6, INDIGO_ROBE)
    v.rrect_prism(cx - 13.5, cx - 8.5, cy + 3.0, cy + 8.5, 13, 18, 1.0, BAMBOO)
    v.box(cx - 12.8, cx - 9.2, cy + 3.5, cy + 8.0, 16, 18, AMBER_GLOW, emissive=True)
    # Right hand wielding Giant Glowing Calligraphy Brush Staff!
    v.tube((cx + 6.5, cy, 14), (cx + 10.5, cy + 4.8, 14), 1.6, INDIGO_ROBE)
    v.cyl_z(cx + 11.2, cy + 5.5, 1.25, 2, 25, WOOD)
    v.cyl_z(cx + 11.2, cy + 5.5, 1.8, 24, 26, IMPERIAL_GOLD, material=MAT_CHROME)
    add_cone_z(v, cx + 11.2, cy + 5.5, 26, 35, 3.0, 0.9, WHITE_SILK)
    add_cone_z(v, cx + 11.2, cy + 5.5, 31, 36, 2.0, 0.8, JADE_GLOW, emissive=True)
    v.bevel_edges(1)
    v.shade_surface(warm_top=1.14, cool_shadow=0.76)
    return v


# ---------------------------------------------------------------------------
# 2. FOUR CHINESE SKILL VFX STRIPS (32 x 32 x 24)
# ---------------------------------------------------------------------------
def build_skill_knight() -> VoxelVolume:
    """Kiếm Khí Thái Cực — Sweeping Jade-White Crescent Sword Wave."""
    v = VoxelVolume(32, 32, 24)
    cx, cy = 15.5, 15.5
    for z in range(4, 20):
        t = (z - 11.5) / 8.0
        r_out = 14.0 - (t * t) * 4.5
        r_in = r_out - max(1.4, 3.2 - abs(t) * 1.4)
        for ang_deg in range(-68, 69, 3):
            a = math.radians(ang_deg)
            taper = 1.0 - (abs(ang_deg) / 72.0) ** 2
            if taper <= 0.15:
                continue
            rl_in = r_out - max(1.1, (r_out - r_in) * taper)
            for rr in np.linspace(rl_in, r_out, 5):
                x = cx + math.sin(a) * rr
                y = cy + math.cos(a) * rr - 3.0
                col = WHITE_SILK if rr > r_out - 0.9 else (JADE_GLOW if rr > r_out - 2.0 else JADE)
                v.set(x, y, z, col, emissive=True)
    return v


def build_skill_axe() -> VoxelVolume:
    """Thanh Long Hỏa Đao — Spinning Crimson-Gold Dragon Halberd Ring."""
    v = VoxelVolume(30, 30, 22)
    cx, cy = 14.5, 14.5
    v.cyl_z(cx, cy, 12.2, 7, 13, FLAME_ORANGE, r_in=8.2, emissive=True)
    v.cyl_z(cx, cy, 8.6, 8, 12, AMBER_GLOW, r_in=5.8, emissive=True)
    for deg in (0, 90, 180, 270):
        a = math.radians(deg)
        px, py = cx + math.cos(a) * 9.0, cy + math.sin(a) * 9.0
        v.box(px - 2.6, px + 2.6, py - 2.6, py + 2.6, 5, 16, IMPERIAL_GOLD, material=MAT_CHROME)
        v.box(px - 1.6, px + 1.6, py - 1.6, py + 1.6, 7, 14, VERMILION, emissive=True)
    return v


def build_skill_assassin() -> VoxelVolume:
    """Phi Hoa Liên Trảm — Twin Peach-Blossom & Gold Silk Spirals."""
    v = VoxelVolume(30, 30, 22)
    cx, cy = 14.5, 14.5
    for i in range(26):
        u = i / 25.0
        y = 2 + u * 25
        ang = u * math.pi * 2.3
        r = 5.0 * (1.0 - u * 0.6)
        v.box(cx + math.cos(ang) * r - 1.5, cx + math.cos(ang) * r + 1.5, y - 1.2, y + 1.2, 10 + math.sin(ang) * r - 1.5, 10 + math.sin(ang) * r + 1.5, LOTUS_GLOW, emissive=True)
        v.box(cx - math.cos(ang) * r - 1.3, cx - math.cos(ang) * r + 1.3, y - 1.2, y + 1.2, 10 - math.sin(ang) * r - 1.3, 10 - math.sin(ang) * r + 1.3, AMBER_GLOW, emissive=True)
    v.tube((cx, 3, 10), (cx, 26, 10), 1.5, WHITE_SILK, emissive=True)
    return v


def build_skill_mage() -> VoxelVolume:
    """Bát Quái Mặc Ấn — Glowing Gold-Jade Taiji Bagua Seal."""
    v = VoxelVolume(32, 32, 24)
    cx, cy = 15.5, 15.5
    add_sphere(v, cx, cy, 12.0, 5.2, 5.2, 4.6, JADE_GLOW, emissive=True)
    add_sphere(v, cx, cy, 12.0, 2.8, 2.8, 2.8, WHITE_SILK, emissive=True)
    # 8 golden Bagua trigrams orbiting in an octagon
    for deg in range(0, 360, 45):
        a = math.radians(deg)
        x, y = cx + math.cos(a) * 10.8, cy + math.sin(a) * 10.8
        z = 12.0 + math.sin(a) * 4.4
        v.box(x - 1.4, x + 1.4, y - 1.4, y + 1.4, z - 1.2, z + 1.2, AMBER_GLOW, emissive=True)
    return v


# ---------------------------------------------------------------------------
# 3. TWELVE CHINESE LANDMARKS & LIVING PROPS (HSK1 -> HSK4)
# ---------------------------------------------------------------------------
def build_jiangnan_house() -> VoxelVolume:
    """HSK1: White-wall, dark-tile Jiangnan Watertown Pavilion."""
    v = VoxelVolume(38, 34, 34)
    cx = 18.5
    v.rrect_prism(5, 32, 6, 26, 0, 17, 1.4, WHITE_SILK)
    # Dark wood door & lattice windows + red lanterns
    v.box(cx - 2.6, cx + 2.6, 25.0, 27.0, 1, 11, WOOD_DARK)
    for wx in (10.5, 26.5):
        v.box(wx - 2.4, wx + 2.4, 25.0, 26.8, 6, 12, AMBER_GLOW, emissive=True)
        v.box(wx - 1.2, wx + 1.2, 26.4, 27.8, 12, 15, VERMILION, emissive=True)
    # Curved Jiangnan dark-slate tiled roof with upturned corners!
    for z in range(17, 29):
        inset = (z - 17) * 0.72
        if 4 + inset < 28 - inset:
            v.box(3, 34, 4 + inset, 28 - inset, z, z, SLATE_ROOF if z % 2 == 0 else SLATE_DARK)
    # Upturned horse-head gable wall corners
    v.box(3, 5, 4, 28, 18, 23, WHITE_SILK)
    v.box(32, 34, 4, 28, 18, 23, WHITE_SILK)
    v.bevel_edges(1)
    v.shade_surface()
    return v


def build_willow() -> VoxelVolume:
    """HSK1: Graceful Jiangnan Weeping Willow Tree."""
    v = VoxelVolume(32, 32, 36)
    cx, cy = 15.5, 15.5
    v.cyl_z(cx, cy, 3.6, 0, 3, WOOD_DARK)
    v.cyl_z(cx, cy, 2.3, 3, 17, WOOD)
    v.foliage_tuft(cx, cy, 23, 10.5, 10.5, 6.5, WILLOW_GREEN, seed=4)
    v.foliage_tuft(cx, cy, 29, 7.2, 7.2, 4.8, (132, 214, 112), seed=10)
    # Hanging weeping willow fronds around outer rim
    for deg in range(0, 360, 45):
        a = math.radians(deg)
        fx, fy = cx + math.cos(a) * 8.2, cy + math.sin(a) * 8.2
        v.box(fx - 1.2, fx + 1.2, fy - 1.2, fy + 1.2, 9, 21, WILLOW_GREEN)
    v.shade_surface()
    return v


def build_peach_tree() -> VoxelVolume:
    """HSK1/HSK3: Blooming Chinese Peach Blossom Tree."""
    v = VoxelVolume(30, 30, 34)
    cx, cy = 14.5, 14.5
    v.cyl_z(cx, cy, 3.4, 0, 3, WOOD_DARK)
    v.cyl_z(cx, cy, 2.2, 3, 15, WOOD)
    v.foliage_tuft(cx, cy, 21, 9.8, 9.8, 6.8, PEACH_PINK, col_hi=PEACH_LIGHT, col_sh=(208, 96, 134), seed=7)
    v.foliage_tuft(cx + 4, cy + 3, 25, 5.8, 5.8, 4.8, PEACH_LIGHT, seed=13)
    v.foliage_tuft(cx - 4, cy - 2, 26, 5.6, 5.6, 4.6, PEACH_PINK, seed=19)
    v.shade_surface()
    return v


def build_sampan() -> VoxelVolume:
    """HSK1: Traditional Jiangnan Black-Canopy Wooden River Boat (front faces +y)."""
    v = VoxelVolume(22, 34, 18)
    cx = 10.5
    v.rrect_prism(cx - 5.0, cx + 5.0, 3, 30, 0, 5, 4.0, WOOD_DARK, taper_bottom=2.2)
    v.rrect_prism(cx - 5.2, cx + 5.2, 4, 29, 5, 6, 4.0, WOOD)
    # Arched woven bamboo canopy
    v.cyl_y(cx, 6.5, 4.6, 10, 23, SLATE_DARK)
    # Glowing red bow lantern
    v.box(cx - 1.4, cx + 1.4, 26, 29, 7, 11, VERMILION, emissive=True)
    v.box(cx - 1.0, cx + 1.0, 26.5, 28.5, 8, 10, AMBER_GLOW, emissive=True)
    v.shade_surface()
    return v


def build_changan_gate() -> VoxelVolume:
    """HSK2: Tang Dynasty Chang'an Vermilion City Gate & Twin Eaves."""
    v = VoxelVolume(40, 34, 46)
    cx = 19.5
    # Stone city wall base with arched pass-through
    v.rrect_prism(4, 35, 7, 26, 0, 14, 1.2, STONE_DARK)
    v.box(cx - 5.5, cx + 5.5, 6, 27, 0, 10, (0, 0, 0), fill=False)
    # Vermilion Tang palace upper pavilion (z=14..28)
    v.rrect_prism(7, 32, 9, 24, 14, 27, 1.2, VERMILION)
    v.box(cx - 4, cx + 4, 23.2, 25.0, 18, 24, AMBER_GLOW, emissive=True)
    # Double-tier sweeping golden-slate Tang eaves
    for z in range(27, 36):
        inset = (z - 27) * 0.75
        v.box(2 + inset * 0.6, 37 - inset * 0.6, 6 + inset, 27 - inset, z, z, SLATE_ROOF)
    v.box(6, 33, 15, 18, 36, 38, IMPERIAL_GOLD, material=MAT_CHROME)
    # Golden ridge dragon finials
    v.box(6, 8, 15, 18, 38, 41, IMPERIAL_GOLD, material=MAT_CHROME)
    v.box(31, 33, 15, 18, 38, 41, IMPERIAL_GOLD, material=MAT_CHROME)
    v.bevel_edges(1)
    v.shade_surface()
    return v


def build_red_lantern() -> VoxelVolume:
    """HSK1/HSK2: Tall Glowing Chinese Red Palace Lantern Post."""
    v = VoxelVolume(18, 18, 32)
    cx, cy = 8.5, 8.5
    v.cyl_z(cx, cy, 3.2, 0, 3, STONE_DARK)
    v.cyl_z(cx, cy, 1.3, 3, 28, WOOD_DARK)
    v.box(cx, cx + 5.5, cy - 1.0, cy + 1.0, 27, 28, WOOD_DARK)
    # Glowing red oval lantern hanging from arm
    add_sphere(v, cx + 4.5, cy, 22.0, 3.5, 3.5, 4.2, VERMILION, emissive=True)
    v.cyl_z(cx + 4.5, cy, 2.2, 25, 26, IMPERIAL_GOLD, material=MAT_CHROME)
    v.cyl_z(cx + 4.5, cy, 2.2, 17, 18, IMPERIAL_GOLD, material=MAT_CHROME)
    v.cyl_z(cx + 4.5, cy, 1.0, 14, 17, AMBER_GLOW, emissive=True)
    v.shade_surface()
    return v


def build_teahouse() -> VoxelVolume:
    """HSK2: Warm 2-Story Chang'an Lantern Tea House."""
    v = VoxelVolume(36, 32, 40)
    cx = 17.5
    v.rrect_prism(5, 30, 6, 25, 0, 15, 1.4, WOOD)
    v.box(9, 26, 24.2, 25.8, 3, 11, AMBER_GLOW, emissive=True)
    # Mid eave
    v.rrect_prism(3, 32, 4, 27, 15, 17, 1.4, VERMILION_DARK)
    # Second floor
    v.rrect_prism(7, 28, 8, 23, 17, 27, 1.2, VERMILION)
    v.box(11, 24, 22.2, 23.8, 19, 25, AMBER_GLOW, emissive=True)
    # Curved top roof
    for z in range(27, 36):
        inset = (z - 27) * 0.72
        v.box(4 + inset * 0.5, 31 - inset * 0.5, 5 + inset, 26 - inset, z, z, SLATE_ROOF)
    v.box(10, 25, 14, 17, 36, 38, IMPERIAL_GOLD, material=MAT_CHROME)
    v.shade_surface()
    return v


def build_pagoda() -> VoxelVolume:
    """HSK3: 3-Tier Octagonal West Lake Pagoda (Lôi Phong Tháp)."""
    v = VoxelVolume(36, 36, 52)
    cx, cy = 17.5, 17.5
    v.cyl_z(cx, cy, 13.5, 0, 4, STONE_DARK)
    tiers = [(4, 16, 11.0, 14.5), (17, 29, 8.8, 12.0), (30, 41, 6.8, 9.6)]
    for z0, z1, r_body, r_eave in tiers:
        v.cyl_z(cx, cy, r_body, z0, z1 - 3, VERMILION)
        # Warm glowing windows on 4 sides
        for deg in (0, 90, 180, 270):
            a = math.radians(deg)
            wx, wy = cx + math.cos(a) * (r_body - 0.5), cy + math.sin(a) * (r_body - 0.5)
            v.box(wx - 1.4, wx + 1.4, wy - 1.4, wy + 1.4, z0 + 2, z1 - 5, AMBER_GLOW, emissive=True)
        # Sweeping tier eave
        add_cone_z(v, cx, cy, z1 - 3, z1, r_eave, r_body * 0.88, SLATE_ROOF)
        v.cyl_z(cx, cy, r_eave + 0.3, z1 - 3, z1 - 3, IMPERIAL_GOLD, r_in=r_eave - 1.2, material=MAT_CHROME)
    add_cone_z(v, cx, cy, 41, 48, 7.2, 1.2, SLATE_ROOF)
    v.cyl_z(cx, cy, 1.3, 47, 51, IMPERIAL_GOLD, material=MAT_CHROME)
    v.shade_surface()
    return v


def build_bamboo_scroll() -> VoxelVolume:
    """HSK3: Hovering Rotating Ancient Chinese Bamboo Scroll."""
    v = VoxelVolume(26, 20, 16)
    cx, cy = 12.5, 9.5
    # Left & right wooden rollers
    v.cyl_y(4.5, 8.0, 2.2, 3, 16, VERMILION_DARK)
    v.cyl_y(20.5, 8.0, 2.2, 3, 16, VERMILION_DARK)
    # Unrolled glowing bamboo parchment
    v.box(5.5, 19.5, 4, 15, 6, 9, BAMBOO)
    v.box(7, 18, 6, 13, 9, 10, AMBER_GLOW, emissive=True)
    v.shade_surface()
    return v


def build_lotus_lantern() -> VoxelVolume:
    """HSK3: Floating Glowing West Lake Lotus Lantern."""
    v = VoxelVolume(22, 22, 16)
    cx, cy = 10.5, 10.5
    v.cyl_z(cx, cy, 8.5, 0, 2, JADE_DARK)
    for deg in range(0, 360, 45):
        a = math.radians(deg)
        px, py = cx + math.cos(a) * 5.2, cy + math.sin(a) * 5.2
        v.box(px - 2.0, px + 2.0, py - 2.0, py + 2.0, 3, 8, PEACH_PINK)
    add_sphere(v, cx, cy, 8.5, 3.2, 3.2, 3.6, AMBER_GLOW, emissive=True)
    v.shade_surface()
    return v


def build_imperial_hall() -> VoxelVolume:
    """HSK4: Forbidden City Hall of Supreme Harmony (Golden Imperial Roof!)."""
    v = VoxelVolume(42, 36, 46)
    cx = 20.5
    # White marble tiered terrace
    v.rrect_prism(3, 38, 5, 30, 0, 6, 1.4, WHITE_SILK)
    v.rrect_prism(6, 35, 8, 27, 6, 10, 1.2, STONE)
    # Vermilion imperial columns & golden doors
    v.rrect_prism(8, 33, 10, 25, 10, 24, 1.2, VERMILION)
    for px in (11, 17, 24, 30):
        v.box(px - 1.2, px + 1.2, 24.0, 25.8, 12, 21, AMBER_GLOW, emissive=True)
    # Iconic Imperial Glazed Golden Roof (z=24..40)
    for z in range(24, 39):
        inset = (z - 24) * 0.65
        if 8 + inset < 27 - inset:
            v.box(4 + inset * 0.4, 37 - inset * 0.4, 7 + inset, 28 - inset, z, z, IMPERIAL_GOLD if z % 2 == 0 else GOLD_DARK, material=MAT_CHROME)
    v.box(9, 32, 16, 19, 39, 41, IMPERIAL_GOLD, material=MAT_CHROME)
    v.box(8, 10, 16, 19, 41, 44, AMBER_GLOW, emissive=True)
    v.box(31, 33, 16, 19, 41, 44, AMBER_GLOW, emissive=True)
    v.bevel_edges(1)
    v.shade_surface()
    return v


def build_dragon_pillar() -> VoxelVolume:
    """HSK4: Carved Marble & Glowing Jade-Gold Imperial Dragon Pillar (Hoa Biểu)."""
    v = VoxelVolume(22, 22, 34)
    cx, cy = 10.5, 10.5
    v.cyl_z(cx, cy, 6.2, 0, 4, WHITE_SILK)
    v.cyl_z(cx, cy, 4.2, 4, 24, STONE)
    # Spiraling golden dragon relief + glowing jade pearl on top!
    for z in range(6, 23):
        a = z * 0.55
        dx, dy = cx + math.cos(a) * 4.2, cy + math.sin(a) * 4.2
        v.box(dx - 1.1, dx + 1.1, dy - 1.1, dy + 1.1, z, z + 1, IMPERIAL_GOLD, material=MAT_CHROME)
    # Cloud wings at top of Huabiao column
    v.box(cx - 8.5, cx + 8.5, cy - 1.4, cy + 1.4, 24, 26, WHITE_SILK)
    v.cyl_z(cx, cy, 4.8, 26, 28, IMPERIAL_GOLD, material=MAT_CHROME)
    add_sphere(v, cx, cy, 31.0, 2.8, 2.8, 2.8, JADE_GLOW, emissive=True)
    v.shade_surface()
    return v


# ---------------------------------------------------------------------------
# Export, Software Preview & Supersampled Panda App Icons
# ---------------------------------------------------------------------------
def save_stack(v: VoxelVolume, name: str) -> dict:
    rgba = v.to_rgba_volume()
    strip = np.concatenate(list(rgba), axis=1)
    slices_file = f"{name}_slices.png"
    Image.fromarray(strip).save(OUT_DIR / slices_file)
    meta = {"name": name, "w": v.W, "h": v.L, "count": v.H, "slices": f"/sprites/stacked/{slices_file}"}
    if (v.occ & v.emi).any():
        emi = v.to_emissive_volume()
        estrip = np.concatenate(list(emi), axis=1)
        emi_file = f"{name}_emissive.png"
        Image.fromarray(estrip).save(OUT_DIR / emi_file)
        meta["emissive"] = f"/sprites/stacked/{emi_file}"
    return meta


def render_stack_preview(v: VoxelVolume, turn_deg: float, squash=0.72, spacing=1.0, scale=2, outline=True) -> Image.Image:
    rgba = v.to_rgba_volume()
    H, L, W, _ = rgba.shape
    diag = int(math.ceil(math.hypot(W, L))) + 6
    cw = diag + 4
    ch = int(math.ceil(diag * squash + H * spacing)) + 8
    buf = np.zeros((ch, cw, 4), dtype=np.uint8)
    cx_out, cy_base = (cw - 1) * 0.5, ch - 4 - (diag * squash * 0.5)
    cx_in, cy_in = (W - 1) * 0.5, (L - 1) * 0.5
    rad = math.radians(turn_deg)
    cos_a, sin_a = math.cos(-rad), math.sin(-rad)
    ys_out, xs_out = np.mgrid[0:ch, 0:cw].astype(np.float32)
    dx_all = xs_out - cx_out
    for z in range(H):
        sl = rgba[z]
        if not (sl[..., 3] > 0).any():
            continue
        dy_all = (ys_out - (cy_base - z * spacing)) / squash
        sx = np.rint(cx_in + dx_all * cos_a - dy_all * sin_a).astype(np.int32)
        sy = np.rint(cy_in + dx_all * sin_a + dy_all * cos_a).astype(np.int32)
        in_b = (sx >= 0) & (sx < W) & (sy >= 0) & (sy < L)
        hit = np.zeros((ch, cw), dtype=bool)
        hit[in_b] = sl[sy[in_b], sx[in_b], 3] >= 128
        buf[hit] = sl[sy[hit], sx[hit]]
    if outline:
        alpha = buf[..., 3] >= 128
        p = np.pad(alpha, 1, mode="constant", constant_values=False)
        edge = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~alpha
        buf[edge] = (24, 24, 27, 255)
    ys, xs = np.nonzero(buf[..., 3] >= 128)
    if len(ys) > 0:
        buf = buf[max(0, int(ys.min()) - 2) : min(ch, int(ys.max()) + 3), max(0, int(xs.min()) - 2) : min(cw, int(xs.max()) + 3)]
    im = Image.fromarray(buf)
    if scale > 1:
        im = im.resize((im.width * scale, im.height * scale), Image.Resampling.NEAREST)
    return im


def generate_panda_icons():
    """Generate crisp supersampled AimHSK Panda Mascot icons for Web, iOS, and Android."""
    S = 1024
    im = Image.new("RGBA", (S, S), (220, 38, 38, 255))  # Imperial Crimson backdrop
    d = ImageDraw.Draw(im)
    # Warm parchment gold-framed badge
    d.rounded_rectangle([64, 64, S - 64, S - 64], radius=180, fill=(250, 246, 238, 255), outline=(24, 24, 27, 255), width=26)
    # Panda ears
    d.ellipse([190, 170, 390, 370], fill=(28, 30, 38, 255), outline=(24, 24, 27, 255), width=18)
    d.ellipse([S - 390, 170, S - 190, 370], fill=(28, 30, 38, 255), outline=(24, 24, 27, 255), width=18)
    # Panda head
    d.ellipse([210, 235, S - 210, S - 190], fill=(255, 255, 255, 255), outline=(24, 24, 27, 255), width=24)
    # Red imperial headband with golden badge
    d.arc([215, 235, S - 215, S - 210], start=202, end=338, fill=(220, 38, 38, 255), width=56)
    d.ellipse([S // 2 - 48, 244, S // 2 + 48, 340], fill=(248, 200, 62, 255), outline=(24, 24, 27, 255), width=16)
    # Panda dark eye patches
    d.ellipse([300, 415, 455, 585], fill=(28, 30, 38, 255))
    d.ellipse([S - 455, 415, S - 300, 585], fill=(28, 30, 38, 255))
    # Bright pupils
    d.ellipse([360, 458, 412, 510], fill=(255, 255, 255, 255))
    d.ellipse([S - 412, 458, S - 360, 510], fill=(255, 255, 255, 255))
    # Cute pink cheeks
    d.ellipse([255, 575, 340, 635], fill=(248, 152, 172, 255))
    d.ellipse([S - 340, 575, S - 255, 635], fill=(248, 152, 172, 255))
    # Nose & happy smile
    d.ellipse([S // 2 - 46, 560, S // 2 + 46, 620], fill=(28, 30, 38, 255))
    d.arc([S // 2 - 90, 585, S // 2 + 90, 700], start=20, end=160, fill=(24, 24, 27, 255), width=18)

    rgb = im.convert("RGB")
    (ROOT / "public" / "icons").mkdir(parents=True, exist_ok=True)
    rgb.resize((512, 512), Image.Resampling.LANCZOS).save(ROOT / "public" / "icons" / "icon-512.png")
    rgb.resize((192, 192), Image.Resampling.LANCZOS).save(ROOT / "public" / "icons" / "icon-192.png")
    rgb.resize((180, 180), Image.Resampling.LANCZOS).save(ROOT / "src" / "app" / "apple-icon.png")

    # Android mipmap icons
    res_dir = ROOT / "android" / "app" / "src" / "main" / "res"
    for folder, px in [("mipmap-mdpi", 48), ("mipmap-hdpi", 72), ("mipmap-xhdpi", 96), ("mipmap-xxhdpi", 144), ("mipmap-xxxhdpi", 192)]:
        dpath = res_dir / folder
        dpath.mkdir(parents=True, exist_ok=True)
        scaled = rgb.resize((px, px), Image.Resampling.LANCZOS)
        scaled.save(dpath / "ic_launcher.png")
        scaled.save(dpath / "ic_launcher_round.png")
    print("Generated supersampled AimHSK Panda icons for Web & Android.")


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PORTRAIT_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_PATH.parent.mkdir(parents=True, exist_ok=True)

    builders = {
        "hero_knight": build_hero_knight,
        "hero_axe": build_hero_axe,
        "hero_assassin": build_hero_assassin,
        "hero_mage": build_hero_mage,
        "skill_knight": build_skill_knight,
        "skill_axe": build_skill_axe,
        "skill_assassin": build_skill_assassin,
        "skill_mage": build_skill_mage,
        "prop_jiangnan_house": build_jiangnan_house,
        "prop_willow": build_willow,
        "prop_peach_tree": build_peach_tree,
        "prop_sampan": build_sampan,
        "prop_changan_gate": build_changan_gate,
        "prop_red_lantern": build_red_lantern,
        "prop_teahouse": build_teahouse,
        "prop_pagoda": build_pagoda,
        "prop_bamboo_scroll": build_bamboo_scroll,
        "prop_lotus_lantern": build_lotus_lantern,
        "prop_imperial_hall": build_imperial_hall,
        "prop_dragon_pillar": build_dragon_pillar,
    }

    manifest: dict[str, dict] = {}
    volumes: dict[str, VoxelVolume] = {}
    for name, fn in builders.items():
        vol = fn()
        volumes[name] = vol
        manifest[name] = save_stack(vol, name)
        print(f"Exported {name:20s}: {vol.W}x{vol.L} x {vol.H} slices ({int(vol.occ.sum())} voxels)")

    for hk in ("knight", "axe", "assassin", "mage"):
        im = render_stack_preview(volumes[f"hero_{hk}"], turn_deg=-28, scale=3, outline=True)
        sq = Image.new("RGBA", (192, 192), (0, 0, 0, 0))
        im.thumbnail((176, 176), Image.Resampling.NEAREST)
        sq.paste(im, ((192 - im.width) // 2, (192 - im.height) // 2), im)
        sq.save(PORTRAIT_DIR / f"{hk}.png")

    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    generate_panda_icons()

    # Visual verification showcase sheet
    sheet = Image.new("RGBA", (1400, 1080), (245, 240, 228, 255))
    draw = ImageDraw.Draw(sheet)
    draw.text((24, 14), "AIMHSK CHINESE SPRITE-STACKED HEROES (3 ANGLES EACH)", fill=(24, 24, 27, 255))
    labels = {"knight": "VO DANG", "axe": "QUAN VU", "assassin": "HIEP NU", "mage": "HOC SI"}
    for i, hk in enumerate(("knight", "axe", "assassin", "mage")):
        bx = 24 + i * 340
        draw.rectangle([bx, 38, bx + 324, 290], fill=(255, 252, 244, 255), outline=(24, 24, 27, 255), width=2)
        draw.text((bx + 10, 44), labels[hk], fill=(24, 24, 27, 255))
        for j, ang in enumerate((-30, 35, 155)):
            im = render_stack_preview(volumes[f"hero_{hk}"], turn_deg=ang, scale=2)
            sheet.paste(im, (bx + 12 + j * 102 + (96 - im.width) // 2, 68 + (210 - im.height) // 2), im)

    draw.text((24, 306), "AIMHSK CHINESE SKILL VFX (TAIJI / DRAGON HALBERD / LOTUS / BAGUA)", fill=(24, 24, 27, 255))
    for i, sk in enumerate(("skill_knight", "skill_axe", "skill_assassin", "skill_mage")):
        bx = 24 + i * 340
        draw.rectangle([bx, 330, bx + 324, 520], fill=(24, 24, 38, 255), outline=(24, 24, 27, 255), width=2)
        draw.text((bx + 10, 336), sk.upper(), fill=(250, 245, 232, 255))
        for j, ang in enumerate((-25, 45)):
            im = render_stack_preview(volumes[sk], turn_deg=ang, scale=2, outline=False)
            sheet.paste(im, (bx + 26 + j * 140 + (120 - im.width) // 2, 360 + (145 - im.height) // 2), im)

    draw.text((24, 536), "HSK 1-4 CHINESE LANDMARKS (JIANGNAN / CHANG'AN / WEST LAKE / FORBIDDEN CITY)", fill=(24, 24, 27, 255))
    props = [
        "prop_jiangnan_house", "prop_willow", "prop_peach_tree", "prop_sampan", "prop_changan_gate", "prop_red_lantern",
        "prop_teahouse", "prop_pagoda", "prop_bamboo_scroll", "prop_lotus_lantern", "prop_imperial_hall", "prop_dragon_pillar",
    ]
    for idx, pk in enumerate(props):
        row, col = idx // 6, idx % 6
        bx, by = 24 + col * 226, 560 + row * 250
        draw.rectangle([bx, by, bx + 216, by + 236], fill=(255, 252, 244, 255), outline=(24, 24, 27, 255), width=2)
        draw.text((bx + 8, by + 6), pk.replace("prop_", ""), fill=(24, 24, 27, 255))
        im = render_stack_preview(volumes[pk], turn_deg=-26, scale=2)
        im.thumbnail((196, 196), Image.Resampling.NEAREST)
        sheet.paste(im, (bx + (216 - im.width) // 2, by + 28 + (200 - im.height) // 2), im)

    sheet.save(PREVIEW_PATH)
    print(f"Saved AimHSK showcase to {PREVIEW_PATH}")


if __name__ == "__main__":
    main()
