"""直接解出每個地點的數值，不試調。公式是 balance/Balance/Trial/Theory.lean 證過的反函數。

用法：solve.py <步幅 0～1>[@只動的等級,...] <量測 csv> [更多 csv，取平均]
量測只用來讀出目前的下數、失血與成長；要改成多少全部由公式算。
"""
import json, math, sys
import build
from rules import *

# 餘裕最大的設計點（kill_margin_bound、power_margin_bound、best_design）
ROUNDS, SPEED, POWER = 5.19, 1.348, 1.732
LOSS, LOSS_NEW = .275, .37
LEAST_SPEED = 1.28
HEALED = .26   # 補血約佔挨打的比例：由幾次量測之間怪物攻擊與失血的變化回推
RARE_ROUNDS, RARE_LOSS_GOAL = 7.0, .40
# 每一階都要比上一階好，不然角色不買，錢包跟技能順序就整串錯位（purchases_stable 的前提）
LEAST_WEAPON, LEAST_ARMOR, MOST_ARMOR, MOST_HEALTH = 1.01, 1.01, 1.26, 1.27


def attack_gain(a, r):
    """attackGain：攻擊變 a 倍、護甲比 r 時，實際傷害變幾倍。"""
    return a * a * (1 + r) / (a + r)


def attack_for_speed(s, r):
    """attack_for_speed：(1+r)α² − sα − sr = 0 的正根。"""
    return (s + math.sqrt(s * s + 4 * (1 + r) * s * r)) / (2 * (1 + r))


def hits_for_loss(ratio):
    """hits_for_loss：失血＝挨打 − 補血，要失血變成 ratio 倍，挨打該乘多少。"""
    return ratio + (1 - ratio) * HEALED


def attack_against(ratio, R, q=1.0):
    """怪物攻擊乘多少，才會在玩家護甲變 q 倍後，讓挨打變成原本的 ratio 倍：κ²(1+R) = ratio·(κ+qR)。"""
    return (ratio + math.sqrt(ratio * ratio + 4 * (1 + R) * ratio * q * R)) / (2 * (1 + R))


def solve(params, tables, stride, only=()):
    jobs = build.build_jobs(params, build.load('jobs')['jobs'])
    _, armor, old_health = build.curve(params, jobs)
    typical = lambda level: build.typical_health(jobs, build.tier_of(level), level)
    monsters = monsters_of(build.TARGET, tables[0])
    # 沒開 --hours 的量測，每小時經驗是 0，不能拿來算時間
    timed = [t for t in tables if all(c['hour'] > 0 for c in t.cell.values())]
    print(f'有時間資料的量測：{len(timed)}/{len(tables)}')
    p_all = q_all = 1.0   # 前面地點累積改了多少：玩家攻擊、玩家護甲
    for index, level in enumerate(tables[0].levels):
        p = params['places'][str(level)]
        # 沒點名的地點步幅是 0：自己的目標不動，只補償前面地點改掉的攻防
        gain = stride if not only or level in only else 0
        m = lambda stage, field, kind='Common': geo(t.median(level, stage, field, kind) for t in tables)
        K, L = m('arrive', 'rounds'), m('arrive', 'loss')
        s, P = K / m('leave', 'rounds'), L / m('leave', 'loss')
        toward = lambda goal, now: now * (goal / now) ** gain
        r = params['guard']
        R = armor[index] / 2 / monsters[level][1]
        note = ''
        # 一、這個地點自己的下數與失血（比例定理：只跟比值有關，前面改了什麼就同比例補回來）
        # 防具已經降到下限、戰力還是太多：改由速度讓。可行區允許速度 1.25～1.4（placeRules_iff），
        # 剛到的下數跟著降，離開才不會超過 4 下
        least = (1 + LEAST_ARMOR * R) / (1 + p['armorStep'] * R) / p['healthGrowth']
        spare = max(1, least * (P / s) * SPEED / POWER)
        speed = max(LEAST_SPEED, SPEED / spare)
        rounds = math.sqrt(5 * 4 * speed)   # 「剛到至少 5 下」與「離開最多 4 下」的正中間；速度 1.348 時就是 5.19
        k = toward(rounds, K) / K
        # 前面地點改過的防具 HP：怪物攻擊要跟著同倍數
        h = (typical(level) + build.curve(params, jobs)[2][index]) / (typical(level) + old_health[index])
        loss = toward(LOSS_NEW if level in NEW_AREA - {1} else LOSS, L) / L
        kappa = attack_against(hits_for_loss(loss) * h / k, R, q_all)
        p['health'] *= k * p_all
        p['damage'] *= kappa
        rk, rl = m('arrive', 'rounds', 'Rare'), m('arrive', 'loss', 'Rare')
        a = toward(RARE_ROUNDS, rk) / rk
        p['rareHealth'] *= a * p_all
        p['rareDamage'] *= attack_against(hits_for_loss(toward(RARE_LOSS_GOAL, rl) / rl) * h / a, R, q_all)
        # 二、速度成長 → 武器
        want = toward(speed, s)
        now = attack_for_speed(s, r)
        weapon = p['weaponStep'] * attack_for_speed(want, r) / now
        if weapon < LEAST_WEAPON:
            # 不逐地點改護甲比：全程固定，相鄰地點的怪物護甲跳幅才由 monster_jump_free 保證
            weapon = LEAST_WEAPON
            if now * LEAST_WEAPON / p['weaponStep'] >= want:
                note = f'  ★攻擊成長已超過速度目標 {want:.3f}，guard_for_speed 無解，要動的是技能'
        # 三、生存成長 → 護甲，護甲到上限才用 HP。武器到底時速度不一定降得到目標，要用做得到的速度算
        reached = s * attack_gain(now * weapon / p['weaponStep'], r) / attack_gain(now, r)
        need = (toward(POWER, P) / reached) / (P / s)
        armour = (need * (1 + p['armorStep'] * R) - 1) / R
        most = MOST_ARMOR if level >= 71 else 1.4
        step = min(most, max(LEAST_ARMOR, armour))
        rest = need * (1 + p['armorStep'] * R) / (1 + step * R)
        p['healthGrowth'] = min(MOST_HEALTH, max(1.0, p['healthGrowth'] * rest))
        # 四、時間是等比級數（hours_grow）；每隻怪的錢跟著經驗，花得起的錢就不變
        time = geo(hours_of(t, level) for t in timed) if timed else None
        faster = (time / (params['firstHours'] * params['hoursStep'] ** index)) ** gain if timed else 1
        earned = geo(t.cell[level, t.players(level)[0], 'leave', 'Common']['money'] for t in tables)
        p['experience'] *= faster
        fix = params['income'][index] / earned
        p['money'] *= faster * (1)  # 收入另外由 income.py 解
        print(f'{level:3} 下 {K:.2f} 速 {s:.3f} 力 {P:.3f} 失血 {L:.3f} r {r:.2f} R {R:.2f}'
              f' → 武器 {p["weaponStep"]:.3f}→{weapon:.3f} 護甲 {p["armorStep"]:.3f}→{step:.3f} 怪攻×{kappa:.3f}{note}')
        p_all *= weapon / p['weaponStep']
        q_all *= step / p['armorStep']
        p['weaponStep'], p['armorStep'] = weapon, step


if __name__ == '__main__':
    params = json.loads(build.PARAMS.read_text(encoding='utf-8'))
    stride, _, only = sys.argv[1].partition('@')
    solve(params, [Table(f) for f in sys.argv[2:]], float(stride), [int(x) for x in only.split(',') if x])
    build.PARAMS.write_text(json.dumps(params, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n')
    build.build(params)
