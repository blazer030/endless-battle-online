"""從正式內容 backend/content 加上 params.json 產生副本 balance/trial/content。只寫副本，不動正式內容。"""
import json, math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SOURCE, TARGET = ROOT / 'backend/content', ROOT / 'balance/trial/content'
PARAMS = Path(__file__).with_name('params.json')
LEVELS = [1 + 5 * i for i in range(21)]
SLOTS = ('Head', 'Body', 'Hand', 'Foot')
STATS = ('strength', 'agility', 'intelligence', 'spirit')
ATTACK = ('physicalAttack', 'magicAttack')
ARMOR = ('physicalArmor', 'magicArmor')


def load(name):
    return json.loads((SOURCE / f'{name}.json').read_text(encoding='utf-8'))


def save(name, key, rows):
    body = ',\n'.join('    ' + json.dumps(r, ensure_ascii=False) for r in rows)
    (TARGET / f'{name}.json').write_text('{\n  "%s": [\n%s\n  ]\n}\n' % (key, body), encoding='utf-8', newline='\n')


def tidy(value, digits):
    value = round(value, digits)
    return int(value) if value == int(value) else value


def main_stat(job, jobs, level):
    """這個職業在 level 級的主能力（裸裝、含百分比補正）；裝備需求照同一條線最低的職業訂。"""
    first = job
    while first['parentId']:
        first = next(j for j in jobs if j['id'] == first['parentId'])
    out = {}
    for stat in STATS:
        lo, hi = job['growth'][stat]
        value = 10 + (5 if first['mainStat'].lower() == stat else 0) + (level - 1) * (lo + hi) // 2
        for b in job['bonuses']:
            if b['target'].lower() == stat:
                value = value * (1 + b['value'] / 100) if b['kind'] == 'Percent' else value + b['value']
        out[stat] = value
    return out


def build_jobs(params, jobs):
    for job in jobs:
        p = params['jobs'].get(job['name'], {})
        side = job['damage']
        for key in ('physicalWeights', 'magicWeights'):
            # 普通攻擊用不到的那一種只影響寵物登場率（比六項能力的平均），太低會讓寵物永遠不登場
            unused = side['normalAttack'] != 'Both' and not key.startswith(side['normalAttack'].lower())
            side[key] = {s: tidy(v * p.get('damage', 1) * (p.get('unused', 1) if unused else 1), 3) for s, v in side[key].items()}
        job['growth']['healthPoints'] = [max(1, round(v * p.get('health', 1))) for v in job['growth']['healthPoints']]
        if 'start' in job and 'startHealth' in p:
            job['start']['healthPoints'] = round(job['start']['healthPoints'] * p['startHealth'])
        if 'growth' in p:
            # 主能力每級多長幾點：越後期越強；半點就只加在上限
            key = job['mainStat'].lower()
            job['growth'][key] = [v + round_(p['growth']) for v, round_ in zip(job['growth'][key], (math.floor, math.ceil))]
        if 'flat' in p:
            # 同一項能力只能有一筆補正：主能力的百分比換成固定值，差額由傷害權重補
            job['bonuses'] = [b for b in job['bonuses'] if b['target'] != job['mainStat']]
            if round(p['flat']):
                job['bonuses'].append({'target': job['mainStat'], 'kind': 'Flat', 'value': round(p['flat'])})
        if job['mainStat'] != 'Agility':
            # 命中、閃避、先手看敏捷的比值：開局只有 10 點，升五級就多一半，先墊高一點讓前期成長不會太陡
            extra = 5 if any(b['target'] == 'Agility' for b in job['bonuses']) else 0
            job['bonuses'] = [b for b in job['bonuses'] if b['target'] != 'Agility']
            job['bonuses'].append({'target': 'Agility', 'kind': 'Flat', 'value': params['agilityFlat'] + extra})
    return jobs


def build_skills(params, skills, links, jobs):
    """攻擊技能的倍率：1 級乘 low、中間等級乘 mid、滿級乘 high，其他照等級內插；用來調職業曲線的前後段。"""
    owner = {l['skillId']: next(j['name'] for j in jobs if j['id'] == l['jobId']) for l in links}
    tier = {l['skillId']: next(j['tier'] for j in jobs if j['id'] == l['jobId']) for l in links}
    for skill in skills:
        if skill['name'] == '呼喚':
            # 寵物在場就替主人擋刀，冷卻太短等於打不到主人
            for level in skill['levels']:
                level['cooldown'] += params['callCooldown']
                for effect in level['effects']:
                    if effect['kind'] == 'PetAlwaysActs':
                        effect['rounds'] = 1
        if skill['name'] == '返照':
            # 反射照玩家打出的傷害算；怪物 HP 放大後，原本的比例等於打自己
            for level in skill['levels']:
                for effect in level['effects']:
                    if effect['kind'] == 'Reflect':
                        effect['percent'] = max(1, round(effect['percent'] * params['monsterReflect']))
        if skill['name'] == '奇襲':
            # 一場只有 4～6 回合，開場必定暈一回合太重，後期會蓋過該強的中期
            for level in skill['levels']:
                for effect in level['effects']:
                    if effect['kind'] == 'Stun':
                        effect['chance'] = params['ambushStun']
        if skill['name'] == '要害狙擊' and skill['maxLevel'] == 10:
            # 刺客該強的是中期：命中的懲罰在 5～6 級就減掉大半，後面只剩一點點
            for level, percent in zip(skill['levels'], params['aimPenalty']):
                for effect in level['effects']:
                    if effect.get('stat') == 'HitRating':
                        effect['percent'] = percent
        if skill['name'] == '煙霧彈':
            # 同樣把閃避與持續回合集中在 5 級給足，後面只小幅成長
            for level, percent in zip(skill['levels'], params['smokeEvasion']):
                for effect in level['effects']:
                    if effect.get('stat') == 'EvasionRating':
                        effect['percent'] = percent
                    if effect.get('rounds'):
                        effect['rounds'] = 3 if level['level'] < 5 else 5
        if skill['name'] == '施毒':
            # 咒術師該強的是後期：每層毒傷原本從頭到尾一樣，8 級起逐級變強
            for level, ratio in zip(skill['levels'], params['poisonRatio']):
                for strike in level['strikes']:
                    for hit in strike.get('onHit', []):
                        for scaling in hit.get('scaling', []):
                            scaling['ratio'] = ratio
                        # 每次疊兩層原本 5 級（Lv 41）就有，等於把後期特色給了中期
                        hit['layers']['perApplication'] = 1 if level['level'] < 8 else 2
        if skill['name'] == '虛弱印記':
            for level in skill['levels']:
                for effect in level['effects']:
                    if effect.get('stat') == 'HitRating' and level['level'] < 8:
                        effect['percent'] = round(effect['percent'] / 2)
        if skill['name'] == '連擊' and skill['maxLevel'] == 5:
            # 5 級已經多了「暴擊重置冷卻」，倍率再大跳的話，學會那個地點的速度成長會超過 1.4 倍，調武器也救不回來
            skill['levels'][-1]['strikes'][0]['percent'] = round(skill['levels'][-1]['strikes'][0]['percent'] * params['comboLast'])
        if skill['name'] == '魔力過載' and skill['maxLevel'] == 5:
            last = skill['levels'][-1]
            last['costs'][0]['maximum'], last['strikes'][0]['modifiers'][0]['percent'] = params['overloadLast']
        if skill['id'] in tier:
            # 學費照每個地點買完裝備剩下的錢排，大約每個地點學 1～2 級
            for level, money in zip(skill['levels'], params['skillCosts'][str(tier[skill['id']])][skill['slotType']], strict=True):
                level['money'] = money
            # 一場只有 4～6 回合，升級少一回合冷卻等於突然多放一次；冷卻固定在 1 級的長度，成長都放在倍率
            for level in skill['levels']:
                level['cooldown'] = skill['levels'][0]['cooldown']
        p = params['jobs'].get(owner.get(skill['id']), {})
        low, mid, high, heal = p.get('low', 1), p.get('mid', 1), p.get('high', 1), p.get('heal', 1)
        if (low, mid, high, heal) == (1, 1, 1, 1):
            continue
        best = {}
        for level in skill['levels']:
            at = (level['level'] - 1) / max(1, skill['maxLevel'] - 1)
            factor = low + (mid - low) * at * 2 if at < .5 else mid + (high - mid) * (at * 2 - 1)
            for number, effect in enumerate(level.get('effects', [])):
                for at_, scaling in enumerate(effect.get('scaling', [])):
                    best[number, at_] = scaling['ratio'] = max(best.get((number, at_), .1), round(scaling['ratio'] * factor * (heal if effect['kind'].startswith('Restore') else p.get('shield', 1) if scaling['basis'].endswith('Armor') else 1), 2))
                if effect['kind'] == 'Reflect' and 'reflect' in p:
                    # 反射照怪物減傷前的傷害算，不吃職業的傷害權重
                    best[number] = effect['percent'] = max(best.get(number, 1), round(effect['percent'] * p['reflect']))
                if effect['kind'] == 'PetAssist':
                    best[number] = effect['percent'] = max(best.get(number, 1), round(effect['percent'] * factor))
            for number, strike in enumerate(level.get('strikes', [])):
                for hit in strike.get('onHit', []):
                    if 'percentOfDamage' in hit:
                        best[number, 'heal'] = hit['percentOfDamage'] = max(best.get((number, 'heal'), 1), round(hit['percentOfDamage'] * factor * p.get('leech', 1)))
                for key in ('percent', 'physicalPercent', 'magicPercent'):
                    if key in strike:
                        # 等級高的倍率不能比低的小
                        best[number, key] = strike[key] = max(best.get((number, key), 1), round(strike[key] * factor))
    return skills


def met_levels(encounters):
    """每種怪實際遇到的等級（遭遇列的平均）：比地點的建議等級低很多，不能拿地點等級換算。"""
    levels = {}
    for e in encounters:
        levels.setdefault(e['monsterId'], []).append((e['minimumLevel'] + e['maximumLevel']) / 2)
    return {m: sum(v) / len(v) for m, v in levels.items()}


def build_monsters(params, monsters, encounters, jobs):
    place = {e['monsterId']: e['placeId'] for e in encounters}
    level_of = params['placeLevels']
    weapon = curve(params, jobs)[0]
    armor_of, met = {}, met_levels(encounters)
    for m in monsters:
        if m['id'] in place:
            armor_of.setdefault(place[m['id']], []).append((m['physicalArmor'] + m['magicArmor']) / 2)
    for m in monsters:
        if m['id'] not in place:
            continue
        p = params['places'][str(level_of[str(place[m['id']])])]
        rare = 'rare' if m.get('encounterRate', 0) > 0 else ''
        hp, dmg = (p['rareHealth'], p['rareDamage']) if rare else (p['health'], p['damage'])
        m['healthPoints'] = tidy(m['healthPoints'] * hp, 1)
        for key in ('physicalDamage', 'magicDamage'):
            m[key] = tidy(m[key] * dmg * params['monsters'].get(m['id'], 1), 1)
        # 怪物護甲是角色傷害的 guard 倍：減傷是 傷害²÷(傷害＋護甲)，護甲越高，武器變強的感受越明顯
        level = level_of[str(place[m['id']])]
        average = sum(armor_of[place[m['id']]]) / len(armor_of[place[m['id']]])
        goal = params['guard'] * typical_damage(jobs, tier_of(level), level) * weapon[LEVELS.index(level)] / 1.05 ** met[m['id']]
        for key in ('physicalArmor', 'magicArmor'):
            m[key] = tidy(goal * max(.3, m[key] / average) ** .5, 1)
        # 職業的敏捷墊高了，怪物同比例補上，雙方的比值不變
        m['agility'] = tidy(m['agility'] * (1 + params['agilityFlat'] / (10 + level)), 1)
        m['experience'] = max(1, round(m['experience'] * p['experience']))
        m['money'] = max(1, round(m['money'] * p['money']))
    return monsters


def geo(values):
    values = list(values)
    return math.exp(sum(math.log(v) for v in values) / len(values))


def tier_of(level):
    return 1 if level <= 46 else 2


def typical_damage(jobs, tier, level):
    """這一階的職業在 level 級、不含武器時大約打多少（減傷前）。"""
    def one(job):
        side = job['damage']['magicWeights' if job['damage']['normalAttack'] == 'Magic' else 'physicalWeights']
        return main_stat(job, jobs, level)[job['mainStat'].lower()] * side[job['mainStat'].lower()]
    return geo(one(j) for j in jobs if j['tier'] == tier)


def typical_health(jobs, tier, level):
    def one(job):
        first = job
        while first['parentId']:
            first = next(j for j in jobs if j['id'] == first['parentId'])
        return first['start']['healthPoints'] + (level - 1) * sum(job['growth']['healthPoints']) / 2
    return geo(one(j) for j in jobs if j['tier'] == tier)


def curve(params, jobs):
    """每一階裝備的武器倍率、防具合計護甲、防具合計 HP。第 t 階在第 t 個地點中途買到，第 0 階是開局。"""
    weapon, armor, health = [params['weaponStart']], [params['armorShare'] * typical_damage(jobs, 1, 1) * params['weaponStart'] * .85], [0]
    for level in LEVELS:
        p, tier = params['places'][str(level)], tier_of(level)
        weapon.append(weapon[-1] * p['weaponStep'])
        # 護甲每個地點長幾倍；角色與怪物（也就是寵物）的攻防要在同一個量級，寵物才登得了場
        armor.append(armor[-1] * p['armorStep'])
        # 防具的 HP 補足升級給不夠的部分，生存才不會全靠護甲
        total = (typical_health(jobs, tier, level) + health[-1]) * p['healthGrowth']
        health.append(max(health[-1], total - typical_health(jobs, tier, level)) if p['healthGrowth'] > 1 else health[-1])
    return weapon, armor, health


SHARE = {'Head': .22, 'Body': .36, 'Hand': .2, 'Foot': .22}


def armor_tiers(own, tiers):
    """四個部位的防具交錯排開，每一階至少換一件；回傳 [(部位, 物品, 階)]。"""
    first = [(slot, own[slot][0], 0) for slot in SLOTS]
    rest = sorted((((k + SLOTS.index(slot) / 4) / (len(own[slot]) - 1), slot, item) for slot in SLOTS for k, item in enumerate(own[slot][1:])), key=lambda r: r[:2])
    assert len(rest) >= tiers - 1
    placed = {}
    for at, (_, slot, item) in enumerate(rest):
        placed.setdefault((slot, 1 + at * (tiers - 1) // len(rest)), item)
    return first + [(slot, item, t) for (slot, t), item in sorted(placed.items(), key=lambda r: r[0][1])]


def build_items(params, items, jobs):
    weapon, armor, health = curve(params, jobs)
    income, tiers = params['income'], len(weapon)
    shop = [i for i in items if i.get('shopSellable') and i['category'] in ('Weapon', *SLOTS)]
    line = lambda i: next(iter(i['requires'])) if len(i.get('requires') or {}) == 1 else None
    laddered, top = set(), {}

    def require(stat, t):
        if t == 0:
            return 8
        wearers = [j for j in jobs if j['mainStat'].lower() == stat]
        return max(8, math.floor(.97 * min(main_stat(j, jobs, LEVELS[t - 1] + 4)[stat] for j in wearers)))

    def settle(item, stat, t, share):
        laddered.add(item['id'])
        item['requires'] = {stat: require(stat, t)}
        # 角色花一半的錢買武器、每件防具各八分之一。價格訂在上一個與這個地點收入的正中間：
        # 太貴會差幾塊錢買不起，太便宜會提早一個地點買到，兩種都會讓成長忽大忽小
        item['price'] = max(1, round(share * math.sqrt(income[t - 1] * (income[t - 2] if t > 1 else 2000)))) if t else min(item['price'], 200)

    lines = {stat: {c: sorted((i for i in shop if i['category'] == c and line(i) == stat), key=lambda i: (i['requires'][stat], i['price'])) for c in ('Weapon', *SLOTS)} for stat in STATS}
    # 四條線（力敏智精）的防具用同一份換裝時程與同一組數值。各算各的話，同一部位在兩條線之間會差一點點，
    # 護甲成長稍微一動「哪條線比較好」就翻面，角色多花一筆錢，後面的技能順序全部錯位
    steps, worn = {slot: [] for slot in SLOTS}, {slot: (0, 0) for slot in SLOTS}
    pieces = armor_tiers({c: range(min(len(own[c]) for own in lines.values())) for c in SLOTS}, tiers)
    for t in range(tiers):
        now = [slot for slot, _, at in pieces if at == t]
        whole = sum(SHARE[slot] for slot in now)
        missing = [target[t] - sum(w[k] for w in worn.values()) for k, target in enumerate((armor, health))]
        for slot in now:
            worn[slot] = tuple(w + max(0, m) * SHARE[slot] / whole for w, m in zip(worn[slot], missing))
            steps[slot].append((t, *worn[slot]))
    for stat, own in lines.items():
        for t, item in enumerate(own['Weapon'][:tiers]):
            bonus = item.setdefault('bonus', {})
            old = max(bonus.get(k, 0) for k in ATTACK)
            # 兩種攻擊都給：各職業只用自己那一種，另一種只影響寵物登場率的比值（元素劍士兩種都用）
            for key in ATTACK:
                bonus[key] = round((weapon[t] - 1) * 100)
            top[stat, 'Weapon'] = bonus[ATTACK[0]] / max(old, 1)
            settle(item, stat, t, 1 / 2)
        # 兩種護甲的比例整條線一致，免得換一件就忽強忽弱
        sums = {k: sum(max(0, (i.get('bonus') or {}).get(k, 0)) for c in SLOTS for i in own[c]) for k in ARMOR}
        physical = min(.6, max(.4, sums['physicalArmor'] / sum(sums.values())))
        for slot in SLOTS:
            count, goals = len(own[slot]), steps[slot]
            at = [k * len(goals) // count for k in range(count)]
            for k, item in enumerate(own[slot]):
                t, whole, extra = goals[at[k]]
                # 件數比階數多的線：同一階多出來的是變化款，總護甲相同、物理與魔法的比例對調、貴 2%
                spare = k + 1 < count and at[k + 1] == at[k]
                bonus = item.setdefault('bonus', {})
                old = sum(max(0, bonus.get(key, 0)) for key in ARMOR)
                total = round(whole)
                bonus['physicalArmor'] = round(total * (1 - physical if spare else physical))
                bonus['magicArmor'] = total - bonus['physicalArmor']
                bonus['maxHealthPoints'] = round(extra)
                top[stat, slot] = whole / max(old, 1)
                settle(item, stat, t, (.98 if not spare else 1) / 8)
    # 不在階梯上的裝備（掉落、鍛造、之後才穿得到的）：照同一條線最高一階放大的倍數乘，維持相對強弱
    for item in items:
        if item['category'] not in ('Weapon', *SLOTS) or item['id'] in laddered:
            continue
        need = item.get('requires') or {}
        if not need or not item.get('bonus'):
            continue
        stat = max(need, key=need.get)
        factor = 1 + (top.get((stat, item['category']), 1) - 1) * min(1, need[stat] / 400)
        for key in (ATTACK if item['category'] == 'Weapon' else ARMOR):
            if item['bonus'].get(key):
                item['bonus'][key] = round(item['bonus'][key] * max(1, factor))
        if item.get('shopSellable') and need[stat] > 400:
            # 商店剩下的高階貨是 Lv 106 以後的，免得能力成長快的職業提早穿到
            need[stat] = max(need[stat], *(math.ceil(main_stat(j, jobs, 107)[stat]) for j in jobs if j['mainStat'].lower() == stat))
    return items


def build(params):
    jobs = load('jobs')['jobs']
    encounters = load('encounters')['encounters']
    skills = load('skills')['skills']
    links = load('job-skills')['jobSkills']
    jobs = build_jobs(params, jobs)
    save('jobs', 'jobs', jobs)
    save('items', 'items', build_items(params, load('items')['items'], jobs))
    save('skills', 'skills', build_skills(params, skills, links, jobs))
    save('monsters', 'monsters', build_monsters(params, load('monsters')['monsters'], encounters, jobs))


if __name__ == '__main__':
    build(json.loads(PARAMS.read_text(encoding='utf-8')))
