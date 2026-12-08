"""Build the WoW-derived theme assets for the WFRP apps.

Reads textures, icons and fonts from local World of Warcraft exports and writes
web-ready files into packages/shared/src/theme/wow/ (gitignored: these are
Blizzard assets and must not be committed).

Usage:
    python scripts/wow-theme/build_assets.py

Source folders can be overridden with environment variables:
    WOW_RAW     Classic-era wow.export output (lowercase .png)
    WOW_UI      clone of Gethe/wow-ui-textures (.PNG)
    WOW_FONTS   folder holding morpheus.ttf and frizqt__.ttf

Requires Pillow.
"""
from __future__ import annotations

import json
import os
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageEnhance, ImageFilter

REPO = Path(__file__).resolve().parents[2]
THEME = REPO / "packages" / "shared" / "src" / "theme"
OUT = THEME / "wow"
ICON_MANIFEST = THEME / "icons.json"

RAW = Path(os.environ.get("WOW_RAW", r"D:\Games\ProjectNorthshire.Local\WowRaw"))
UI = Path(os.environ.get("WOW_UI", r"D:\Games\ProjectNorthshire.Local\wow-ui-textures"))
FONTS = Path(os.environ.get(
    "WOW_FONTS",
    r"D:\Games\ProjectNorthshire.Local\GeneratedExports\S36NpcEra-1.15.9.70003-20261007-ui-F\fonts",
))


# --------------------------------------------------------------------------- helpers

def raw(rel: str) -> Image.Image:
    """Classic-era interface texture, e.g. 'dialogframe/ui-dialogbox-border'."""
    return Image.open(RAW / "interface" / f"{rel}.png").convert("RGBA")


def ui(rel: str) -> Image.Image:
    """Texture from the wow-ui-textures clone, e.g. 'QUESTFRAME/QuestBG'."""
    return Image.open(UI / f"{rel}.PNG").convert("RGBA")


def save(img: Image.Image, name: str) -> None:
    path = OUT / name
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, optimize=True)
    print(f"  {name:40s} {img.width}x{img.height}")


def tile(img: Image.Image, w: int, h: int) -> Image.Image:
    out = Image.new("RGBA", (w, h))
    for x in range(0, w, img.width):
        for y in range(0, h, img.height):
            out.paste(img, (x, y))
    return out


def seamless(img: Image.Image, size: int, margin: int = 48, flatten: int = 40) -> Image.Image:
    """Cut a seamless `size` x `size` tile out of a non-repeating texture.

    Large-scale light/dark variation is flattened first (otherwise the repeat
    is obvious), then the right and bottom margins are cross-faded into the
    left and top so the tile wraps.
    """
    need = size + margin
    src = img.convert("RGB")
    if src.width < need or src.height < need:
        src = src.resize((max(src.width, need), max(src.height, need)), Image.LANCZOS)
    src = src.crop((0, 0, need, need))
    mean = src.resize((1, 1), Image.BOX).getpixel((0, 0))
    high = ImageChops.subtract(src, src.filter(ImageFilter.GaussianBlur(flatten)), 1, 128)
    flat = ImageChops.add(high, Image.new("RGB", src.size, mean), 1, -128)

    ramp = Image.linear_gradient("L").resize((margin, margin))  # black (top) -> white (bottom)
    out = flat.crop((0, 0, size, size))
    # Left strip: fade from the pixels that lie just past the right edge.
    h_mask = ramp.rotate(90).resize((margin, size))
    out.paste(Image.composite(out.crop((0, 0, margin, size)),
                              flat.crop((size, 0, need, size)), h_mask), (0, 0))
    v_mask = ramp.resize((size, margin))
    wrapped = Image.new("RGB", (size, margin))
    wrapped.paste(flat.crop((0, size, size, need)), (0, 0))
    # The bottom-margin strip must itself be wrapped horizontally the same way.
    wrapped.paste(Image.composite(wrapped.crop((0, 0, margin, margin)),
                                  flat.crop((size, size, need, need)),
                                  ramp.rotate(90)), (0, 0))
    out.paste(Image.composite(out.crop((0, 0, size, margin)), wrapped, v_mask), (0, 0))
    return out.convert("RGBA")


def opaque(img: Image.Image, base: tuple[int, int, int]) -> Image.Image:
    out = Image.new("RGBA", img.size, base + (255,))
    out.alpha_composite(img)
    return out


def shade(img: Image.Image, brightness: float = 1.0, color: float = 1.0,
          tint: tuple[int, int, int] | None = None) -> Image.Image:
    alpha = img.getchannel("A")
    rgb = img.convert("RGB")
    if tint:
        rgb = ImageChops.multiply(rgb, Image.new("RGB", rgb.size, tint))
    rgb = ImageEnhance.Color(rgb).enhance(color)
    rgb = ImageEnhance.Brightness(rgb).enhance(brightness)
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    return out


def edge_cells(strip: Image.Image) -> dict[str, Image.Image]:
    """Split a WoW backdrop edge file into its 8 cells.

    Layout is left, right, top, bottom, TL, TR, BL, BR. The top and bottom
    cells are stored rotated, so they are turned back here.
    """
    c = strip.height
    names = ["l", "r", "t", "b", "tl", "tr", "bl", "br"]
    cells = {n: strip.crop((i * c, 0, (i + 1) * c, c)) for i, n in enumerate(names)}
    cells["t"] = cells["t"].rotate(-90)
    cells["b"] = cells["b"].rotate(-90)
    return cells


def bake_frame(strip: Image.Image, bg: Image.Image, inset: int, name: str,
               mid: int | None = None) -> None:
    """Bake an edge file and a background tile into one 9-slice image.

    The result is used with `border-image: url(...) <cell> fill / <cell>px round`.
    The background is baked in (clipped `inset` px inside the outer edge, the
    way WoW backdrops do it) so nothing shows outside the rounded corners.
    """
    cells = edge_cells(strip)
    c = strip.height
    mid = mid or bg.width
    size = c * 2 + mid
    out = Image.new("RGBA", (size, size))

    # Background, aligned so the centre slice starts on a tile boundary.
    field = tile(bg, mid * 3, mid * 3).crop((mid - c, mid - c, mid - c + size, mid - c + size))
    mask = Image.new("L", (size, size), 0)
    mask.paste(255, (inset, inset, size - inset, size - inset))
    out.paste(field, (0, 0), mask)

    border = Image.new("RGBA", (size, size))
    border.paste(cells["tl"], (0, 0))
    border.paste(cells["tr"], (size - c, 0))
    border.paste(cells["bl"], (0, size - c))
    border.paste(cells["br"], (size - c, size - c))
    border.paste(tile(cells["t"], mid, c), (c, 0))
    border.paste(tile(cells["b"], mid, c), (c, size - c))
    border.paste(tile(cells["l"], c, mid), (0, c))
    border.paste(tile(cells["r"], c, mid), (size - c, c))
    out.alpha_composite(border)
    save(out, name)


def crop_save(img: Image.Image, box: tuple[int, int, int, int], name: str) -> None:
    save(img.crop(box), name)


# --------------------------------------------------------------------------- build steps

def build_fonts() -> None:
    print("fonts")
    (OUT / "fonts").mkdir(parents=True, exist_ok=True)
    for src, dst in (("morpheus.ttf", "morpheus.ttf"), ("frizqt__.ttf", "frizqt.ttf")):
        data = (FONTS / src).read_bytes()
        if data[:4] != b"\x00\x01\x00\x00":
            sys.exit(f"{FONTS / src} is not a valid TrueType file; point WOW_FONTS at a good export")
        (OUT / "fonts" / dst).write_bytes(data)
        print(f"  fonts/{dst}")


def build_backgrounds() -> dict[str, Image.Image]:
    print("backgrounds")
    rock = opaque(raw("framegeneral/ui-background-rock"), (20, 18, 16))
    marble = opaque(ui("FrameGeneral/UI-Background-Marble"), (12, 11, 10))
    # QuestBG / achievement parchment: the clean middle, away from the burnt edges.
    quest = ui("QUESTFRAME/QuestBG").crop((20, 20, 290, 310))
    ach = ui("ACHIEVEMENTFRAME/UI-Achievement-Parchment-Horizontal").crop((24, 24, 488, 232))

    bgs = {
        "rock": shade(rock, 0.5, 0.8),
        "slate": shade(rock, 0.78, 0.7),
        "dialog": shade(marble, 1.25, 0.9),
        "parchment": shade(seamless(quest, 224, 40, 14), 1.02, 0.85),
        "parchment-dark": shade(seamless(ach, 160, 40, 14), 1.0, 0.9),
    }
    for key, img in bgs.items():
        save(img.convert("RGB"), f"bg-{key}.png")
    return bgs


def build_frames(bgs: dict[str, Image.Image]) -> None:
    print("frames")
    dialog = raw("dialogframe/ui-dialogbox-border")
    gold = raw("dialogframe/ui-dialogbox-gold-border")
    tooltip = raw("tooltips/ui-tooltip-border")

    bake_frame(dialog, bgs["dialog"], 11, "frame-dialog.png")
    bake_frame(gold, bgs["dialog"], 11, "frame-dialog-gold.png")
    bake_frame(dialog, bgs["parchment"], 11, "frame-dialog-parchment.png")
    bake_frame(gold, bgs["parchment"], 11, "frame-dialog-gold-parchment.png")
    bake_frame(tooltip, bgs["dialog"], 4, "frame-tooltip.png")
    bake_frame(tooltip, bgs["slate"], 4, "frame-tooltip-slate.png")
    bake_frame(tooltip, bgs["parchment"], 4, "frame-tooltip-parchment.png")
    bake_frame(tooltip, bgs["parchment-dark"], 4, "frame-tooltip-parchment-dark.png")
    # Border only (transparent centre) for wrapping arbitrary content such as the map.
    clear = Image.new("RGBA", (64, 64))
    bake_frame(dialog, bgs["slate"], 11, "frame-dialog-slate.png")
    bake_frame(dialog, clear, 11, "border-dialog.png")
    bake_frame(tooltip, clear, 4, "border-tooltip.png")


def build_controls() -> None:
    print("controls")
    for state in ("up", "down", "disabled"):
        crop_save(raw(f"buttons/ui-panel-button-{state}"), (0, 0, 80, 23), f"button-{state}.png")
    # The highlight is an additive glow on black: turn luminance into alpha.
    hl = raw("buttons/ui-panel-button-highlight").crop((0, 0, 80, 23))
    lum = hl.convert("L")
    glow = Image.new("RGBA", hl.size, (255, 190, 90, 0))
    glow.putalpha(lum.point(lambda v: min(255, int(v * 1.6))))
    save(glow, "button-highlight.png")

    crop_save(raw("buttons/ui-checkbox-up"), (3, 4, 28, 27), "checkbox.png")
    crop_save(raw("buttons/ui-checkbox-check"), (3, 4, 29, 27), "checkbox-check.png")
    crop_save(raw("buttons/ui-scrollbar-knob"), (5, 6, 26, 25), "scroll-knob.png")
    crop_save(raw("buttons/ui-panel-minimizebutton-up"), (6, 7, 25, 25), "close.png")
    crop_save(raw("buttons/ui-panel-minimizebutton-down"), (6, 7, 25, 25), "close-down.png")
    crop_save(raw("buttons/ui-plusbutton-up"), (0, 1, 15, 15), "plus.png")
    crop_save(raw("buttons/ui-minusbutton-up"), (0, 1, 15, 15), "minus.png")
    crop_save(raw("buttons/ui-quickslot2"), (12, 12, 52, 52), "slot.png")
    crop_save(raw("common/common-input-border"), (0, 0, 128, 20), "input.png")
    crop_save(raw("dialogframe/ui-dialogbox-header"), (58, 0, 198, 40), "header.png")
    crop_save(raw("dialogframe/ui-dialogbox-gold-header"), (58, 0, 198, 40), "header-gold.png")
    crop_save(raw("dialogframe/ui-dialogbox-divider"), (0, 0, 193, 16), "divider.png")
    save(ui("QUESTFRAME/UI-HorizontalBreak"), "flourish.png")
    save(ui("TARGETINGFRAME/UI-StatusBar"), "statusbar.png")
    crop_save(ui("PaperDollInfoFrame/UI-Character-Skills-BarBorder"), (2, 6, 255, 25), "bar-border.png")
    save(raw("dialogframe/ui-dialogbox-gold-dragon"), "dragon.png")
    save(ui("MainMenuBar/UI-MainMenuBar-EndCap-Human"), "endcap-lion.png")
    save(ui("MainMenuBar/UI-MainMenuBar-EndCap-Dwarf"), "endcap-gryphon.png")
    for coin in ("gold", "silver", "copper"):
        save(raw(f"moneyframe/ui-{coin}icon"), f"coin-{coin}.png")
    save(ui("CURSOR/Point"), "cursor-point.png")
    save(ui("CURSOR/Interact"), "cursor-interact.png")


def build_icons() -> None:
    print("icons")
    icon_dir = OUT / "icons"
    if icon_dir.exists():
        shutil.rmtree(icon_dir)
    icon_dir.mkdir(parents=True)
    manifest: dict[str, str] = json.loads(ICON_MANIFEST.read_text(encoding="utf-8"))
    src_dir = RAW / "interface" / "icons"
    missing = []
    for wow_name in sorted(set(manifest.values())):
        src = src_dir / f"{wow_name}.png"
        if not src.exists():
            # Not an item/spell icon: look through the other interface folders
            # (e.g. buttons/ui-grouploot-dice-up).
            found = sorted((RAW / "interface").glob(f"*/{wow_name}.png"))
            if not found:
                missing.append(wow_name)
                continue
            src = found[0]
        shutil.copyfile(src, icon_dir / f"{wow_name}.png")
    print(f"  {len(set(manifest.values())) - len(missing)} icons copied")
    if missing:
        sys.exit("icons.json references icons that do not exist: " + ", ".join(missing))


def main() -> None:
    for label, path in (("WOW_RAW", RAW), ("WOW_UI", UI), ("WOW_FONTS", FONTS)):
        if not path.exists():
            sys.exit(f"{label} folder not found: {path}")
    OUT.mkdir(parents=True, exist_ok=True)
    build_fonts()
    bgs = build_backgrounds()
    build_frames(bgs)
    build_controls()
    build_icons()
    print(f"done -> {OUT}")


if __name__ == "__main__":
    main()
