import { expect, test } from "vitest"
import { makePet, makePets, makeWorld } from "../test/fixtures"
import {
  feedCooldownElapsed,
  activationRatio,
  bartonGreeting,
  canHire,
  companionsCounterTop,
  deployGroups,
  stableCounterTop,
  stallScrollTarget,
  activationText,
  experienceBar,
  personalityBonus,
  feedEffect,
  fruitDisabled,
  fruitPointsText,
  absorbPreview,
  canAbsorbAny,
  hallChip,
  intimacyRatio,
  keeperLine,
  miraGreeting,
  shortPrice,
  stableChip,
  type KeeperEvent,
} from "./companions"
import type { MercenaryCatalogueEntry, MercenaryContract } from "./mercenaries"
import type { Pet, PetBonuses, PetFood } from "./pets"

const contract = (overrides: Partial<MercenaryContract> = {}): MercenaryContract => ({
  mercenaryId: "mercenary-1",
  name: "葛雷",
  remaining: 640,
  placeId: 4,
  placeName: "迷霧森林",
  fighting: true,
  nextFightAt: null,
  ...overrides,
})

const smallVigor: PetFood = {
  id: "fruit-vigor-small",
  name: "初級活力果實",
  intimacy: 1,
  cost: 20,
  bonus: "PhysicalDamage",
  points: 1,
}

// 規格 companions-screen：lines 表
test.each<[KeeperEvent, "mira" | "barton", string, boolean]>([
  [{ kind: "carried", name: "小風" }, "mira", "小風會跟著你出門囉！", false],
  [{ kind: "stored", name: "小風" }, "mira", "小風回欄裡休息囉。", false],
  [{ kind: "petRenamed", name: "小風" }, "mira", "「小風」，牠很喜歡喔！", false],
  [{ kind: "released", name: "小風" }, "mira", "小風回到野外去了，要保重喔。", false],
  [
    { kind: "petRejected", reason: "NOT_ENOUGH_MONEY" },
    "mira",
    "哎呀，這顆果實的錢好像不太夠。",
    true,
  ],
  [{ kind: "petRejected", reason: "NAME_INVALID" }, "mira", "這名字牠好像記不住呢。", true],
  [
    { kind: "petRejected", reason: "FULL", name: "小風" },
    "mira",
    "小風肚子圓滾滾的，晚點再餵吧。",
    false,
  ],
  [
    { kind: "petRejected", reason: "NOTHING_TO_GAIN", name: "小風" },
    "mira",
    "咦，剛剛沒弄好……再試一次吧？",
    true,
  ],
  [{ kind: "petRejected", reason: "TOO_SOON" }, "mira", "慢慢來，讓牠先嚼完這顆。", true],
  [
    { kind: "petAbsorbed", name: "小風", level: 13 },
    "mira",
    "小風升到 Lv 13 了！看牠多有精神。",
    false,
  ],
  [{ kind: "petAbsorbed", name: "小風", level: null }, "mira", "小風又長大了一點。", false],
  [{ kind: "petRejected", reason: "SAME_PET" }, "mira", "咦，剛剛沒弄好……再試一次吧？", true],
  [{ kind: "petRejected", reason: "PET_CARRIED" }, "mira", "咦，剛剛沒弄好……再試一次吧？", true],
  [{ kind: "petRejected", reason: "MAX_LEVEL" }, "mira", "咦，剛剛沒弄好……再試一次吧？", true],
  [{ kind: "petRejected", reason: "PET_UNKNOWN" }, "mira", "咦，剛剛沒弄好……再試一次吧？", true],
  [{ kind: "petFailed" }, "mira", "咦，剛剛沒弄好……再試一次吧？", true],
  [{ kind: "hired", name: "F級傭兵" }, "barton", "契約簽好了，F級傭兵歸你使喚。", false],
  [
    { kind: "deployed", name: "葛雷", place: "迷霧森林" },
    "barton",
    "葛雷往迷霧森林出發了。",
    false,
  ],
  [{ kind: "rested", name: "葛雷" }, "barton", "葛雷回來歇口氣了。", false],
  [{ kind: "dismissed", name: "葛雷" }, "barton", "葛雷的契約，我收回來了。", false],
  [{ kind: "mercenaryRenamed", name: "葛雷" }, "barton", "葛雷？行，名冊上改好了。", false],
  [
    { kind: "mercenaryRejected", reason: "NOT_ENOUGH_MONEY" },
    "barton",
    "錢不夠，這張契約簽不了。",
    true,
  ],
  [
    { kind: "mercenaryRejected", reason: "MERCENARY_HIRED", contractName: "葛雷" },
    "barton",
    "一次只接一份契約，先把葛雷的處理掉。",
    true,
  ],
  [
    { kind: "mercenaryRejected", reason: "HONOUR_ONLY" },
    "barton",
    "那兩位得去勳章所換，我這兒不賣。",
    true,
  ],
  [
    { kind: "mercenaryRejected", reason: "PLACE_RESTRICTED" },
    "barton",
    "那裡是禁區，我的人不去送死。",
    true,
  ],
  [
    { kind: "mercenaryRejected", reason: "NAME_INVALID" },
    "barton",
    "這名字名冊上寫不了，換一個。",
    true,
  ],
  [{ kind: "mercenaryFailed" }, "barton", "嘖，文書出了點差錯，再來一次。", true],
])("keeperLine_%#", (event, keeper, text, failed) => {
  expect(keeperLine(event)).toEqual({ keeper, text, failed })
})

// 規格 companions-screen：Entrance with a carried pet and a fighting mercenary
test("Greetings_ForACarriedPetAndAFightingMercenary", () => {
  const pets = [makePet({ id: 1, name: "小風", carried: true }), makePet({ id: 2, name: "夜影" })]

  expect(miraGreeting(pets)).toBe("小風今天也很有精神喔！要來看看牠們嗎？")
  expect(stableChip(makePets(pets))).toBe("寵物 2 / 10・小風 攜帶中")
  expect(bartonGreeting(contract())).toBe("葛雷還在迷霧森林幹活，契約我幫你顧著。")
  expect(hallChip(contract())).toBe("葛雷・戰鬥中")
})

// 上限以伺服器給的 maxPets 為準
test("StableChip_UsesTheServerLimit", () => {
  expect(stableChip(makePets([makePet({ name: "夜影" })], { maxPets: 4 }))).toBe("寵物 1 / 4")
})

test("Greetings_WithoutPetsOrContract", () => {
  expect(miraGreeting([])).toBe("獸欄空蕩蕩的……抓到寵物就帶來給我照顧吧！")
  expect(stableChip(makePets([]))).toBe("寵物 0 / 10")
  expect(miraGreeting([makePet({ name: "夜影" })])).toBe("孩子們都在欄裡等你呢，今天要帶誰出門？")
  expect(bartonGreeting(null)).toBe("想找人手？名冊上的傢伙個個都能打。")
  expect(hallChip(null)).toBe("沒有契約")
  expect(bartonGreeting(contract({ fighting: false }))).toBe("葛雷在後頭磨刀，隨時可以再派出去。")
  expect(hallChip(contract({ fighting: false }))).toBe("葛雷・休息中")
})

// 規格 companions-screen：counter top 表
test.each([
  [624, 231],
  [683, 258],
  [720, 274],
  [780, 301],
])("companionsCounterTop_%i", (height, top) => {
  expect(companionsCounterTop(height)).toBe(top)
})

// 規格 companions-screen「stable counter top」：獸欄自己的公式 250 −（780 − 舞台高）× 0.32
test.each([
  [624, 200],
  [683, 219],
  [720, 231],
  [780, 250],
])("stableCounterTop_%i", (height, top) => {
  expect(stableCounterTop(height)).toBe(top)
})

// 規格 companions-screen：Bars for a pet——親密以 100 為滿，登場率以 100% 為滿
test("Ratios_CapAtFull", () => {
  expect(intimacyRatio(100)).toBe(1)
  expect(intimacyRatio(20)).toBeCloseTo(0.2)
  expect(activationRatio(44)).toBeCloseTo(0.44)
  expect(activationRatio(60)).toBeCloseTo(0.6)
  expect(activationRatio(130)).toBe(1)
})

// 規格 companions-screen：prices 表
test.each([
  [500, "500"],
  [100_000, "10萬"],
  [1_000_000, "100萬"],
])("shortPrice_%i", (price, text) => {
  expect(shortPrice(price)).toBe(text)
})

const withFruit = (pet: Pet, key: keyof PetBonuses, fruitPoints: number): Pet => ({
  ...pet,
  bonuses: { ...pet.bonuses, [key]: { points: fruitPoints, fruitPoints } },
})

const mediumVigor = { ...smallVigor, id: "fruit-vigor-medium", intimacy: 2, cost: 50, points: 2 }
const smallSweet: PetFood = {
  ...smallVigor,
  id: "fruit-sweet-small",
  name: "初級甜味果實",
  bonus: "HealthPoints",
}

// 規格 companions-screen：Feeding a fruit（30 → 32 點、親密 88 → 90）／Feeding at full intimacy
test("FeedEffect_FloatsTheBonusAndIntimacyThatRose", () => {
  const before = withFruit(makePet({ intimacy: 88 }), "physicalDamage", 30)
  expect(
    feedEffect(before, withFruit({ ...before, intimacy: 90 }, "physicalDamage", 32), mediumVigor),
  ).toEqual(["物理傷害 +0.2%", "♥ +2"])

  const full = withFruit(makePet({ intimacy: 100 }), "healthPoints", 10)
  expect(feedEffect(full, withFruit(full, "healthPoints", 11), smallSweet)).toEqual([
    "最大 HP +0.1%",
  ])
  expect(feedEffect(full, full, smallSweet)).toEqual([])
})

// 規格 companions-screen「Feeding from the fruit trough」：點數 ÷ 10，整數不寫小數
test.each([
  [34, "+3.4%"],
  [100, "+10%"],
  [0, "+0%"],
  [2, "+0.2%"],
])("fruitPointsText_%i", (points, text) => {
  expect(fruitPointsText(points)).toBe(text)
})

// 規格 companions-screen：Deployable places——依大陸分組、排除禁區、附建議等級
test("DeployGroups_GroupByContinentWithoutRestricted", () => {
  const groups = deployGroups(makeWorld())

  expect(groups.map((group) => group.name)).toEqual(["中央大陸", "魔法王國", "禁區"])
  expect(groups[0]!.places.map((place) => [place.name, place.level])).toEqual([
    ["中央平原", "Lv 1–10"],
    ["黑暗沼澤", "Lv 10–20"],
  ])
  expect(groups.flatMap((group) => group.places).map((place) => place.name)).not.toContain(
    "廢棄洞窟",
  )
})

// 規格 companions-screen：Fruits disabled／A fruit with nothing left to give is disabled／吃飽不停用
test("FruitDisabled_WhenCoolingPoorOrNothingCanRise", () => {
  const now = new Date("2026-11-14T08:00:00Z")
  const ready = makePet({ satiety: 50, intimacy: 60, nextFeedAt: new Date(now.getTime() - 1000) })

  expect(fruitDisabled(ready, smallVigor, 100, now)).toBe(false)
  expect(
    fruitDisabled({ ...ready, nextFeedAt: new Date(now.getTime() + 3000) }, smallVigor, 100, now),
  ).toBe(true)
  expect(fruitDisabled({ ...ready, satiety: 100 }, smallVigor, 100, now)).toBe(false)
  expect(fruitDisabled(ready, smallVigor, 19, now)).toBe(true)
  const fullVigor = withFruit(ready, "physicalDamage", 100)
  expect(fruitDisabled(fullVigor, smallVigor, 100, now)).toBe(false)
  expect(fruitDisabled({ ...fullVigor, intimacy: 100 }, smallVigor, 100, now)).toBe(true)
  expect(fruitDisabled({ ...fullVigor, intimacy: 100 }, smallSweet, 100, now)).toBe(false)
})

const entry = (price: number | null): MercenaryCatalogueEntry => ({
  id: "mercenary-1",
  name: "F級傭兵",
  price,
  fights: 850,
  moneyPercent: 30,
  dropPercent: 30,
  experiencePercent: 65,
  deathCost: 5,
})

test("CanHire_NeedsPriceMoneyAndNoContract", () => {
  expect(canHire(entry(500), null, 500)).toBe(true)
  expect(canHire(entry(500), null, 499)).toBe(false)
  expect(canHire(entry(500), contract(), 1000)).toBe(false)
  expect(canHire(entry(null), null, 10_000_000)).toBe(false)
})

// 冷卻金線從已經過去的進度接著縮：餵完 4 秒才看到的線，剩 6 秒
test.each([
  [6_000, 4_000],
  [10_000, 0],
  [0, 10_000],
  [-3_000, 10_000],
  [12_000, 0],
])("FeedCooldownElapsed_FromTheRemainingTime %#", (remaining, elapsed) => {
  const now = new Date("2026-11-14T08:00:00Z")
  expect(feedCooldownElapsed(new Date(now.getTime() + remaining), now)).toBe(elapsed)
})

// 規格 companions-screen「Bars for a pet」：300 / 800 → 37.5%；登場率 44 → 44%、「44.0%」
test("experienceBar_ShowsExperienceAgainstTheNextLevel", () => {
  expect(experienceBar(makePet({ level: 8, experience: 300, experienceToNextLevel: 800 }))).toEqual(
    {
      ratio: 0.375,
      text: "300 / 800",
      max: false,
    },
  )
  expect(
    experienceBar(makePet({ level: 30, experience: 1250, experienceToNextLevel: 3000 })).text,
  ).toBe("1,250 / 3,000")
  expect(activationRatio(44)).toBeCloseTo(0.44)
  expect(activationText(44)).toBe("44.0%")
  expect(activationText(32.4)).toBe("32.4%")
})

// 規格 companions-screen「Experience at the highest level」：Lv 200 → 滿、MAX
test("experienceBar_IsFullAndMaxAtLevel200", () => {
  expect(experienceBar(makePet({ level: 200, experience: 0, experienceToNextLevel: 0 }))).toEqual({
    ratio: 1,
    text: "MAX",
    max: true,
  })
})

// 規格 companions-screen「personality bonus」表
test.each([
  ["Aggressive", "物理傷害 +10%"],
  ["Cold", "魔法傷害 +10%"],
  ["Ironwall", "最大 HP +10%"],
  ["Desperate", "登場率 +10%"],
] as const)("personalityBonus_%s", (personality, text) => {
  expect(personalityBonus(personality)).toBe(text)
})

// 規格 companions-screen：Preview before confirming（Lv 1、0 吃 1,000 → Lv 5、0 / 500）與設計稿的兩個例子
test.each([
  [1, 0, 1000, "經驗 +1,000", 5, "0 / 500"],
  [12, 340, 1600, "經驗 +1,600", 13, "740 / 1,300"],
  [12, 340, 6000, "經驗 +6,000", 16, "940 / 1,600"],
  [199, 0, 50_000, "經驗 +50,000", 200, "MAX"],
])("absorbPreview_Lv%i_%i_eats_%i", (level, experience, worth, worthText, after, barText) => {
  const preview = absorbPreview(
    makePet({ level, experience, experienceToNextLevel: 100 * level }),
    makePet({ absorbWorth: worth }),
  )
  expect(preview.worth).toBe(worthText)
  expect(preview.levelAfter).toBe(after)
  expect(preview.experience.text).toBe(barText)
})

// 規格 companions-screen：Nothing to feed——Lv 200、只有一隻、另一隻攜帶中
test("canAbsorbAny_NeedsAnotherUncarriedPetBelowTheTopLevel", () => {
  const eater = makePet({ id: 1, level: 12 })
  const other = makePet({ id: 2 })
  expect(canAbsorbAny([eater, other], eater)).toBe(true)
  expect(canAbsorbAny([eater], eater)).toBe(false)
  expect(canAbsorbAny([eater, { ...other, carried: true }], eater)).toBe(false)
  expect(canAbsorbAny([{ ...eater, level: 200 }, other], { ...eater, level: 200 })).toBe(false)
})

// 規格 companions-screen「Stable」：選中的格在可視範圍外時捲進來；捲到某一格的起點（捲動吸附點），整格看得到
test.each([
  ["在可視範圍內", 112, 6, null],
  ["在右邊外面：捲到能整格看到的第一個格起點", 430, 6, 218],
  ["在左邊外面：捲到它自己的起點", 6, 324, 6],
])("stallScrollTarget_%s", (_, left, scrollLeft, target) => {
  const starts = Array.from({ length: 10 }, (_, index) => 6 + index * 106)
  expect(stallScrollTarget(starts, left, 104, scrollLeft, 390)).toBe(target)
})
