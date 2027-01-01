"""七條平衡規則。輸入是 Simulator 的 csv，輸出每條規則的違反項目。門檻只寫在這裡與 Balance/Trial/Rules.lean，兩邊要一致。"""
import csv, json, math, statistics
from build import met_levels
from collections import defaultdict

FIRST_TIER_UNTIL = 46      # 每升一級 400 熟練度、轉職要 19,000 點，約 Lv 49 轉職：到 Lv 46 的地點量一轉，之後量二轉
NEW_AREA = {1, 21, 41, 61, 86}
FEATURED = {'刺客', '魔導師', '騎士'}
PEAK = {'格鬥家': 0, '刺客': 1, '魔導師': 2, '祈禱師': 2, '咒術師': 2}
STEADY = {'劍士', '騎士', '吟遊詩人'}
SEGMENTS = [(1, 31), (36, 66), (71, 101)]
# 輸出佔比偏向：正的偏輸出、負的偏生存；調整後不能反轉
LEAN_TO = {'騎士': -1, '祈禱師': -1, '戰士': -1, '魔導師': 1, '術士': 1, '劍士': 1}
KILLS_ARRIVE, KILLS_LEAVE = (5.0, 6.0), (3.0, 4.0)
LOSS_ARRIVE, LOSS_NEW_AREA, LOSS_LEAVE_SHARE, LOSS_LEAST = (.25, .30), (.35, .40), .60, 0.0
RARE_LOSS, HOURS_STEP = .50, (1.0, 1.15)
AVERAGE, AVERAGE_FEATURED, SEGMENT = 1.15, 1.25, 1.40
GROWTH_KILLS, GROWTH_POWER, GROWTH_MONSTER = 1.40, 1.80, 1.50   # 規則七：擊殺速度、總戰力（失血的倒數）、相鄰地點的怪物
STEADY_WITHIN = 1.25      # 穩定型：每一段離自己的整條平均不超過 25%


def geo(values):
    return math.exp(statistics.mean(math.log(max(v, 1e-9)) for v in values))


class Table:
    def __init__(self, path):
        groups = defaultdict(list)
        self.tier, self.place = {}, {}
        for r in csv.DictReader(open(path, encoding='utf-8')):
            level = int(r['level'])
            self.tier[r['job']] = int(r['tier']); self.place[level] = r['place']
            groups[level, r['job'], r['stage'], r['frequency']].append(r)
        self.cell, self.single = {}, defaultdict(dict)
        for key, rows in groups.items():
            for r in rows:
                self.single[key[0], key[2], r['monster'], key[3]][key[1]] = float(r['loss'])
            m = lambda f: statistics.mean(float(r[f]) for r in rows)
            self.cell[key] = dict(win=m('win'), rounds=m('rounds'), loss=m('loss'), dealt=m('dealt'), taken=m('taken'), hour=m('experiencePerHour'), money=m('money'))
        self.levels = sorted(self.place)

    def jobs(self, tier): return [j for j in self.tier if self.tier[j] == tier]

    def players(self, level): return self.jobs(1 if level <= FIRST_TIER_UNTIL else 2)

    def median(self, level, stage, field, frequency='Common', tier=None):
        jobs = self.jobs(tier) if tier else self.players(level)
        values = [self.cell[level, j, stage, frequency][field] for j in jobs if (level, j, stage, frequency) in self.cell]
        return statistics.median(values) if values else None

    def monster_loss(self, level, stage):
        """每一隻普通怪各自讓人失血多少（職業中位數）。"""
        return {m: statistics.median(v[j] for j in self.players(level)) for (l, s, m, f), v in self.single.items() if (l, s, f) == (level, stage, 'Common')}

    def power(self, level, job):
        """輸出×生存：每回合打掉怪物血量的比例 ÷ 每回合失血比例，剛到與離開取幾何平均。"""
        return geo([self.cell[level, job, s, 'Common']['dealt'] / max(self.cell[level, job, s, 'Common']['taken'], 1e-4) for s in ('arrive', 'leave')])

    def part(self, level, job, field):
        return geo([max(self.cell[level, job, s, 'Common'][field], 1e-4) for s in ('arrive', 'leave')])

    def relative(self, tier, levels=None):
        jobs = self.jobs(tier); out = {j: {} for j in jobs}
        for l in levels or self.levels:
            p = {j: self.power(l, j) for j in jobs}; g = geo(p.values())
            for j in jobs: out[j][l] = p[j] / g
        return out

    def segments(self, tier):
        rel = self.relative(tier)
        return {j: [geo([v for l, v in c.items() if a <= l <= b]) for a, b in SEGMENTS] + [geo(c.values())] for j, c in rel.items()}


def hours_of(table, level):
    """在這個地點升五級要幾小時：剛到與離開的每小時經驗取幾何平均，再取職業中位數。"""
    needed = sum(1000 if l <= 1 else 6 * l * l + 1080 * l for l in range(level, level + 5))
    return needed / statistics.median(geo([table.cell[level, j, s, 'Common']['hour'] for s in ('arrive', 'leave')]) for j in table.players(level))


def monsters_of(content, plain):
    """每個地點普通怪的 HP、傷害、護甲（幾何平均，換算到遇到的等級）。"""
    read = lambda name: json.loads(open(f'{content}/{name}.json', encoding='utf-8').read())
    level_of = {p['id']: next((l for l, n in plain.place.items() if n == p['name']), None) for p in read('world')['places']}
    encounters = read('encounters')['encounters']
    where, met = {e['monsterId']: level_of.get(e['placeId']) for e in encounters}, met_levels(encounters)
    out = {}
    for level in plain.levels:
        those = [m for m in read('monsters')['monsters'] if where.get(m['id']) == level and not m.get('encounterRate')]
        out[level] = tuple(geo(f(m) * 1.05 ** met[m['id']] for m in those) for f in (
            lambda m: m['healthPoints'], lambda m: max(m['physicalDamage'], m['magicDamage']), lambda m: (m['physicalArmor'] + m['magicArmor']) / 2))
    return out


def entry_factors(path):
    """寵物登場率的強度係數（PetEntryChance）：六項「寵物÷主人」的平均 1 以下是 1、1.5 以上是 0。只看該等級該在的階級。"""
    out = defaultdict(list)
    for r in csv.DictReader(open(path, encoding='utf-8')):
        level = int(r['level'])
        if r['frequency'] == 'Common' and (level <= FIRST_TIER_UNTIL) == (r['tier'] == '1'):
            ratios = [float(x) for x in r['petRatios'].split(' ')[0].split('/') if x != '-']
            out[level, r['job']].append(max(0, min(1, (1.5 - statistics.mean(ratios)) / .5)))
    return {k: statistics.mean(v) for k, v in out.items()}


def violations(plain, pets, monsters):
    """兩張表（不帶寵物、帶寵物）對七條規則；回傳 (規則, 說明) 的清單。"""
    bad = []
    before = None
    for level in plain.levels:
        at = f'Lv {level} {plain.place[level]}'
        m = lambda stage, field, kind='Common': plain.median(level, stage, field, kind)
        for stage, (low, high) in (('arrive', KILLS_ARRIVE), ('leave', KILLS_LEAVE)):
            if not low <= m(stage, 'rounds') <= high:
                bad.append((1, f'{at} {stage} {m(stage, "rounds"):.2f} 下'))
        if (m('arrive', 'loss', 'Rare') or 0) > RARE_LOSS:
            bad.append((2, f'{at} 稀有怪失血 {m("arrive", "loss", "Rare"):.0%}'))
        low, high = LOSS_NEW_AREA if level in NEW_AREA - {1} else LOSS_ARRIVE
        if not low <= m('arrive', 'loss') <= high:
            bad.append((3, f'{at} 剛到失血 {m("arrive", "loss"):.1%}'))
        if m('leave', 'loss') > LOSS_LEAVE_SHARE * m('arrive', 'loss'):
            bad.append((3, f'{at} 離開失血是剛到的 {m("leave", "loss") / m("arrive", "loss"):.0%}'))
        speed, power = (m('arrive', f) / m('leave', f) for f in ('rounds', 'loss'))
        if speed > GROWTH_KILLS:
            bad.append((7, f'{at} 擊殺速度成長 {speed:.2f} 倍'))
        if power > GROWTH_POWER:
            bad.append((7, f'{at} 總戰力成長 {power:.2f} 倍'))
        if level > 1:
            for name, now, last in zip(('HP', '傷害', '護甲'), monsters[level], monsters[level - 5]):
                if now > GROWTH_MONSTER * last:
                    bad.append((7, f'{at} 怪物{name}是上一個地點的 {now / last:.2f} 倍'))
        hours = hours_of(plain, level)
        if before and not HOURS_STEP[0] <= hours / before <= HOURS_STEP[1]:
            bad.append((6, f'{at} 練功時間是上一個地點的 {hours / before:.2f} 倍'))
        before = hours
    for tier in (1, 2):
        segments, jobs = pets.segments(tier), pets.jobs(tier)
        parts = {j: (geo([pets.part(l, j, 'dealt') for l in pets.levels]), 1 / geo([pets.part(l, j, 'taken') for l in pets.levels])) for j in jobs}
        mean = [geo([parts[j][i] for j in jobs]) for i in (0, 1)]
        for j, s in segments.items():
            limit = AVERAGE_FEATURED if j in FEATURED else AVERAGE
            if not 1 / limit <= s[3] <= limit:
                bad.append((4, f'{j} 整條平均 {s[3]:.2f}'))
            bad += [(4, f'{j} {name} {x:.2f}') for name, x in zip(('前期', '中期', '後期'), s) if not 1 / SEGMENT <= x <= SEGMENT]
            if all(x < 1 for x in s[:3]):
                bad.append((4, f'{j} 三段都低於平均'))
            if all(s[i] == max(o[i] for o in segments.values()) for i in range(3)):
                bad.append((4, f'{j} 三段都第一'))
            if j in PEAK and s[PEAK[j]] != max(s[:3]):
                bad.append((4, f'{j} 最強的不是該強的那一段 {s[0]:.2f}/{s[1]:.2f}/{s[2]:.2f}'))
            if j in STEADY and not all(1 / STEADY_WITHIN <= x / s[3] <= STEADY_WITHIN for x in s[:3]):
                bad.append((4, f'{j} 不夠穩定 {s[0]:.2f}/{s[1]:.2f}/{s[2]:.2f}'))
            lean = math.log(parts[j][0] / mean[0]) - math.log(parts[j][1] / mean[1])
            if j in LEAN_TO and lean * LEAN_TO[j] <= 0:
                bad.append((4, f'{j} 輸出／生存偏向反轉 {lean:+.2f}'))
            over = [o for o in jobs if o != j and parts[o][0] > parts[j][0] and parts[o][1] > parts[j][1]]
            if over:
                bad.append((5, f'{j} 輸出與生存都輸給 {"、".join(over)}'))
    return bad
