#!/usr/bin/env python3
"""把 11 格切圖排成三張 2×2 白底動作圖，給 Codex 當圖 1。
輸入：<切格資料夾（cell0.png～cell10.png）> <輸出前綴>；輸出：<前綴>-A.png（待機 行走 施法 舉起）、-B.png（揮擊 集氣 受擊 閃避）、-C.png（倒下 勝利 喝藥 空）
uv run -q --with pillow python pose_template.py 切格資料夾 輸出前綴"""
import sys
from pathlib import Path

from PIL import Image

GROUPS = {'A': [0, 1, 2, 3], 'B': [4, 5, 6, 7], 'C': [8, 9, 10]}


def main(source, prefix):
    cells = [Image.open(Path(source) / f'cell{i}.png').convert('RGBA') for i in range(11)]
    width, height = max(c.width for c in cells), max(c.height for c in cells)
    for group, indexes in GROUPS.items():
        sheet = Image.new('RGBA', (width * 2, height * 2), (255, 255, 255, 255))
        for position, index in enumerate(indexes):
            cell = cells[index]
            sheet.alpha_composite(cell, ((position % 2) * width + (width - cell.width) // 2,
                                         (position // 2) * height + (height - cell.height) // 2))
        scale = 1400 / max(sheet.size)
        sheet = sheet.convert('RGB').resize((int(sheet.width * scale), int(sheet.height * scale)), Image.LANCZOS)
        sheet.save(f'{prefix}-{group}.png')
        print(f'{prefix}-{group}.png', sheet.size)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
