#!/usr/bin/env python3
"""量每格的頭大小（兩眼距離）與外框線粗細，跟定案的一組比。只量，不改圖。
輸入：一或多個 <名稱>=<長條-plain.webp>:<每格寬>；第一個當基準。輸出：文字表（格名照長條的順序）
uv run -q --with pillow --with numpy --with scipy python check_cells.py 女劍士=…/swordsman-f-plain.webp:360 新的=…/battle-plain.webp:366
眼睛量不到（閉眼、暈眼、側臉、面罩）顯示 -，要用眼睛看。"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage


NAMES = {11: '待機 （不用） 行走 舉起 揮擊 集氣 受擊 閃避 倒下 勝利 施法'.split(), 5: '待機 撲擊 施法 受擊 倒下'.split()}


def eye_distance(cell):
    a = np.array(cell.resize((cell.width * 3, cell.height * 3), Image.BICUBIC)).astype(int)
    dark = (a[..., :3].max(-1) < 80) & (a[..., 3] > 200)
    labels, _ = ndimage.label(dark)
    eyes = []
    for i, box in enumerate(ndimage.find_objects(labels), 1):
        height, width = box[0].stop - box[0].start, box[1].stop - box[1].start
        if 26 < height < 66 and 13 < width < 44 and (labels[box] == i).sum() / (height * width) > .6:
            below = a[box[0].stop + 4:box[0].stop + 14, box[1]]
            if (below[..., 0] > 195).mean() > .5:  # 眼睛下面是皮膚
                eyes.append(((box[1].start + box[1].stop) / 2, (box[0].start + box[0].stop) / 2, height))
    eyes.sort()
    pairs = [(q[0] - p[0]) / 3 for p in eyes for q in eyes if 45 < q[0] - p[0] < 120 and abs(q[1] - p[1]) < 25 and abs(p[2] - q[2]) < 9]
    return pairs[0] if len(pairs) == 1 else None


def line_width(cell):
    """沿外框往內走，量暗色有多厚，取中位數（避開黑衣服）。"""
    a = np.pad(np.array(cell).astype(float), ((4, 4), (4, 4), (0, 0)))
    alpha, light = a[..., 3] / 255, a[..., :3].mean(2)
    inside = ndimage.binary_fill_holes(alpha > .5)
    depth = ndimage.distance_transform_edt(inside)
    dark = np.clip((95 - light) / 50, 0, 1) * alpha
    gy, gx = np.gradient(ndimage.gaussian_filter(depth, 1.5))
    norm = np.hypot(gy, gx) + 1e-6
    ys, xs = np.where((depth > 0) & (depth <= 1))
    steps = np.arange(-1.5, 12, .25)
    rows = ys[:, None] + (gy / norm)[ys, xs][:, None] * steps
    columns = xs[:, None] + (gx / norm)[ys, xs][:, None] * steps
    widths = []
    for line in ndimage.map_coordinates(dark, [rows, columns], order=1):
        start = np.argmax(line > .5)
        if line[start] > .5:
            end = np.argmax(line[start:] < .3)
            widths.append(line[:start + end].sum() * .25 if end else 12)
    widths = np.array(widths)
    return float(np.median(widths[widths < 11])) if (widths < 11).any() else None


def main(*items):
    base = None
    for item in items:
        name, rest = item.split('=', 1)
        path, cell_width = rest.rsplit(':', 1)
        strip, cell_width = Image.open(path).convert('RGBA'), int(cell_width)
        if strip.width % cell_width:
            sys.exit(f'{path} 寬 {strip.width} 不是 {cell_width} 的倍數')
        cells = [strip.crop((x, 0, x + cell_width, strip.height)) for x in range(0, strip.width, cell_width)]
        eyes, lines = [eye_distance(c) for c in cells], [line_width(c) for c in cells]
        names = NAMES.get(len(cells), [str(i) for i in range(len(cells))])
        show = lambda values: '  '.join(f"{n} {'-' if v is None else f'{v:.1f}'}" for n, v in zip(names, values) if n != '（不用）')
        print(name, '\n  兩眼距離', show(eyes), '\n  外框線  ', show(lines))
        known = [v for v in eyes if v]
        if not known:
            print('  頭：量不到，用眼睛看')
            continue
        middle = float(np.median(known))
        base = base or middle
        ratio = middle / base
        print(f'  頭：中位 {middle:.1f}，是基準的 {ratio:.0%}', '← 超過 6%' if abs(ratio - 1) > .06 else '')
        odd = [n for n, v in zip(names, eyes) if v and abs(v / middle - 1) > .06 and n != '（不用）']
        if odd:
            print('  跟同組差超過 6% 的格：', '、'.join(odd))


if __name__ == '__main__':
    if len(sys.argv) < 2 or '=' not in sys.argv[1]:
        sys.exit(__doc__)
    main(*sys.argv[1:])
