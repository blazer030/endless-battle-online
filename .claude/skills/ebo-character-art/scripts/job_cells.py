#!/usr/bin/env python3
"""職業戰鬥圖後製：三張 2×2 → 11 格切圖 → 加白邊的長條。
輸入：<前綴>-A.png、-B.png、-C.png（Codex 的成品）、同一動作模板的切格資料夾（只用來對齊大小）、輸出資料夾
輸出：cell0～10.png（待機 行走 施法 舉起 揮擊 集氣 受擊 閃避 倒下 勝利 喝藥）、
      battle-plain.webp／battle-rim.webp（11 格，遊戲用的格序）、drink-plain.webp／drink-rim.webp、battle.json、library-strip.webp（素材庫用）、review.png
uv run -q --with pillow --with numpy --with scipy python job_cells.py <前綴> <模板切格資料夾> <輸出資料夾> [2=<另一張 2×2.png> …] [x9=1.03 …]
  2=檔案：第 2 格改取另一張的同位置那格，其餘不動；x9=倍數：第 9 格再乘一個倍率"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps
from scipy import ndimage

GROUPS = {'A': [0, 1, 2, 3], 'B': [4, 5, 6, 7], 'C': [8, 9, 10]}
GAME_ORDER = [0, 1, 1, 3, 4, 5, 6, 7, 8, 9, 2]  # 遊戲的 11 格：第 2 格不用、施法在最後
BODY_HEIGHT = 280 / 1.0666666666666667          # 待機時頭頂到腳底的高，跟男戰士一樣
RIM, CLOSE = 6, 5                               # 白邊粗細、補小縫
WHITE, EDGE = (255, 253, 247), (205, 196, 180)
LIBRARY_SCALE = 300 / 342                       # 素材庫各組同一倍率，不要縮成同格高


def remove_background(image):
    a = np.array(image.convert('RGBA')).astype(int)
    if a[2, 2, 3] == 0:  # Codex 直接給透明底：只挖掉被填成純白的大塊（法杖的環）
        white = (a[..., :3].min(-1) > 244) & (a[..., 3] > 200)
        labels, count = ndimage.label(white)
        for i, size in enumerate(ndimage.sum(white, labels, range(1, count + 1)), 1):
            if size > 900:
                hole = labels == i
                edge = ndimage.binary_dilation(hole, iterations=2) & ~hole
                a[hole, 3] = 0
                a[edge, 3] = np.minimum(a[edge, 3], np.clip((255 - a[edge][:, :3].min(-1)) * 3, 0, 255))
                print('  挖空一塊純白', int(size), '像素，請看圖確認')
        a[a[..., 3] < 24, 3] = 0
        return Image.fromarray(a.astype(np.uint8)), True
    white = (a[..., :3].min(-1) > 232) & (np.ptp(a[..., :3], axis=-1) < 18)
    labels, _ = ndimage.label(white)
    border = set(np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))) - {0}
    background = np.isin(labels, list(border))
    near = ndimage.binary_dilation(background) & ~background
    alpha = np.where(background, 0, 255).astype(float)
    alpha[near] = np.clip((255 - a[..., :3].min(-1)[near]) * 3.0, 0, 255)
    a[..., 3] = alpha
    return Image.fromarray(a.astype(np.uint8)), False


def keep_large(image):
    a = np.array(image)
    mask = a[..., 3] > 40
    labels, count = ndimage.label(mask)
    if not count:
        sys.exit('有一格是空的，請先看原圖')
    sizes = ndimage.sum(mask, labels, range(1, count + 1))
    a[~np.isin(labels, [i + 1 for i, s in enumerate(sizes) if s > max(1500, sizes.max() * .01)]), 3] = 0
    image = Image.fromarray(a)
    return image.crop(image.getbbox())


def cut_sheet(path):
    """一張 2×2 切成四格；透明底時依整塊的重心歸格，武器超出格線也不會被切斷。"""
    image, transparent = remove_background(Image.open(path))
    width, height = image.size
    if transparent:
        a = np.array(image)
        labels, count = ndimage.label(a[..., 3] > 40)
        centers = ndimage.center_of_mass(labels > 0, labels, range(1, count + 1))
        owner = np.array([-1] + [int(y >= height / 2) * 2 + int(x >= width / 2) for y, x in centers])[labels]
    cells = []
    for i in range(4):
        if transparent:
            part = a.copy()
            part[owner != i, 3] = 0
            part = Image.fromarray(part)
        else:
            part = image.crop(((i % 2) * width // 2, (i // 2) * height // 2, (i % 2 + 1) * width // 2, (i // 2 + 1) * height // 2))
        cells.append(part)
    return cells


def soft_edge(image):
    """保留原圖平滑的邊；切成硬邊的話，細的武器看起來會有顆粒。"""
    a = np.array(image)
    near_solid = ndimage.binary_dilation(a[..., 3] >= 200, iterations=2)
    a[..., 3] = np.where(near_solid & (a[..., 3] >= 16), np.where(a[..., 3] >= 240, 255, a[..., 3]), 0)
    labels, count = ndimage.label(a[..., 3] > 0)
    for i, size in enumerate(ndimage.sum(a[..., 3] > 0, labels, range(1, count + 1)), 1):
        if size < 1500:
            a[labels == i, 3] = 0
    image = Image.fromarray(a)
    return image.crop(image.getbbox())


def feet(image):
    """腳底列（排除劍尖這種細長的）與腳的左右中點。"""
    a = np.asarray(image.getchannel('A')) > 128
    widths, height = a.sum(axis=1), a.shape[0]
    base = max(y for y in range(height) if widths[y] >= max(6, a.shape[1] * .04))
    columns = np.nonzero(a[max(0, base - int(height * .12)):base + 1].sum(axis=0) >= 4)[0]
    return base, (columns.min() + columns.max()) / 2


def add_rim(image):
    pad = RIM + CLOSE + 4
    big = Image.new('RGBA', (image.width + 2 * pad, image.height + 2 * pad))
    big.paste(image, (pad, pad))
    grown = ndimage.binary_dilation(np.asarray(big.getchannel('A')) > 40, iterations=RIM + CLOSE)
    grown = ndimage.binary_fill_holes(ndimage.binary_erosion(grown, iterations=CLOSE))
    layer = Image.new('RGBA', big.size)
    for color, mask in ((EDGE, ndimage.binary_dilation(grown)), (WHITE, grown)):
        flat = Image.new('RGBA', big.size, color + (0,))
        flat.putalpha(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7)))
        layer.alpha_composite(flat)
    layer.alpha_composite(big)
    return layer, pad


def resized(image, scale):
    return image.resize((max(1, round(image.width * scale)), max(1, round(image.height * scale))), Image.LANCZOS)


def assemble(prefix, template, swaps, factors):
    """三張各自對齊模板的人物高度，組成同一比例的 11 格。"""
    models = [Image.open(Path(template) / f'cell{i}.png').convert('RGBA') for i in range(11)]
    models = [m.crop(m.getbbox()) for m in models]
    figures = {}
    sources = [(f'{prefix}-{g}.png', indexes, None) for g, indexes in GROUPS.items()]
    sources += [(path, next(ix for ix in GROUPS.values() if i in ix), i) for i, path in swaps.items()]
    for path, indexes, only in sources:
        cells = cut_sheet(path)
        got = [(i, keep_large(cells[k])) for k, i in enumerate(indexes) if only is None or i == only or i not in swaps]
        if only is None:
            ratios = [models[i].height / f.height for i, f in got]
        else:  # 換格的那張：照其他格現在的大小對齊
            ratios = [figures[i].height / f.height for i, f in got if i not in swaps]
        scale = float(np.median(ratios))
        print(Path(path).name, '倍率', round(scale, 3), '各格', [round(r, 2) for r in ratios])
        for i, figure in got:
            if (only is None and i not in swaps) or i == only:
                figures[i] = resized(figure, scale * factors.get(i, 1.0))
    result = []
    for i in range(11):
        cell = Image.new('RGBA', (figures[i].width + 8, figures[i].height + 8))
        cell.alpha_composite(figures[i], (4, 4))
        result.append(soft_edge(cell))
    return result


def snapped(image):
    a = np.asarray(image).copy()
    a[..., 3] = np.where(a[..., 3] >= 240, 255, a[..., 3])
    return Image.fromarray(a)


def frame_height(image):
    box = image.getbbox()
    return box[3] - box[1]


def main(prefix, template, output, *options):
    options = dict(o.split('=', 1) for o in options)
    factors = {int(k[1:]): float(v) for k, v in options.items() if k.startswith('x')}
    swaps = {int(k): v for k, v in options.items() if not k.startswith('x')}
    output = Path(output)
    output.mkdir(parents=True, exist_ok=True)
    cells = assemble(prefix, template, swaps, factors)
    for i, cell in enumerate(cells):
        cell.save(output / f'cell{i}.png')

    # 照身體高定倍率：頭頂（比杖頭、刀尖寬的那列）到腳底，不讓舉高的武器把人縮小
    padded = [ImageOps.expand(snapped(c), 2) for c in cells]
    widths = (np.asarray(padded[0].getchannel('A')) > 128).sum(axis=1)
    top = min(y for y in range(len(widths)) if widths[y] >= widths.max() * .3)
    base, _ = feet(padded[0])
    scale = BODY_HEIGHT * ((base + 1) / (base - top + 1)) / (base + 1)
    frames = [resized(padded[i], scale) for i in GAME_ORDER]
    anchors = [feet(f) for f in frames]
    pad = RIM + CLOSE + 8
    half = max(max(x for _, x in anchors), max(f.width - x for f, (_, x) in zip(frames, anchors))) + pad
    up = max(b for b, _ in anchors) + pad
    cell_width, cell_height = int(2 * half), int(up + max(f.height - b for f, (b, _) in zip(frames, anchors)) + pad)

    def strips(images):
        plain = Image.new('RGBA', (cell_width * len(images), cell_height))
        rimmed = plain.copy()
        for i, image in enumerate(images):
            b, center = feet(image)
            x, y = round(i * cell_width + cell_width / 2 - center), round(up - b)
            inside = i * cell_width + RIM <= x <= (i + 1) * cell_width - image.width - RIM and RIM <= y <= cell_height - image.height - RIM
            if not inside:
                sys.exit(f'第 {i} 張超出格子，請看圖')
            plain.alpha_composite(image, (x, y))
            rim, extra = add_rim(image)
            left, upper = x - extra, y - extra
            crop = (max(0, -left), max(0, -upper))
            rimmed.alpha_composite(rim, (max(0, left), max(0, upper)), crop)
        return plain, rimmed

    plain, rimmed = strips(frames)
    drink_plain, drink_rim = strips([resized(cells[10], frame_height(frames[0]) / cells[0].height)])
    plain.save(output / 'battle-plain.webp', lossless=True)
    rimmed.save(output / 'battle-rim.webp', lossless=True)
    drink_plain.save(output / 'drink-plain.webp', lossless=True)
    drink_rim.save(output / 'drink-rim.webp', lossless=True)
    meta = {'cellW': cell_width, 'cellH': cell_height, 'anchorY': round(up / cell_height, 4), 'frames': 11}
    (output / 'battle.json').write_text(json.dumps(meta))
    full = Image.new('RGBA', (cell_width * 12, cell_height))
    full.paste(rimmed, (0, 0))
    full.paste(drink_rim, (cell_width * 11, 0))
    small = (round(cell_width * LIBRARY_SCALE), round(cell_height * LIBRARY_SCALE))
    full.resize((small[0] * 12, small[1]), Image.LANCZOS).save(output / 'library-strip.webp', quality=92)
    review = Image.new('RGBA', (cell_width * 6, cell_height * 2), (120, 150, 110, 255))
    for i in range(12):
        review.alpha_composite(full.crop((i * cell_width, 0, (i + 1) * cell_width, cell_height)), ((i % 6) * cell_width, (i // 6) * cell_height))
    review.convert('RGB').save(output / 'review.png')
    print(json.dumps(meta), '→', output)


if __name__ == '__main__':
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    main(*sys.argv[1:])
