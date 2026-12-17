#!/usr/bin/env python3
"""生成 PWA 图标：橙色圆角方底 + 白色哑铃几何形（纯 Pillow 绘制，中心于 512 画布后缩放）。"""
from PIL import Image, ImageDraw

ACCENT = (255, 138, 61, 255)
BG = (18, 16, 14, 255)
WHITE = (255, 255, 255, 255)


def draw(size: int) -> Image.Image:
    s = 512
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # 圆角方底（留边距，maskable 安全区内图形居中）
    r = 112
    d.rounded_rectangle([16, 16, s - 16, s - 16], radius=r, fill=ACCENT)
    # 哑铃：横杆
    cy = s // 2
    bar_h = 34
    d.rounded_rectangle([118, cy - bar_h // 2, s - 118, cy + bar_h // 2], radius=bar_h // 2, fill=WHITE)
    # 两侧圆盘：内大外小
    def plates(cx):
        d.rounded_rectangle([cx - 26, cy - 118, cx + 26, cy + 118], radius=26, fill=WHITE)
        d.rounded_rectangle([cx - 78, cy - 84, cx - 38, cy + 84], radius=20, fill=WHITE)
    plates(150)
    # 右侧镜像
    d.rounded_rectangle([s - 176, cy - 118, s - 124, cy + 118], radius=26, fill=WHITE)
    d.rounded_rectangle([s - 124, cy - 84, s - 84, cy + 84], radius=20, fill=WHITE)
    return img.resize((size, size), Image.LANCZOS)


def main():
    import os
    out = os.path.join(os.path.dirname(__file__), "..", "public")
    for name, size in [("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180)]:
        path = os.path.join(out, name)
        draw(size).save(path)
        print("wrote", path, size)


if __name__ == "__main__":
    main()
