"""把量測結果寫成 Lean 的表。用法：export_lean.py <名稱>=<不帶寵物 csv>,<帶寵物 csv>,<內容資料夾> ...；輸出 balance/Balance/Trial/Measured.lean"""
import sys
from pathlib import Path
from rules import *

OUT = Path(__file__).resolve().parents[2] / 'Balance/Trial/Measured.lean'


def place(t, level, monster):
    needed = sum(1000 if l <= 1 else 6 * l * l + 1080 * l for l in range(level, level + 5))
    fights, rare = [], []
    for j in t.players(level):
        a, b = (t.cell[level, j, s, 'Common'] for s in ('arrive', 'leave'))
        seconds = 3600 * needed / geo([a['hour'], b['hour']])
        fights.append('⟨' + ', '.join(str(round(x)) for x in (1000 * a['rounds'], 1000 * b['rounds'], 1000 * a['loss'], 1000 * b['loss'], seconds)) + '⟩')
        if (level, j, 'arrive', 'Rare') in t.cell:
            rare.append(str(round(1000 * t.cell[level, j, 'arrive', 'Rare']['loss'])))
    opens = 'true' if level in NEW_AREA - {1} else 'false'
    return f'    ⟨{level}, {opens}, [{", ".join(fights)}],\n      [{", ".join(rare)}], {", ".join(str(round(10 * x)) for x in monster)}⟩'


def job(t, j):
    peak = {0: 'early', 1: 'middle', 2: 'late'}[PEAK[j]] if j in PEAK else 'steady' if j in STEADY else 'free'
    values = lambda f: ', '.join(str(max(1, round(1e5 * t.cell[l, j, s, 'Common'][f]))) for l in t.levels for s in ('arrive', 'leave'))
    return f'    ⟨"{j}", {"true" if j in FEATURED else "false"}, .{peak}, {LEAN_TO.get(j, 0)},\n      [{values("dealt")}],\n      [{values("taken")}]⟩'


text = '''import Balance.Trial.Rules

/-!
# 量測結果

由 `trial/tuning/export_lean.py` 產生，不要手改。
-/

namespace Balance.Trial
'''
for argument in sys.argv[1:]:
    name, files = argument.split('=', 1)
    first, second, content = files.split(',')
    plain, pets = Table(first), Table(second)
    monsters = monsters_of(content, plain)
    text += f'\ndef {name} : Measurement where\n  places := [\n' + ',\n'.join(place(plain, l, monsters[l]) for l in plain.levels) + ']\n  tiers := [[\n'
    text += '], [\n'.join(',\n'.join(job(pets, j) for j in pets.jobs(t)) for t in (1, 2)) + ']]\n'
OUT.write_text(text + '\nend Balance.Trial\n', encoding='utf-8', newline='\n')
