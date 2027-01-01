"""購買順序穩不穩：找出離臨界點不到 ε 的決定（Theory.lean 的 Clear）。用法：wallet.py <csv> [ε 佔收入的比例，預設 0.01]"""
import csv, json, sys
import build

rows = {(r['job'], int(r['level'])): r for r in csv.DictReader(open(sys.argv[1], encoding='utf-8')) if r['stage'] == 'leave'}
share = float(sys.argv[2]) if len(sys.argv) > 2 else .01
skills = {s['name']: s for s in json.loads((build.TARGET / 'skills.json').read_text(encoding='utf-8'))['skills']}
close = 0
for (job, level), r in rows.items():
    left, epsilon = float(r['left']), share * float(r['money'])
    if left < epsilon:
        close += 1; print(f'Lv {level} {job} 買完只剩 {left:.0f}（ε {epsilon:.0f}）')
    for name, now in (x.rstrip('0123456789') and (x.rstrip('0123456789'), int(x[len(x.rstrip('0123456789')):])) for x in r['skills'].split('/')):
        levels = skills[name]['levels']
        if now < len(levels) and left < levels[now]['money'] <= left + epsilon:
            close += 1; print(f'Lv {level} {job} {name}{now + 1} 要 {levels[now]["money"]}，剩 {left:.0f}')
print(f'離臨界點不到 {share:.0%} 收入的決定：{close}')
