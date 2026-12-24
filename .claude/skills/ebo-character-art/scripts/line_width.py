#!/usr/bin/env python3
"""把一張透明底圖的墨線補粗到指定寬度（單格放大重產、縮回來後會變細時用）。只會補粗，不會削細。
輸入：<圖.png> <目標線寬，像素> <輸出.png>；輸出：同尺寸 PNG。目標用 check_cells.py 量同一隻其他格的「外框線」
uv run -q --with pillow --with numpy --with scipy python line_width.py 單格.png 5.2 補粗.png"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

from check_cells import line_width

SMALL_PARTS = .35  # 眼睛、嘴這類小零件長粗的比例
PAD, ZOOM = 14, 3


def thicken(image, target):
    a = np.pad(np.array(image).astype(float), ((PAD, PAD), (PAD, PAD), (0, 0)))
    alpha, light = a[..., 3] / 255, a[..., :3].mean(2)
    line = np.clip((78 - light) / 30, 0, 1) * alpha
    solid = (light < 60) & (alpha > .95)
    ink = np.median(a[solid][:, :3], 0) if solid.any() else np.array([46, 34, 30.])
    big = np.array(Image.fromarray((line * 255).round().astype('uint8')).resize((a.shape[1] * ZOOM, a.shape[0] * ZOOM), Image.BICUBIC)) > 127
    labels, _ = ndimage.label(big)
    sizes = np.bincount(labels.ravel())
    if len(sizes) < 2:
        sys.exit('找不到墨線')
    outline = np.isin(labels, np.where(sizes > sizes[1:].max() * .15)[0]) & big
    far_outline = ndimage.distance_transform_edt(~outline) / ZOOM
    far_any = ndimage.distance_transform_edt(~big) / ZOOM

    def grow(radius):
        mask = ((far_outline <= radius) | (far_any <= radius * SMALL_PARTS)).astype('uint8') * 255
        added = np.maximum(np.array(Image.fromarray(mask).resize((a.shape[1], a.shape[0]), Image.BOX)) / 255., line)
        out_alpha = alpha + added * (1 - alpha)
        color = (a[..., :3] * (alpha * (1 - added))[..., None] + ink * added[..., None]) / np.maximum(alpha * (1 - added) + added, 1e-6)[..., None]
        color = np.where((line > .5)[..., None], a[..., :3], color)
        return Image.fromarray(np.dstack([color, out_alpha * 255]).round().clip(0, 255).astype('uint8'))

    low, high = 0., 4.
    for _ in range(9):
        middle = (low + high) / 2
        low, high = (middle, high) if line_width(grow(middle)) < target else (low, middle)
    return grow((low + high) / 2).crop((PAD, PAD, PAD + image.width, PAD + image.height))


if __name__ == '__main__':
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    source = Image.open(sys.argv[1]).convert('RGBA')
    before, target = line_width(source), float(sys.argv[2])
    if before >= target:
        sys.exit(f'現在 {before:.2f} 已經不比 {target} 細，沒有改；太粗請重畫')
    result = thicken(source, target)
    result.save(sys.argv[3])
    print(f'{before:.2f} → {line_width(result):.2f}')
