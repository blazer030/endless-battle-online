import type { ContentFiles } from "../tables.ts"

// 測試用的假內容檔：格式和內容檔相同，編號、名稱與數值都是自己定的。
// 涵蓋匯出要處理的寫法：單一值的檔案、尾端的 0、空清單、巢狀物件、多層子表、數字編號、沒寫的選填欄位
const file = (list: string, records: readonly string[]) =>
  `  "${list}": [\n${records.map((record) => `    ${record}`).join(",\n")}\n  ]`

const content = (...properties: string[]) => `{\n${properties.join(",\n")}\n}\n`

const passiveLevel = (level: number, effects: string) =>
  `{"level": ${level}, "money": 0, "cooldown": 0, "conditions": [], "costs": [], "effects": [${effects}]}`

const guard = '{"kind": "DamageReduction", "attackKind": "Physical", "percent": 3, "rounds": 0'

export const sampleContent: ContentFiles = new Map([
  [
    "inn.json",
    content(
      '  "seconds": 7200',
      file("rooms", [
        '{"id": "attic", "name": "測試閣樓", "multiplier": 1.10}',
        '{"id": "suite", "name": "測試套房", "multiplier": 2}',
      ]),
    ),
  ],
  [
    "items.json",
    content(
      file("items", [
        '{"id": "blade", "name": "測試短刀", "category": "Weapon", "bonus": {"physicalAttack": 4}, "requires": {"strength": 2}, "price": 6, "shopSellable": true}',
        '{"id": "scale", "name": "測試鱗片", "category": "Material", "price": 3, "shopSellable": false}',
        '{"id": "egg-1", "name": "測試蛋甲", "category": "Consumable", "price": 9, "shopSellable": false, "eggPlaceId": 1}',
        '{"id": "egg-2", "name": "測試蛋乙", "category": "Consumable", "price": 9, "shopSellable": false, "eggPlaceId": 2}',
        '{"id": "gem-armor", "name": "測試護甲魔石", "category": "Stone", "price": 8, "shopSellable": false, "stone": {"random": false, "fixed": {"physicalArmor": 7}, "kind": "physicalArmor", "boxClass": 1}}',
        '{"id": "gem-plain", "name": "測試雜色魔石", "category": "Stone", "price": 8, "shopSellable": false, "stone": {"random": false, "fixed": {"agility": 4, "spirit": 2}}}',
      ]),
    ),
  ],
  [
    "monsters.json",
    content(
      file("monsters", [
        '{"id": "slug", "name": "測試蛞蝓", "healthPoints": 12, "agility": 2.7, "drops": [{"itemId": "scale", "dropRarity": 20}, {"itemId": "blade", "dropRarity": 90}], "stars": [{"star": 2, "drops": [{"itemId": "blade", "dropRarity": 40}]}, {"star": 3, "drops": []}]}',
        '{"id": "crow", "name": "測試烏鴉", "healthPoints": 30, "agility": 5, "drops": []}',
      ]),
    ),
  ],
  [
    "encounters.json",
    content(
      file("encounters", [
        '{"placeId": 1, "subPlace": 1, "monsterId": "slug", "minimumLevel": 1, "maximumLevel": 3}',
        '{"placeId": 2, "subPlace": 1, "monsterId": "crow", "minimumLevel": 4, "maximumLevel": 6, "minimumStars": 2}',
      ]),
    ),
  ],
  [
    "world.json",
    content(
      file("areas", [
        '{"id": "hills", "name": "測試丘陵", "placeIds": [1, 2], "stars": [{"levelBonus": 0, "experienceMultiplier": 1}, {"levelBonus": 5, "experienceMultiplier": 1.3, "liberation": {"title": "解放測試丘陵", "kills": [{"monsterId": "slug", "count": 8}, {"monsterId": "crow", "count": 9, "minimumMonsterLevel": 5}], "deliver": [{"itemId": "scale", "quantity": 3}]}}]}',
      ]),
      file("places", [
        '{"id": 1, "name": "測試山腳", "subPlaces": ["東側", "西側"], "drops": [{"itemId": "egg-1", "dropRarity": 70}]}',
        '{"id": 2, "name": "測試山頂", "subPlaces": ["崖邊"], "drops": [{"itemId": "egg-2", "dropRarity": 75}]}',
      ]),
    ),
  ],
  [
    "jobs.json",
    content(
      file("jobs", [
        '{"id": "job-a", "name": "測試劍客", "combatWeights": {"hit": {"strength": 0.2, "agility": 0.6}}, "criticalDamage": {"physical": 160, "magic": 120}}',
        '{"id": "job-b", "name": "測試法師", "combatWeights": {"hit": {"intelligence": 0.5}}, "criticalDamage": {"physical": 110, "magic": 170}}',
      ]),
    ),
  ],
  [
    "skills.json",
    content(
      file("skills", [
        `{"id": "ward", "name": "測試守勢", "slotType": "Passive", "timing": "BeforeAttack", "role": "Support", "description": "", "maxLevel": 2, "levels": [${passiveLevel(1, `${guard}}`)}, ${passiveLevel(2, `${guard}}, ${guard}, "whileHitPointsBelow": 25}, {"kind": "StatChange", "target": "Caster", "stat": "HitRate", "amount": 6, "rounds": 0, "trigger": "Evaded"}`)}]}`,
        '{"id": "burst", "name": "測試爆發", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "說\\"明\\"", "maxLevel": 1, "levels": [{"level": 1, "money": 50, "cooldown": 4, "conditions": [{"kind": "Chance", "percent": 90}], "costs": [{"kind": "SkillPoints", "percentOfCurrent": 10, "maximum": 40}], "effects": [{"kind": "ResetCooldown", "when": "AnyStrikeCritical"}], "strikes": [{"source": "MagicDamage", "percent": 62.5, "hits": 2, "damageType": "Magic", "modifiers": [{"kind": "DamagePerSkillPointSpent", "percent": 1.4}], "onHit": [{"kind": "DamageOverTime", "scaling": [{"basis": "MagicDamage", "ratio": 0.2}], "rounds": 3, "layers": {"perApplication": 1, "maximum": 4}}]}], "strikeDelayRounds": 2}]}',
        `{"id": "chime", "name": "測試餘音", "slotType": "Passive", "timing": "AfterNormalAttackHit", "role": "Support", "description": "", "maxLevel": 1, "levels": [{"level": 1, "money": 0, "cooldown": 0, "conditions": [], "costs": [], "effects": [], "strikes": [{"source": "NormalAttack", "percent": 25}]}]}`,
      ]),
    ),
  ],
  [
    "job-skills.json",
    content(
      file("jobSkills", [
        '{"jobId": "job-a", "skillId": "ward"}',
        '{"jobId": "job-b", "skillId": "burst"}',
      ]),
    ),
  ],
])
