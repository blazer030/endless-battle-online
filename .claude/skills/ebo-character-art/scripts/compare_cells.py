#!/usr/bin/env python3
"""比對新舊兩組圖，列出哪幾格變了、變在哪一塊；回報「其他格沒動」之前跑。
輸入（擇一）：<舊資料夾> <新資料夾>（比 cell0.png～，換格後格寬變了也能用）；<舊長條> <新長條> <每格寬>（尺寸要相同）
輸出：每格相同，或改變的像素數與範圍
uv run -q --with pillow --with numpy python compare_cells.py out out2"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def load(path):
    image = np.array(Image.open(path).convert('RGBA')).astype(int)
    image[image[..., 3] == 0] = 0  # 全透明處的殘色不算
    return image


def report(name, old, new):
    if old.shape != new.shape:
        print(name, f'改變，尺寸 {old.shape[1]}×{old.shape[0]} → {new.shape[1]}×{new.shape[0]}')
        return
    ys, xs = np.nonzero((old != new).any(-1))
    print(name, '相同' if not len(xs) else f'改變 {len(xs)} 像素，範圍 x {xs.min()}～{xs.max()}、y {ys.min()}～{ys.max()}')


if len(sys.argv) == 3 and Path(sys.argv[1]).is_dir():
    before, after = Path(sys.argv[1]), Path(sys.argv[2])
    for path in sorted(before.glob('cell*.png'), key=lambda p: int(p.stem[4:])):
        report(path.stem, load(path), load(after / path.name))
elif len(sys.argv) == 4:
    before, after, width = load(sys.argv[1]), load(sys.argv[2]), int(sys.argv[3])
    if before.shape != after.shape:
        sys.exit('兩條尺寸不同（格寬變了），改比兩個輸出資料夾')
    for index, x in enumerate(range(0, before.shape[1], width)):
        report(index, before[:, x:x + width], after[:, x:x + width])
else:
    sys.exit(__doc__)
