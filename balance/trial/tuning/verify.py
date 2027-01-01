"""驗收：用兩組種子量副本、一組量正式內容，列出違反的規則，並重寫 Lean 的量測表。約十五分鐘。"""
import subprocess, sys, tempfile
from pathlib import Path
from build import ROOT
from rules import Table, entry_factors, monsters_of, violations

SIMULATOR = ROOT / 'balance/trial/Simulator/bin/Release/net10.0/Simulator.dll'
WORK = Path(tempfile.gettempdir()) / 'ebo-balance-verify'
WORK.mkdir(exist_ok=True)
# 調整時看過的種子就不算沒看過：每次改了數值再驗收，都換兩個新的
RUNS = {'trialA': ('balance/trial/content', 21021), 'trialB': ('balance/trial/content', 22022), 'original': ('backend/content', 5005)}

arguments = []
for name, (content, seed) in RUNS.items():
    files = [WORK / f'{name}-plain.csv', WORK / f'{name}-pet.csv']
    # 可行區的餘裕最多 3.9%（kill_margin_bound、power_margin_bound），雜訊要遠小於它，所以副本打 1500 場
    options = [['--duels', '500' if name == 'original' else '1500', '--hours', '8', '--players'], ['--duels', '72', '--pet']]
    # 正式內容、模擬器與場數都沒變時，沿用上次量的結果
    sources = [SIMULATOR, Path(__file__), *(ROOT / content).glob('*.json')]
    fresh = name == 'original' and all(f.exists() and f.stat().st_mtime > max(s.stat().st_mtime for s in sources) for f in files)
    running = [] if fresh else [subprocess.Popen(['dotnet', str(SIMULATOR), str(ROOT / content), str(f), *o, '--seed', str(seed)]) for f, o in zip(files, options)]
    if any([p.wait() for p in running]):
        sys.exit(f'{name} 量測失敗')
    plain, pets = (Table(f) for f in files)
    bad = violations(plain, pets, monsters_of(ROOT / content, plain))
    print(f'{name}：違反 {len(bad)} 項', flush=True)
    # 不在七條規則裡，但數值調壞時最先壞掉：怪物（寵物）比主人強太多就登不了場
    factors = entry_factors(files[1])
    low = [f'Lv {level} {job} {factor:.2f}' for (level, job), factor in factors.items() if factor < .3]
    print(f'  寵物登場的強度係數平均 {sum(factors.values()) / len(factors):.2f}，低於 0.3 的有 {len(low)} 個', *low[:12], sep='\n    ')
    if name != 'original':
        for rule, text in bad:
            print(f'  規則 {rule} {text}')
    arguments.append(f'{name}={files[0]},{files[1]},{ROOT / content}')
subprocess.run([sys.executable, '-B', str(Path(__file__).with_name('export_lean.py')), *arguments], check=True)
