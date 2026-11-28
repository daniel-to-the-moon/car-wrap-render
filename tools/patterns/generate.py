"""Generate the CC0 wrap catalog. Run with Python 3.12 from any directory."""

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageColor, ImageDraw

SIZE = 2048
DEFAULT_OUTPUT = Path(__file__).resolve().parents[2] / "assets" / "patterns"

# Each row supplies a named design and its palette.
CATALOG = {
    "racing": (
        ("赤焰赛道", "#171820 #CE2537 #FFF0E0"),
        ("蓝白冲刺", "#104285 #48B9DC #F6F6EC"),
        ("金色终点", "#202520 #D9A33D #FBDF91"),
        ("珊瑚弯道", "#30203C #ED735E #FFCCAA"),
        ("银翼竞速", "#1C2337 #909AAC #DCE8F2"),
    ),
    "camo": (
        ("松林迷彩", "#21382F #496549 #84936B #BDB28E"),
        ("沙丘迷彩", "#564234 #987251 #C8A87E #E5D1AC"),
        ("极地迷彩", "#3D5362 #7C9DA4 #BBD3D2 #EAF3EF"),
        ("都市迷彩", "#26272D #434752 #767E89 #B1BAC4"),
        ("暮紫迷彩", "#30243D #645271 #A56D86 #D5A4A7"),
    ),
    "geometry": (
        ("日落折面", "#302A48 #B55068 #F9A158"),
        ("海盐拼角", "#193E55 #3DA6AD #DBEBDC"),
        ("黄铜切面", "#332A25 #AC7139 #F4CB78"),
        ("蓝莓晶格", "#242046 #5949A6 #B59BEF"),
        ("翡翠切片", "#163A35 #22796C #7DC299"),
    ),
    "gradient": (
        ("日出渐层", "#351A53 #DD526F #FFD08E"),
        ("深海渐层", "#0B1C38 #17697A #A8E1CE"),
        ("玫瑰渐层", "#451431 #B74383 #FBD7C8"),
        ("极光渐层", "#1E205E #366EB5 #9FE9C1"),
        ("沙漠渐层", "#52262C #BA6E49 #F7DE9B"),
    ),
    "streamline": (
        ("潮汐流线", "#132B48 #2FB7BA #BCD8D4"),
        ("橙色气流", "#341C2D #E55D35 #FFB77B"),
        ("高山风迹", "#223531 #729E83 #DDDEB6"),
        ("紫夜流光", "#211C42 #8875D3 #E1C1FE"),
        ("冰河曲线", "#18374B #5599BB #C7E8F1"),
    ),
    "grid": (
        ("薄荷圆点", "#19372F #5DAB8C #C6E2B9"),
        ("蜜柚方格", "#442833 #EF826D #FCD493"),
        ("夜蓝星点", "#191D3B #727AC4 #D5DBF6"),
        ("银灰网格", "#2A2F37 #697584 #C8D0D4"),
        ("洋红点阵", "#46233F #C9598C #FFE2CC"),
    ),
}


def racing(image, colors, variant, rng):
    draw = ImageDraw.Draw(image)
    for index, width in enumerate((290, 45, 106)):
        left = 220 + variant * 135 + index * 310
        slope = (variant - 2) * 100
        draw.polygon(
            [
                (left, 0),
                (left + width, 0),
                (left + width + slope, SIZE),
                (left + slope, SIZE),
            ],
            fill=colors[1 + index % 2],
        )


def camo(image, colors, variant, rng):
    draw = ImageDraw.Draw(image)
    for index in range(58):
        center_x, center_y = rng.integers(-100, SIZE + 100, size=2)
        radius_x, radius_y = rng.integers(100, 365, size=2)
        angles = np.linspace(0, 2 * np.pi, 12, endpoint=False)
        radii = rng.uniform(0.65, 1.2, size=12)
        points = [
            (
                int(center_x + radius_x * radius * np.cos(angle)),
                int(center_y + radius_y * radius * np.sin(angle)),
            )
            for angle, radius in zip(angles, radii, strict=True)
        ]
        draw.polygon(points, fill=colors[1 + index % (len(colors) - 1)])


def geometry(image, colors, variant, rng):
    draw = ImageDraw.Draw(image)
    step = (342, 410, 512, 256, 683)[variant]
    for row, y in enumerate(range(0, SIZE, step)):
        for column, x in enumerate(range(0, SIZE, step)):
            color = colors[(row + column) % len(colors)]
            draw.rectangle((x, y, x + step - 1, y + step - 1), fill=color)
            corners = [(x, y), (x + step, y), (x + step, y + step), (x, y + step)]
            start = (row + column + variant) % 4
            draw.polygon(
                [corners[(start + offset) % 4] for offset in range(3)],
                fill=colors[(row + column + 1) % len(colors)],
            )


def gradient(image, colors, variant, rng):
    axis = np.linspace(0, 1, SIZE)
    x, y = axis[np.newaxis, :], axis[:, np.newaxis]
    field = (
        lambda: np.broadcast_to(x, (SIZE, SIZE)),
        lambda: (x + y) / 2,
        lambda: np.hypot(x - 0.5, y - 0.5) * np.sqrt(2),
        lambda: np.broadcast_to(y, (SIZE, SIZE)),
        lambda: (1 - x + y) / 2,
    )[variant]()
    stops = np.linspace(0, 1, len(colors))
    rgb = [ImageColor.getrgb(color) for color in colors]
    channels = [
        np.interp(field, stops, [color[channel] for color in rgb])
        for channel in range(3)
    ]
    values = np.rint(np.stack(channels, axis=-1)).astype(np.uint8)
    image.paste(Image.fromarray(values))


def streamline(image, colors, variant, rng):
    draw = ImageDraw.Draw(image)
    step = 164 + variant * 23
    for index, base in enumerate(range(-step, SIZE + step * 2, step)):
        path = [
            (x, int(base + (75 + variant * 25) * np.sin(x / 370 + base / 640)))
            for x in range(0, SIZE + 9, 8)
        ]
        draw.line(path, fill=colors[1 + index % 2], width=(14, 31, 56)[index % 3])


def grid(image, colors, variant, rng):
    draw = ImageDraw.Draw(image)
    step = (180, 225, 145, 205, 265)[variant]
    if variant == 3:
        for position in range(step // 2, SIZE, step):
            draw.line((position, 0, position, SIZE), fill=colors[1], width=15)
            draw.line((0, position, SIZE, position), fill=colors[2], width=9)
        return

    shape = draw.rectangle if variant == 1 else draw.ellipse
    for row, y in enumerate(range(step // 2, SIZE, step)):
        for column, x in enumerate(range(step // 2, SIZE, step)):
            radius = step // (4 + (row + column) % 3)
            shape(
                (x - radius, y - radius, x + radius, y + radius),
                fill=colors[1 + (row + column) % 2],
            )


RENDERERS = {
    "racing": racing,
    "camo": camo,
    "geometry": geometry,
    "gradient": gradient,
    "streamline": streamline,
    "grid": grid,
}


def generate(output: Path) -> None:
    output.mkdir(parents=True, exist_ok=True)
    index = []
    rng = np.random.default_rng(12030)
    for style, designs in CATALOG.items():
        for variant, (name, palette) in enumerate(designs):
            identifier = f"{style}-{variant + 1:02}"
            colors = palette.split()
            folder = output / identifier
            folder.mkdir(exist_ok=True)
            image = Image.new("RGBA", (SIZE, SIZE), colors[0])
            RENDERERS[style](image, colors, variant, rng)
            image.save(folder / "texture.png", compress_level=9)
            thumbnail = image.resize((256, 256), Image.Resampling.LANCZOS)
            thumbnail.save(folder / "thumbnail.png", compress_level=9)
            index.append(
                {
                    "id": identifier,
                    "name": name,
                    "texture": f"{identifier}/texture.png",
                    "thumbnail": f"{identifier}/thumbnail.png",
                    "palette": colors,
                    "license": "CC0-1.0",
                }
            )
    (output / "index.json").write_text(
        json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    generate(parser.parse_args().output)
