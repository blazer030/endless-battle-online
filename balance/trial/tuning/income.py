"""把每個地點賺到的錢解到目標（params 的 income）。收入只由內容決定、不看戰鬥，所以只要一場對戰就能量。用法：income.py [輪數]"""
import json, subprocess, sys, tempfile
from pathlib import Path
import build
from rules import Table

SIMULATOR = build.ROOT / 'balance/trial/Simulator/bin/Release/net10.0/Simulator.dll'
WORK = Path(tempfile.gettempdir()) / 'ebo-balance-trial'


def main(turns):
    out = WORK / 'income.csv'
    params = json.loads(build.PARAMS.read_text(encoding='utf-8'))
    for _ in range(turns):
        build.build(params)
        subprocess.run(['dotnet', str(SIMULATOR), str(build.TARGET), str(out), '--duels', '1', '--players', '--seed', '1'], check=True)
        t, off = Table(out), []
        for level, goal in zip(t.levels, params['income']):
            earned = t.cell[level, t.players(level)[0], 'leave', 'Common']['money']
            off.append(earned / goal - 1)
            params['places'][str(level)]['money'] *= goal / earned
        print('收入誤差 %', *(f'{100 * x:+.1f}' for x in off))
    build.PARAMS.write_text(json.dumps(params, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n')
    build.build(params)


if __name__ == '__main__':
    main(int(sys.argv[1]) if len(sys.argv) > 1 else 3)
