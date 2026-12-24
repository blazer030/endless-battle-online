#!/usr/bin/env python3
"""使用者說「可以，換上」之後，把定案的職業戰鬥圖換成工作資料夾裡的現用檔（素材庫 strips.py 與開發匯入都讀這裡）。不碰 R2 與前端。
輸入：<鍵，例 assassin-m> <job_cells.py 的輸出資料夾> <備份標籤> [--root 資料夾]；root 預設 .design-work/work/battlemock/sticker/out/codex，在專案根目錄執行
輸出：heroes/<鍵>-plain.webp、-rim.webp、.json，extra/drink-<鍵>-*.webp 與 extra/meta.json；舊檔先備份到 swap-backup/<鍵>-<標籤>/，備份已存在就停
python3 swap_library.py assassin-m 輸出資料夾 coat2"""
import argparse
import json
import shutil
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
parser.add_argument('key')
parser.add_argument('source', type=Path)
parser.add_argument('tag')
parser.add_argument('--root', type=Path, default=Path('.design-work/work/battlemock/sticker/out/codex'))
options = parser.parse_args()
key, source, root = options.key, options.source, options.root

pairs = {source / 'battle-plain.webp': root / f'heroes/{key}-plain.webp',
         source / 'battle-rim.webp': root / f'heroes/{key}-rim.webp',
         source / 'battle.json': root / f'heroes/{key}.json',
         source / 'drink-plain.webp': root / f'extra/drink-{key}-plain.webp',
         source / 'drink-rim.webp': root / f'extra/drink-{key}-rim.webp'}
meta_path = root / 'extra/meta.json'
missing = [str(p) for p in [*pairs, meta_path] if not p.exists()]
if missing:
    parser.error('找不到 ' + '、'.join(missing))
if key == 'warrior-m':
    parser.error('男戰士的檔名跟別的職業不同（hero-plain.webp、meta.json 的 hero），要手動換')

backup = root / 'swap-backup' / f'{key}-{options.tag}'
backup.mkdir(parents=True)  # 已備份過就停，不蓋掉舊備份
for path in [*pairs.values(), meta_path]:
    if path.exists():
        shutil.copy2(path, backup / path.name)
for new, current in pairs.items():
    shutil.copy(new, current)
frame = json.loads((source / 'battle.json').read_text())
meta = json.loads(meta_path.read_text())
meta[f'drink-{key}'] = {k: frame[k] for k in ('cellW', 'cellH', 'anchorY')} | {'scale': options.tag}
meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=1))
print(key, frame, '備份在', backup)
