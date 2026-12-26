#!/usr/bin/env python3
"""Codex 直接產的透明底圖：檢查透明度、把物件內部補成不透明、依名稱切開，並做深淺底檢查圖。
用法：uv run -q --with pillow --with numpy --with scipy python cutout.py <原圖.png> <輸出資料夾> <名稱> [名稱 …]
  名稱給一個＝整張裁成一件；給多個＝由上到下、同一排由左到右切成那幾件，數量不合就停下
輸出：<輸出資料夾>/<名稱>.png、<原圖檔名>.check.png"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

CLEAR, SOLID = 8, 247   # Codex 的背景會有 1～3 的殘值、物件內部是 247～254
MINIMUM = 400           # 小於這個像素數的碎點不算一件

if len(sys.argv) < 4:
    sys.exit(__doc__)
source, folder, names = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
image = Image.open(source)
if image.mode != 'RGBA' or np.asarray(image)[..., 3].min() > CLEAR:
    sys.exit(f'{source} 沒有透明底，請重產（提示詞要寫 fully TRANSPARENT background, real alpha channel）')
a = np.array(image)
alpha = a[..., 3]
alpha[alpha <= CLEAR] = 0
alpha[alpha >= SOLID] = 255
a[alpha == 0] = 0

labels, count = ndimage.label(alpha > 0, structure=np.ones((3, 3)))
sizes = ndimage.sum(alpha > 0, labels, range(1, count + 1))
parts = [(i + 1, box) for i, (box, size) in enumerate(zip(ndimage.find_objects(labels), sizes)) if size >= MINIMUM]
if len(names) == 1:
    keep = np.isin(labels, [i for i, _ in parts])
    ys, xs = np.where(keep)
    pieces = [(keep, (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)))]
else:
    if len(parts) != len(names):
        sys.exit(f'圖上有 {len(parts)} 件，名稱給了 {len(names)} 個')
    rows = []   # 垂直範圍重疊的算同一排
    for index, box in sorted(parts, key=lambda part: part[1][0].start):
        middle = (box[0].start + box[0].stop) / 2
        row = next((r for r in rows if r[0][1][0].start <= middle <= r[0][1][0].stop), None)
        rows.append([(index, box)]) if row is None else row.append((index, box))
    ordered = [part for row in rows for part in sorted(row, key=lambda part: part[1][1].start)]
    pieces = [(labels == index, box) for index, box in ordered]

folder.mkdir(parents=True, exist_ok=True)
results = []
for name, (mask, box) in zip(names, pieces):
    piece = a[box].copy()
    piece[~mask[box]] = 0
    result = Image.fromarray(piece)
    result.save(folder / f'{name}.png')
    results.append(result)
    print(name, *result.size)

width = max(result.width for result in results) + 40
height = sum(result.height + 20 for result in results) + 20
check = Image.new('RGB', (width * 2, height), (245, 240, 230))
check.paste((30, 40, 60), (width, 0, width * 2, height))
y = 20
for result in results:
    for x in (20, width + 20):
        check.paste(result, (x, y), result)
    y += result.height + 20
check.save(folder / f'{source.stem}.check.png')
