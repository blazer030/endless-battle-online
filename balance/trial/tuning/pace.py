"""把每個地點的練功時間解成等比級數（Theory.lean 的 hours_grow）。經驗只影響時間，不影響戰鬥。用法：pace.py [種子]"""
import json, subprocess, sys
import build
from income import SIMULATOR, WORK
from rules import Table, hours_of

out = WORK / 'pace.csv'
params = json.loads(build.PARAMS.read_text(encoding='utf-8'))
subprocess.run(['dotnet', str(SIMULATOR), str(build.TARGET), str(out), '--duels', '1', '--hours', '8', '--players', '--seed', sys.argv[1] if len(sys.argv) > 1 else '1'], check=True)
t, off = Table(out), []
for index, level in enumerate(t.levels):
    factor = hours_of(t, level) / (params['firstHours'] * params['hoursStep'] ** index)
    off.append(factor - 1)
    params['places'][str(level)]['experience'] *= factor
    params['places'][str(level)]['money'] *= factor   # 每隻怪的錢跟著經驗，五級賺到的錢才不變
print('時間誤差 %', *(f'{100 * x:+.1f}' for x in off))
build.PARAMS.write_text(json.dumps(params, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n')
build.build(params)
