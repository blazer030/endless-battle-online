import type {
  InfoMonster,
  InfoMonsterStar,
  InfoMonstersVo,
  MonsterNumbers,
} from "../game/infoMonsters"
import { InfoJobVo, type InfoSkill } from "../game/infoJobs"
import type { InfoGuideVo } from "../game/infoGuide"
import type { InfoItem, InfoItemSources, InfoItemsVo } from "../game/infoItems"
import type { ItemSources, RecipeResult } from "../game/forge"
import { HonourShopVo, type HonourItemDetail } from "../game/honour"
import { MercenaryOverviewVo } from "../game/mercenaries"
import { PetsVo, type Pet } from "../game/pets"
import { MissionBoardVo, type Mission } from "../game/missions"
import {
  InventoryVo,
  itemCategoryIds,
  type CombatWeights,
  type HatchedPet,
  type InventoryItem,
  type ObtainedItem,
  type StatBonus,
} from "../game/inventory"
import type { AreaStars, CurrentAreaStars, WorldAreaVo, WorldPlace } from "../game/world"
import { AdventureOfflineVo, type AdvanceSummary, type LevelUpReport } from "../game/battleEvents"
import type { CharacterVo } from "../game/character"
import { CreationOptionsVo } from "../game/creationOptions"
import { JobVo } from "../game/jobBook"
import type { JobChoiceVo } from "../game/skillOverview"

export const makeCharacter = (overrides: Partial<CharacterVo> = {}): CharacterVo => ({
  name: "測試",
  level: 1,
  experience: 0,
  nextLevelExperience: 1000,
  money: 0,
  healthPoints: 50,
  manaPoints: 25,
  sex: 1,
  birth: 1,
  jobId: "test-warrior",
  jobName: "測試戰士",
  dominantAttackKind: "Physical",
  stats: {
    strength: 11,
    intelligence: 11,
    agility: 11,
    spirit: 10,
    physicalDamage: 11,
    magicDamage: 11,
    physicalArmor: 10,
    magicArmor: 10,
    hit: 11,
    evasion: 11,
    physicalCritical: 0,
    magicCritical: 0,
    physicalCriticalResistance: 0,
    magicCriticalResistance: 0,
    magicResistance: 0,
    statusResistance: 0,
    maxHealthPoints: 325,
    maxManaPoints: 88,
  },
  baseStats: {
    strength: 11,
    intelligence: 11,
    agility: 11,
    spirit: 10,
  },
  baseMaxHealthPoints: 325,
  baseMaxManaPoints: 88,
  placeId: 1,
  placeName: "中央平原",
  subPlace: 1,
  subPlaceName: "香茅綠地",
  areaName: "中央大陸",
  jobProficiency: [],
  settings: {
    potionHealthPointsPercent: 15,
    potionManaPointsPercent: 20,
    restHealthPointsPercent: 15,
    restManaPointsPercent: 15,
    escapeHealthPointsPercent: 0,
    healthPotionItemId: null,
    manaPotionItemId: null,
  },
  ...overrides,
})

// 一次請求的升級回報：預設 Lv 9 → 12、戰士熟練度 Lv 1 → Lv 2
export const makeLevelUpReport = (overrides: Partial<LevelUpReport> = {}): LevelUpReport => ({
  levelBefore: 9,
  levelAfter: 12,
  growth: { strength: 6, intelligence: 1, agility: 4, spirit: 2 },
  maxHealthPointsGrowth: 126,
  maxManaPointsGrowth: 18,
  jobId: "job-6",
  jobName: "戰士",
  proficiency: 1200,
  proficiencyLevelBefore: 1,
  proficiencyLevelAfter: 2,
  masterySkillName: null,
  ...overrides,
})

export const makeSummary = (overrides: Partial<AdvanceSummary> = {}): AdvanceSummary => ({
  fights: 0,
  wins: 0,
  losses: 0,
  timeouts: 0,
  experience: 0,
  money: 0,
  proficiency: 0,
  levelsGained: 0,
  missionKills: 0,
  skillsCast: 0,
  drops: 0,
  potionsUsed: 0,
  rests: 0,
  restCost: 0,
  restPenalties: 0,
  escapes: 0,
  ...overrides,
})

// 轉職頁的職業（/api/jobs）
const levelCosts = [4000, 6000, 9000, 13000, 18000]

// 照正式內容的門檻把累積點數換成熟練度等級與這一級的進度（同後端的算法，只給測試資料用）
export const proficiencyProgressOf = (points: number) => {
  let remaining = Math.min(
    points,
    levelCosts.reduce((total, cost) => total + cost, 0),
  )
  for (const [level, cost] of levelCosts.entries()) {
    if (remaining < cost) {
      return {
        proficiencyLevel: level,
        proficiencyInLevel: remaining,
        proficiencyForNextLevel: cost,
      }
    }
    remaining -= cost
  }
  return { proficiencyLevel: 5, proficiencyInLevel: 0, proficiencyForNextLevel: null }
}

export const makeJobChoice = (overrides: Partial<JobChoiceVo> = {}): JobChoiceVo => ({
  id: "warrior",
  name: "戰士",
  tier: 1,
  parentId: null,
  parentName: null,
  statRequirements: [],
  mainStat: "strength",
  growth: {
    strength: { minimum: 1, maximum: 2 },
    intelligence: { minimum: 0, maximum: 1 },
    agility: { minimum: 0, maximum: 1 },
    spirit: { minimum: 0, maximum: 1 },
  },
  maxHealthPointsGrowth: { minimum: 40, maximum: 60 },
  maxManaPointsGrowth: { minimum: 2, maximum: 4 },
  current: false,
  eligible: true,
  proficiency: 0,
  proficiencyLevel: 0,
  proficiencyInLevel: 0,
  proficiencyForNextLevel: 4000,
  proficiencyRequirements: [],
  skills: [],
  bonuses: [],
  proficiencyLevelBonuses: [],
  masterySkill: null,
  ...overrides,
})

const subPlaceNames: Record<number, string[]> = {
  1: ["香茅綠地", "綠風草地", "白沙海灣", "眠獸洞穴"],
  2: ["燈影隧道", "晶礦源地", "狹窄地道", "地底空洞"],
  3: ["巨大沼澤", "腐植草原", "狂火祭壇", "狩者墳場"],
  17: ["幽暗礦坑", "濕漉岩壁", "魔怪階梯", "魔實驗場"],
}

export const makePlace = (overrides: Partial<WorldPlace> & Pick<WorldPlace, "id" | "name">) => {
  const place: WorldPlace = {
    subPlaces: (subPlaceNames[overrides.id] ?? []).map((name, index) => ({
      index: index + 1,
      name,
      monsters: [],
    })),
    recommended: { minimum: 1, maximum: 10 },
    current: false,
    recommendation: "Recommended",
    monsters: [],
    ...overrides,
  }
  return place
}

// 結算回應裡只有一顆星的大區：地點條不顯示星
export const oneStar: CurrentAreaStars = { selected: 1, total: 1, liberationReady: false }

// 大區的星：total 顆，第二顆起各加 12、26、43、63 級（同正式內容）
export const makeStars = (selected = 1, unlocked = selected, total = 1): AreaStars => ({
  selected,
  unlocked,
  levels: [
    { stars: 1, levelBonus: 0, experienceMultiplier: 1 },
    { stars: 2, levelBonus: 12, experienceMultiplier: 1.2 },
    { stars: 3, levelBonus: 26, experienceMultiplier: 1.4 },
    { stars: 4, levelBonus: 43, experienceMultiplier: 1.7 },
    { stars: 5, levelBonus: 63, experienceMultiplier: 2 },
  ].slice(0, total),
})

// 中央大陸、魔法王國、禁區各取幾個地區；黑曜神廟當成一般地區，方便測沒有子地區的移動
export const makeWorld = (): WorldAreaVo[] => [
  {
    id: "central",
    name: "中央大陸",
    stars: makeStars(),
    liberation: null,
    places: [
      makePlace({ id: 1, name: "中央平原", current: true, recommendation: "Recommended" }),
      makePlace({
        id: 3,
        name: "黑暗沼澤",
        recommended: { minimum: 10, maximum: 20 },
        recommendation: "TooHard",
      }),
    ],
  },
  {
    id: "magic",
    name: "魔法王國",
    stars: makeStars(),
    liberation: null,
    places: [
      makePlace({
        id: 2,
        name: "試鍊洞窟",
        recommended: { minimum: 6, maximum: 15 },
        recommendation: "TooEasy",
      }),
    ],
  },
  {
    id: "forbidden",
    name: "禁區",
    stars: makeStars(),
    liberation: null,
    places: [
      makePlace({
        id: 17,
        name: "廢棄洞窟",
        recommended: { minimum: 60, maximum: 80 },
      }),
      makePlace({ id: 20, name: "黑曜神廟", recommended: { minimum: 130, maximum: 160 } }),
    ],
  },
]

export const emptyBonus: StatBonus = {
  strength: 0,
  intelligence: 0,
  agility: 0,
  spirit: 0,
  attack: 0,
  magicAttack: 0,
  defense: 0,
  magicDefense: 0,
  maxHealthPoints: 0,
  armorPenetration: 0,
  hit: 0,
  evasion: 0,
  physicalCritical: 0,
  magicCritical: 0,
  physicalCriticalResistance: 0,
  magicCriticalResistance: 0,
  magicResistance: 0,
  statusResistance: 0,
}

export const makeItem = (overrides: Partial<InventoryItem> = {}): InventoryItem => ({
  inventoryId: 1,
  locked: false,
  itemId: "test-sword",
  name: "測試劍",
  category: "Weapon",
  consumable: "None",
  quantity: 1,
  bonus: { ...emptyBonus, attack: 8 },
  requires: { strength: 0, intelligence: 0, agility: 0, spirit: 0 },
  jobId: null,
  supplyHealthPoints: 0,
  supplyManaPoints: 0,
  amount: 0,
  refineLevel: 0,
  refineMax: 4,
  refineBonus: emptyBonus,
  holes: 0,
  sockets: [],
  price: 200,
  bound: false,
  refineStoneLevel: null,
  enhanced: false,
  weaponSkill: null,
  contentOrder: 0,
  elixir: null,
  stone: null,
  refineRanges: [],
  eggPlaceName: null,
  ...overrides,
})

// 沒有任何取得方式的材料
export const noSources: ItemSources = {
  drops: [],
  shop: null,
  honour: null,
  recipeIds: [],
  boxes: [],
}

// 沒有能力、沒有條件的成品
export const plainResult: RecipeResult = {
  bonus: emptyBonus,
  requires: { strength: 0, intelligence: 0, agility: 0, spirit: 0 },
  holes: 0,
  refineMax: 0,
  stone: null,
  refine: null,
}

// 測試用的權重，只用敏捷、精神：命中、迴避、物理暴擊、物理暴擊抵抗＝敏捷 1，其餘四個戰鬥值＝精神 1，沒有基本護甲
// （後端 CombatWeights.Default 另外用到力量、智力，兩者不同）
const agilityOnly = { strength: 0, intelligence: 0, agility: 1, spirit: 0 }
const spiritOnly = { strength: 0, intelligence: 0, agility: 0, spirit: 1 }
const noWeights = { strength: 0, intelligence: 0, agility: 0, spirit: 0 }
export const agilityAndSpiritCombatWeights: CombatWeights = {
  hit: agilityOnly,
  evasion: agilityOnly,
  physicalCritical: agilityOnly,
  magicCritical: spiritOnly,
  physicalCriticalResistance: agilityOnly,
  magicCriticalResistance: spiritOnly,
  magicResistance: spiritOnly,
  statusResistance: spiritOnly,
  physicalArmor: noWeights,
  magicArmor: noWeights,
}

// 十二個分類都列出，道具依分類放進對應的格子；容量同後端預設（材料 40、其他 15）
export const makeInventory = (
  items: InventoryItem[] = [],
  overrides: Partial<InventoryVo> = {},
): InventoryVo =>
  InventoryVo.create({
    bag: itemCategoryIds.map((category) => ({
      category,
      capacity: category === "Material" ? 40 : 15,
      items: items.filter((item) => item.category === category),
    })),
    equipment: [],
    bonus: emptyBonus,
    // 測試戰士的傷害設定
    jobDamage: {
      physicalWeights: { strength: 1.2, intelligence: 0, agility: 0.4, spirit: 0 },
      magicWeights: { strength: 0, intelligence: 0, agility: 0, spirit: 0 },
    },
    combatWeights: agilityAndSpiritCombatWeights,
    jobBonuses: [],
    proficiencyLevelBonuses: [],
    ...overrides,
  })

// 中央平原的擊殺任務：草原史萊姆 3/8
export const makeMission = (overrides: Partial<Mission> = {}): Mission => ({
  id: "test-hunt",
  giver: "村長",
  title: "綠地上的黏液",
  description: "綠地上的史萊姆越來越多了。",
  level: 1,
  placeId: 1,
  placeName: "中央平原",
  daily: false,
  kills: [
    {
      monsterId: "grass-slime",
      monsterName: "草原史萊姆",
      placeId: 1,
      placeName: "中央平原",
      count: 8,
      progress: 3,
    },
  ],
  deliver: [],
  requirements: {
    jobId: null,
    sex: null,
    birth: null,
    prerequisiteId: null,
    prerequisiteTitle: null,
    jobName: null,
    sexName: null,
    birthName: null,
  },
  rewards: { experience: 190, money: 50, items: [], skill: null, pet: null },
  requiredSkill: null,
  completionMessage: null,
  ready: false,
  expiresAt: null,
  deliverPet: null,
  ...overrides,
})

export const makeMissionBoard = (overrides: Partial<MissionBoardVo> = {}): MissionBoardVo =>
  MissionBoardVo.create({
    available: [],
    active: [],
    completed: [],
    activeLimit: 3,
    nextDailyReset: new Date("2026-10-23T01:00:00Z"),
    firstDailyLevel: 50,
    ...overrides,
  })

export const makePet = (overrides: Partial<Pet> = {}): Pet => ({
  id: 1,
  monsterId: "grass-slime",
  species: "草原史萊姆",
  name: "小黏",
  personality: "Aggressive",
  level: 1,
  maxHealthPoints: 30,
  maxManaPoints: 10,
  physicalDamage: 12,
  magicDamage: 8,
  physicalArmor: 5,
  magicArmor: 4,
  agility: 6,
  spirit: 1,
  element: 2,
  satiety: 80,
  intimacy: 3,
  carried: false,
  locked: false,
  age: 2,
  nextFeedAt: new Date("2026-10-21T00:00:00Z"),
  activationPercent: 1.2,
  experience: 50,
  experienceToNextLevel: 100,
  maxLevel: 150,
  absorbWorth: 100,
  bonuses: {
    physicalDamage: { points: 100, fruitPoints: 0 },
    magicDamage: { points: 0, fruitPoints: 0 },
    healthPoints: { points: 0, fruitPoints: 0 },
    entry: { points: 0, fruitPoints: 0 },
  },
  strength: 3,
  intelligence: 2,
  hit: 40,
  evasion: 30,
  physicalCritical: 5,
  magicCritical: 4,
  physicalCriticalResistance: 6,
  magicCriticalResistance: 7,
  magicResistance: 8,
  statusResistance: 9,
  rarity: "Common",
  ...overrides,
})

// WOG 的八種果實，順序同後端 PetCare.Foods
export const makePets = (pets: Pet[] = [], overrides: Partial<PetsVo> = {}): PetsVo =>
  PetsVo.create({
    pets,
    maxPets: 50,
    foods: [
      {
        id: "fruit-vigor-small",
        name: "初級活力果實",
        intimacy: 1,
        cost: 20,
        bonus: "PhysicalDamage",
        points: 1,
      },
      {
        id: "fruit-aroma-small",
        name: "初級香氣果實",
        intimacy: 1,
        cost: 20,
        bonus: "MagicDamage",
        points: 1,
      },
      {
        id: "fruit-sweet-small",
        name: "初級甜味果實",
        intimacy: 1,
        cost: 20,
        bonus: "HealthPoints",
        points: 1,
      },
      {
        id: "fruit-wild-small",
        name: "初級野性果實",
        intimacy: 1,
        cost: 20,
        bonus: "Entry",
        points: 1,
      },
      {
        id: "fruit-vigor-medium",
        name: "中級活力果實",
        intimacy: 2,
        cost: 50,
        bonus: "PhysicalDamage",
        points: 2,
      },
      {
        id: "fruit-aroma-medium",
        name: "中級香氣果實",
        intimacy: 2,
        cost: 50,
        bonus: "MagicDamage",
        points: 2,
      },
      {
        id: "fruit-sweet-medium",
        name: "中級甜味果實",
        intimacy: 2,
        cost: 50,
        bonus: "HealthPoints",
        points: 2,
      },
      {
        id: "fruit-wild-medium",
        name: "中級野性果實",
        intimacy: 2,
        cost: 50,
        bonus: "Entry",
        points: 2,
      },
    ],
    ...overrides,
  })

// F 級可直接僱用，A 級只能在勳章所兌換
export const makeMercenaryOverview = (
  overrides: Partial<MercenaryOverviewVo> = {},
): MercenaryOverviewVo =>
  MercenaryOverviewVo.create({
    catalogue: [
      {
        id: "mercenary-f",
        name: "F級傭兵",
        price: 3000,
        fights: 100,
        moneyPercent: 30,
        dropPercent: 30,
        experiencePercent: 65,
        deathCost: 5,
      },
      {
        id: "mercenary-a",
        name: "A級傭兵",
        price: null,
        fights: 500,
        moneyPercent: 80,
        dropPercent: 80,
        experiencePercent: 90,
        deathCost: 1,
      },
    ],
    contract: null,
    ...overrides,
  })

// 持有大陸勳章 2、白銀勳章 0：魔石換得起，B 級傭兵換不起
// 勳章所詳情：欄位故意都填上（需求、密藥），轉換測試才看得到每一欄
export const makeHonourItem = (overrides: Partial<HonourItemDetail> = {}): HonourItemDetail => ({
  category: "Weapon",
  consumable: "None",
  bonus: { ...emptyBonus, strength: 31, attack: 440 },
  requirements: [{ stat: "strength", minimum: 435, met: false }],
  holes: 2,
  refineMax: 4,
  bound: true,
  supplyHealthPoints: 0,
  supplyManaPoints: 0,
  amount: 0,
  elixir: { kind: "Attack", multiplier: 1.05, seconds: 7200 },
  ...overrides,
})

export const makeHonourShop = (overrides: Partial<HonourShopVo> = {}): HonourShopVo =>
  HonourShopVo.create({
    medals: [
      { itemId: "silver-medal", name: "白銀勳章", owned: 0 },
      { itemId: "continent-medal", name: "大陸勳章", owned: 2 },
      { itemId: "kingdom-medal", name: "王國勳章", owned: 0 },
      { itemId: "rainforest-medal", name: "雨林勳章", owned: 0 },
      { itemId: "royal-city-medal", name: "王城勳章", owned: 0 },
    ],
    exchanges: [
      {
        id: "honour-mercenary-b",
        kind: "mercenary",
        rewardId: "mercenary-b",
        rewardName: "B級傭兵",
        quantity: 1,
        cost: [
          { itemId: "continent-medal", name: "大陸勳章", quantity: 3, owned: 2 },
          { itemId: "kingdom-medal", name: "王國勳章", quantity: 3, owned: 0 },
        ],
        affordable: false,
        item: null,
        mercenary: {
          fights: 900,
          moneyPercent: 80,
          dropPercent: 80,
          experiencePercent: 100,
          deathCost: 1,
        },
      },
      {
        id: "honour-attack-stone",
        kind: "item",
        rewardId: "attack-stone",
        rewardName: "攻擊魔石",
        quantity: 1,
        cost: [{ itemId: "continent-medal", name: "大陸勳章", quantity: 2, owned: 2 }],
        affordable: true,
        item: makeHonourItem(),
        mercenary: null,
      },
    ],
    hiredMercenaryName: "葛雷",
    ...overrides,
  })

// 公開 API 的初階職業與建角選項（轉換後的 VO）
export const makePublicJob = (overrides: Partial<Parameters<typeof JobVo.create>[0]> = {}) =>
  JobVo.create({
    id: "job-6",
    name: "戰士",
    tier: 1,
    parentId: null,
    proficiencyRequirements: [],
    statRequirements: [],
    mainStat: "strength",
    growth: {
      strength: { minimum: 2, maximum: 3 },
      intelligence: { minimum: 0, maximum: 1 },
      agility: { minimum: 1, maximum: 1 },
      spirit: { minimum: 1, maximum: 1 },
    },
    maxHealthPointsGrowth: { minimum: 40, maximum: 60 },
    maxManaPointsGrowth: { minimum: 2, maximum: 4 },
    startingHealthPoints: 350,
    startingManaPoints: 60,
    bonuses: [],
    skills: [
      {
        id: "skill-1",
        name: "爆氣",
        description: "爆發體內的鬥氣，接下來幾回合物理傷害提升。",
        slotType: "Active",
        maxLevel: 10,
        prerequisite: null,
        levels: Array.from({ length: 10 }, (_, index) => ({
          level: index + 1,
          summary: `爆氣 Lv${index + 1} 的效果`,
        })),
      },
      {
        id: "skill-61",
        name: "防禦心得",
        description: "看準來勢架開攻擊，減輕受到的物理傷害。",
        slotType: "Passive",
        maxLevel: 5,
        prerequisite: { skillId: "skill-1", name: "爆氣", level: 3 },
        levels: Array.from({ length: 5 }, (_, index) => ({
          level: index + 1,
          summary: `防禦心得 Lv${index + 1} 的效果`,
        })),
      },
    ],
    ...overrides,
  })

export const makePublicJobs = () => [
  makePublicJob(),
  makePublicJob({
    id: "job-7",
    name: "術士",
    mainStat: "intelligence",
    startingHealthPoints: 250,
    startingManaPoints: 120,
    skills: [],
  }),
  makePublicJob({
    id: "job-8",
    name: "盜賊",
    mainStat: "agility",
    startingHealthPoints: 300,
    startingManaPoints: 70,
    skills: [],
  }),
  makePublicJob({
    id: "job-9",
    name: "樂手",
    mainStat: "spirit",
    startingHealthPoints: 300,
    startingManaPoints: 100,
    skills: [],
  }),
  makePublicJob({
    id: "job-10",
    name: "劍士",
    tier: 2,
    parentId: "job-6",
    startingHealthPoints: null,
    startingManaPoints: null,
    skills: [],
  }),
]

// 資訊頁的一個技能；每級費用 1000 × 等級
export const makeInfoSkill = (overrides: Partial<InfoSkill> = {}): InfoSkill => ({
  id: "skill-1",
  name: "爆氣",
  slotType: "Active",
  description: "爆發體內的鬥氣。",
  icon: null,
  maxLevel: 10,
  mastery: false,
  levels: Array.from({ length: 10 }, (_, index) => ({
    level: index + 1,
    money: 1000 * (index + 1),
    rows: [
      { kind: "Role", text: "攻擊" },
      { kind: "Trigger", text: "機率 30%" },
      { kind: "Cost", text: `SP ${10 + index}` },
      { kind: "Effect", text: `造成 ${100 + 5 * index}% 物理傷害` },
      { kind: "Cooldown", text: "3 回合" },
    ],
  })),
  ...overrides,
})

// 資訊頁的職業：一階戰士
export const makeInfoJob = (overrides: Partial<Parameters<typeof InfoJobVo.create>[0]> = {}) =>
  InfoJobVo.create({
    id: "job-6",
    name: "戰士",
    tier: 1,
    statRequirements: [],
    proficiencyRequirements: [],
    mainStat: "strength",
    growth: {
      strength: { minimum: 3, maximum: 5 },
      intelligence: { minimum: 0, maximum: 1 },
      agility: { minimum: 1, maximum: 1 },
      spirit: { minimum: 1, maximum: 2 },
    },
    maxHealthPointsGrowth: { minimum: 40, maximum: 60 },
    maxManaPointsGrowth: { minimum: 2, maximum: 4 },
    startingHealthPoints: 350,
    startingManaPoints: 60,
    bonuses: [],
    damage: {
      physicalWeights: { ...noWeights, strength: 1.5, agility: 0.3 },
      magicWeights: { ...noWeights, intelligence: 0.6, spirit: 0.2 },
      stability: 55,
      normalAttack: "Physical",
    },
    combatWeights: {
      hit: { ...noWeights, agility: 1 },
      evasion: { ...noWeights, agility: 1 },
      physicalCritical: { ...noWeights, strength: 0.3, agility: 0.85 },
      magicCritical: noWeights,
      physicalCriticalResistance: { ...noWeights, strength: 1 },
      magicCriticalResistance: { ...noWeights, spirit: 1 },
      magicResistance: { ...noWeights, spirit: 1 },
      statusResistance: { ...noWeights, spirit: 1 },
      physicalArmor: { ...noWeights, strength: 0.22 },
      magicArmor: { ...noWeights, spirit: 0.1 },
    },
    criticalDamage: { physical: 170, magic: 130 },
    proficiencyLevelCosts: [4000, 6000, 9000, 13000, 18000],
    proficiencyLevelBonuses: [1, 1.5, 2, 2.5, 3].map((value, index) => ({
      level: index + 1,
      target: "Strength",
      kind: "Percent",
      value,
    })),
    skills: [makeInfoSkill()],
    ...overrides,
  })

// 兩個一階、三個二階；騎士要戰士與樂手
export const makeInfoJobs = () => [
  makeInfoJob(),
  makeInfoJob({ id: "job-9", name: "樂手", mainStat: "spirit" }),
  ...[
    { id: "job-11", name: "騎士", from: ["戰士", "樂手"] },
    { id: "job-10", name: "劍士", from: ["戰士"] },
    { id: "job-16", name: "吟遊詩人", from: ["樂手"] },
  ].map(({ id, name, from }) =>
    makeInfoJob({
      id,
      name,
      tier: 2,
      proficiencyRequirements: from.map((required) => ({
        jobId: required === "戰士" ? "job-6" : "job-9",
        name: required,
        level: 3,
      })),
      startingHealthPoints: null,
      startingManaPoints: null,
    }),
  ),
]

export const makeCreationOptions = () =>
  CreationOptionsVo.create({
    sexes: [
      { id: 1, name: "男" },
      { id: 2, name: "女" },
    ],
    births: [
      { id: 1, name: "中央大陸" },
      { id: 2, name: "魔法王國" },
      { id: 3, name: "熱帶雨林" },
      { id: 4, name: "末日王城" },
    ],
  })

// 使用道具得到的道具：預設一顆魔石
export const makeObtainedItem = (
  name: string,
  overrides: Partial<ObtainedItem> = {},
): ObtainedItem => ({
  itemId: `stone-${name}`,
  name,
  category: "Stone",
  quantity: 1,
  ...overrides,
})

export const makeHatchedPet = (overrides: Partial<HatchedPet> = {}): HatchedPet => ({
  monsterId: "monster-3",
  name: "香茅史萊姆",
  level: 2,
  personality: "Aggressive",
  rarity: "Common",
  ...overrides,
})

// 先結算的那段離開期間：預設沒有戰鬥、離開 0 秒
export const makeOffline = (
  overrides: Partial<Parameters<typeof AdventureOfflineVo.create>[0]> = {},
): AdventureOfflineVo =>
  AdventureOfflineVo.create({
    events: [],
    summary: makeSummary(),
    eventsCoverAll: true,
    character: makeCharacter(),
    mercenary: null,
    waitSecondsLeft: 0,
    waitEvent: null,
    levelUp: null,
    areaStars: oneStar,
    activeMissions: [],
    offline: {
      awaySeconds: 0,
      capped: false,
      caughtUp: true,
      items: [],
      discardedItems: 0,
      missions: [],
    },
    ...overrides,
  })

const monsterNumbers = (overrides: Partial<MonsterNumbers> = {}): MonsterNumbers => ({
  healthPoints: 100,
  manaPoints: 10,
  physicalDamage: 20,
  magicDamage: 21,
  physicalArmor: 30,
  magicArmor: 31,
  strength: 40,
  intelligence: 41,
  agility: 42,
  spirit: 43,
  experience: 50,
  money: 20,
  ...overrides,
})

// 沒指定時是 1 星
export const makeInfoMonsterStar = ({
  minimum,
  maximum,
  ...overrides
}: Partial<Omit<InfoMonsterStar, "minimum" | "maximum">> & {
  minimum?: Partial<MonsterNumbers>
  maximum?: Partial<MonsterNumbers>
} = {}): InfoMonsterStar => ({
  stars: 1,
  minimumLevel: 1,
  maximumLevel: 1,
  skills: [],
  drops: [],
  ...overrides,
  minimum: monsterNumbers(minimum),
  maximum: monsterNumbers(maximum),
})

// 每多一星加 12 級
export const levelsPerStar = (
  minimumLevel: number,
  maximumLevel: number,
  starLevels: readonly number[] = [1, 2, 3, 4, 5],
) =>
  starLevels.map((stars) => ({
    stars,
    minimumLevel: minimumLevel + (stars - 1) * 12,
    maximumLevel: maximumLevel + (stars - 1) * 12,
  }))

export const makeInfoMonster = (overrides: Partial<InfoMonster> = {}): InfoMonster => ({
  id: "monster-1",
  name: "史萊姆",
  elementName: "水",
  rarity: "Common",
  placeId: 1,
  subPlaces: [],
  stars: levelsPerStar(1, 2).map(makeInfoMonsterStar),
  ...overrides,
})

// 兩個大區各一個地點：中央平原有史萊姆、火龍與稀有的史萊姆王，魔法森林有冰龍
export const makeInfoMonsters = (overrides: Partial<InfoMonstersVo> = {}): InfoMonstersVo => ({
  areas: [
    { id: "central", name: "中央大陸" },
    { id: "magic", name: "魔法王國" },
  ],
  places: [
    {
      id: 1,
      name: "中央平原",
      areaId: "central",
      subPlaces: ["香茅綠地", "綠風草地"],
      stars: levelsPerStar(1, 5),
      drops: [],
    },
    {
      id: 2,
      name: "魔法森林",
      areaId: "magic",
      subPlaces: [],
      stars: levelsPerStar(21, 25),
      drops: [],
    },
  ],
  monsters: [
    makeInfoMonster(),
    makeInfoMonster({ id: "monster-3", name: "火龍", elementName: "火" }),
    makeInfoMonster({
      id: "monster-7",
      name: "史萊姆王",
      rarity: "Rare",
      stars: levelsPerStar(2, 2).map(makeInfoMonsterStar),
    }),
    makeInfoMonster({ id: "monster-2", name: "冰龍", placeId: 2 }),
  ],
  ...overrides,
})

export const makeInfoItemSources = (overrides: Partial<InfoItemSources> = {}): InfoItemSources => ({
  shop: null,
  monsterDrops: [],
  placeDrops: [],
  recipes: [],
  honour: [],
  boxes: [],
  unreleasedDrop: false,
  ...overrides,
})

export const makeInfoItem = ({
  sources,
  ...overrides
}: Partial<Omit<InfoItem, "sources">> & { sources?: Partial<InfoItemSources> } = {}): InfoItem => ({
  id: "item-1",
  name: "鐵劍",
  category: "Weapon",
  sellPrice: 100,
  bonus: emptyBonus,
  requires: { strength: 0, intelligence: 0, agility: 0, spirit: 0 },
  holes: 0,
  refineMax: 0,
  supplyHealthPoints: 0,
  supplyManaPoints: 0,
  consumable: "None",
  amount: 0,
  elixir: null,
  stone: null,
  refineRanges: [],
  eggPlaceName: null,
  weaponSkill: null,
  usedIn: [],
  ...overrides,
  sources: makeInfoItemSources(sources),
})

// 鐵劍由鐵礦做成，木刀在商店賣，獸皮由史萊姆（monster-1）掉
export const makeInfoItems = (): InfoItemsVo => [
  makeInfoItem({
    bonus: { ...emptyBonus, attack: 15 },
    sources: {
      recipes: [
        {
          id: "recipe-1",
          resultQuantity: 1,
          successRate: 80,
          cost: 1000,
          materials: [
            { itemId: "item-2", quantity: 2 },
            { itemId: "item-3", quantity: 1 },
          ],
          requiredMissionTitle: null,
        },
      ],
    },
  }),
  makeInfoItem({ id: "item-3", name: "木刀", sources: { shop: { level: 1, price: 6 } } }),
  makeInfoItem({ id: "item-2", name: "鐵礦", category: "Material", usedIn: ["item-1"] }),
  makeInfoItem({
    id: "item-4",
    name: "獸皮",
    category: "Material",
    sources: {
      monsterDrops: [
        {
          monsterId: "monster-1",
          monsterName: "史萊姆",
          placeName: "中央平原",
          denominator: 3,
          stars: null,
        },
      ],
    },
  }),
]

export const makeInfoGuide = (overrides: Partial<InfoGuideVo> = {}): InfoGuideVo => ({
  areaStars: [
    {
      areaId: "central",
      areaName: "中央大陸",
      stars: [
        { stars: 1, levelBonus: 0, experienceMultiplier: 1, liberationKills: null },
        { stars: 2, levelBonus: 12, experienceMultiplier: 1.2, liberationKills: 30 },
      ],
    },
  ],
  inn: {
    seconds: 28800,
    rooms: [{ name: "學徒閣樓", kind: "Experience", multiplier: 1.1, pricePerLevel: 100 }],
  },
  mercenaries: [
    {
      name: "F級傭兵",
      fights: 850,
      experiencePercent: 65,
      moneyPercent: 30,
      dropPercent: 30,
      deathCost: 5,
    },
  ],
  proficiencyLevelTotals: [100, 300, 700, 1500, 3100],
  ...overrides,
})
