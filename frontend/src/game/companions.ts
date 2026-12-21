import { formatNumber } from "./format"
import type { MercenaryCatalogueEntry, MercenaryContract } from "./mercenaries"
import {
  experienceToNextLevel,
  levelAfterAbsorbing,
  petBonusKinds,
  type Pet,
  type PetBonuses,
  type PetBonusKind,
  type PetFood,
  type PetPersonality,
  type PetsVo,
} from "./pets"
import { baseStatLabels } from "./stats"
import type { WorldAreaVo } from "./world"
import { CounterReferenceHeight } from "./stageLayout"

// 同伴畫面（設計板 CompanionsFit）的純模型：管理人台詞、狀態小籤、量條比例、版位

export type Keeper = "mira" | "barton"

export type KeeperEvent =
  | { kind: "carried" | "stored" | "petRenamed" | "released"; name: string }
  | { kind: "petRejected"; reason: string; name?: string }
  | { kind: "petFailed" }
  // 餵寵物成功；level 是升到的等級，沒升級時 null
  | { kind: "petAbsorbed"; name: string; level: number | null }
  | { kind: "hired"; name: string }
  | { kind: "deployed"; name: string; place: string }
  | { kind: "rested" | "dismissed" | "mercenaryRenamed"; name: string }
  | { kind: "mercenaryRejected"; reason: string; contractName?: string }
  | { kind: "mercenaryFailed" }

export type KeeperLine = { keeper: Keeper; text: string; failed: boolean }

const MiraFailed = "咦，剛剛沒弄好……再試一次吧？"
const BartonFailed = "嘖，文書出了點差錯，再來一次。"

const miraRejections: Record<string, string> = {
  NOT_ENOUGH_MONEY: "哎呀，這顆果實的錢好像不太夠。",
  NAME_INVALID: "這名字牠好像記不住呢。",
  TOO_SOON: "慢慢來，讓牠先嚼完這顆。",
}

const bartonRejection = (reason: string, contractName: string | undefined): string | undefined => {
  switch (reason) {
    case "NOT_ENOUGH_MONEY":
      return "錢不夠，這張契約簽不了。"
    case "MERCENARY_HIRED":
      return `一次只接一份契約，先把${contractName ?? "那位"}的處理掉。`
    case "HONOUR_ONLY":
      return "那兩位得去勳章所換，我這兒不賣。"
    case "PLACE_RESTRICTED":
      return "那裡是禁區，我的人不去送死。"
    case "NAME_INVALID":
      return "這名字名冊上寫不了，換一個。"
    default:
      return undefined
  }
}

const mira = (text: string, failed = false): KeeperLine => ({ keeper: "mira", text, failed })
const barton = (text: string, failed = false): KeeperLine => ({ keeper: "barton", text, failed })

// 管理人在木台標頭（或羊皮紙裡）說的一句；伺服器不認得的原因與連線錯誤都用「沒弄好」那句
export function keeperLine(event: KeeperEvent): KeeperLine {
  switch (event.kind) {
    case "carried":
      return mira(`${event.name}會跟著你出門囉！`)
    case "stored":
      return mira(`${event.name}回欄裡休息囉。`)
    case "petRenamed":
      return mira(`「${event.name}」，牠很喜歡喔！`)
    case "released":
      return mira(`${event.name}回到野外去了，要保重喔。`)
    case "petRejected":
      // 吃飽不是出錯：按果實時就由米菈說，伺服器擋下 FULL 也說同一句
      return event.reason === "FULL"
        ? mira(`${event.name ?? "牠"}肚子圓滾滾的，晚點再餵吧。`)
        : mira(miraRejections[event.reason] ?? MiraFailed, true)
    case "petFailed":
      return mira(MiraFailed, true)
    case "petAbsorbed":
      return mira(
        event.level === null
          ? `${event.name}又長大了一點。`
          : `${event.name}升到 Lv ${event.level} 了！看牠多有精神。`,
      )
    case "hired":
      return barton(`契約簽好了，${event.name}歸你使喚。`)
    case "deployed":
      return barton(`${event.name}往${event.place}出發了。`)
    case "rested":
      return barton(`${event.name}回來歇口氣了。`)
    case "dismissed":
      return barton(`${event.name}的契約，我收回來了。`)
    case "mercenaryRenamed":
      return barton(`${event.name}？行，名冊上改好了。`)
    case "mercenaryRejected":
      return barton(bartonRejection(event.reason, event.contractName) ?? BartonFailed, true)
    case "mercenaryFailed":
      return barton(BartonFailed, true)
  }
}

export function miraGreeting(pets: readonly Pet[]): string {
  if (pets.length === 0) return "獸欄空蕩蕩的……抓到寵物就帶來給我照顧吧！"
  const carried = pets.find((pet) => pet.carried)
  return carried === undefined
    ? "孩子們都在欄裡等你呢，今天要帶誰出門？"
    : `${carried.name}今天也很有精神喔！要來看看牠們嗎？`
}

export function stableChip({ pets, maxPets }: Pick<PetsVo, "pets" | "maxPets">): string {
  const carried = pets.find((pet) => pet.carried)
  return `寵物 ${pets.length} / ${maxPets}${carried === undefined ? "" : `・${carried.name} 攜帶中`}`
}

export function bartonGreeting(contract: MercenaryContract | null): string {
  if (contract === null) return "想找人手？名冊上的傢伙個個都能打。"
  return contract.fighting
    ? `${contract.name}還在${contract.placeName ?? "外頭"}幹活，契約我幫你顧著。`
    : `${contract.name}在後頭磨刀，隨時可以再派出去。`
}

export const hallChip = (contract: MercenaryContract | null) =>
  contract === null ? "沒有契約" : `${contract.name}・${contract.fighting ? "戰鬥中" : "休息中"}`

// 同伴畫面從城門口的「同伴」紙籤展開：圓心固定在舞台 (307, 317)
export const companionsRevealOrigin = () => ({ x: 307, y: 317 })

// 獸欄、傭兵所的木台上緣：844 高時 330，每矮 1 上移 0.45
export const companionsCounterTop = (stageHeight: number) =>
  Math.round(330 - (CounterReferenceHeight - stageHeight) * 0.45)

// 獸欄自己的木台上緣：780 高時 250，每矮 1 上移 0.32（入口與傭兵所照舊用上一條）
export const stableCounterTop = (stageHeight: number) =>
  Math.round(250 - (780 - stageHeight) * 0.32)

// 選中的格在柵欄列可視範圍外時要捲到哪：一定捲到某一格的起點（捲動吸附點），不然會被吸回去、露不完整；
// 在左邊外面捲到它自己的起點，在右邊外面捲到能讓它整格露出的第一個起點；已經看得到時 null
export const stallScrollTarget = (
  stallStarts: readonly number[],
  left: number,
  width: number,
  scrollLeft: number,
  viewWidth: number,
): number | null => {
  if (left < scrollLeft) return left
  const right = left + width
  if (right <= scrollLeft + viewWidth) return null
  return stallStarts.find((start) => start >= right - viewWidth) ?? left
}

const ratio = (value: number, full: number) => Math.min(1, Math.max(0, value / full))

// 親密以 100 為滿，登場率以 100% 為滿（飽腹不顯示）
export const intimacyRatio = (intimacy: number) => ratio(intimacy, 100)
export const activationRatio = (percent: number) => ratio(percent, 100)
export const activationText = (percent: number) => `${percent.toFixed(1)}%`

export type ExperienceBar = { readonly ratio: number; readonly text: string; readonly max: boolean }

// 經驗條：經驗 / 下一級所需；最高等級時全滿、寫 MAX
export const experienceBar = (
  pet: Pick<Pet, "level" | "maxLevel" | "experience" | "experienceToNextLevel">,
): ExperienceBar =>
  pet.level >= pet.maxLevel || pet.experienceToNextLevel <= 0
    ? { ratio: 1, text: "MAX", max: true }
    : {
        ratio: ratio(pet.experience, pet.experienceToNextLevel),
        text: `${formatNumber(pet.experience)} / ${formatNumber(pet.experienceToNextLevel)}`,
        max: false,
      }

// 四項加成的名稱，順序同果實槽
export const petBonusLabels: Record<PetBonusKind, string> = {
  PhysicalDamage: "物理傷害",
  MagicDamage: "魔法傷害",
  HealthPoints: "最大 HP",
  Entry: "登場率",
}

// 個性加的那一項（固定 +10%）
const personalityBonusKinds: Record<PetPersonality, PetBonusKind> = {
  Aggressive: "PhysicalDamage",
  Cold: "MagicDamage",
  Ironwall: "HealthPoints",
  Desperate: "Entry",
}

export const personalityBonus = (personality: PetPersonality) =>
  `${petBonusLabels[personalityBonusKinds[personality]]} +10%`

// 寵物的能力與戰鬥數值，名稱與順序同角色頁；物種已不在內容裡時寫破折號
const petValue = (value: number | null) => (value === null ? "—" : formatNumber(value))

export type PetValueRow = { readonly label: string; readonly value: string }
export type PetCombatRow = {
  readonly label: string
  readonly physical: string
  readonly magic: string
}

export const petAbilityRows = (pet: Pet): PetValueRow[] =>
  baseStatLabels.map(({ key, label }) => ({ label, value: petValue(pet[key]) }))

export const petCombatTableRows = (pet: Pet): PetCombatRow[] => [
  { label: "傷害", physical: petValue(pet.physicalDamage), magic: petValue(pet.magicDamage) },
  { label: "護甲", physical: petValue(pet.physicalArmor), magic: petValue(pet.magicArmor) },
  { label: "暴擊", physical: petValue(pet.physicalCritical), magic: petValue(pet.magicCritical) },
  {
    label: "暴擊抵抗",
    physical: petValue(pet.physicalCriticalResistance),
    magic: petValue(pet.magicCriticalResistance),
  },
]

// 兩欄格逐列排：最大 HP｜最大 SP、命中｜魔法抵抗、迴避｜異常狀態抵抗
export const petCombatSingleRows = (pet: Pet): PetValueRow[] => [
  { label: "最大 HP", value: petValue(pet.maxHealthPoints) },
  { label: "最大 SP", value: petValue(pet.maxManaPoints) },
  { label: "命中", value: petValue(pet.hit) },
  { label: "魔法抵抗", value: petValue(pet.magicResistance) },
  { label: "迴避", value: petValue(pet.evasion) },
  { label: "異常狀態抵抗", value: petValue(pet.statusResistance) },
]

// 名冊便條上的價格：滿一萬寫「n萬」
export const shortPrice = (price: number) =>
  price >= 10_000 ? `${formatNumber(price / 10_000)}萬` : formatNumber(price)

const bonusKeys: Record<PetBonusKind, keyof PetBonuses> = {
  PhysicalDamage: "physicalDamage",
  MagicDamage: "magicDamage",
  HealthPoints: "healthPoints",
  Entry: "entry",
}

// 果實累計的點數（不含個性）；每項滿 100 點
export const FruitPointsFull = 100
export const fruitPointsOf = (pet: Pet, kind: PetBonusKind) =>
  pet.bonuses[bonusKeys[kind]].fruitPoints
export const fruitBonusFull = (pet: Pet, kind: PetBonusKind) =>
  fruitPointsOf(pet, kind) >= FruitPointsFull
export const intimacyFull = (pet: Pet) => pet.intimacy >= 100
// 吃飽（飽腹 ≥ 100）：果實照樣能按，按了不送、由米菈說
export const petFull = (pet: Pet) => pet.satiety >= 100

// 點數 ÷ 10 的百分比：一位小數，整數時不寫小數
const pointsPercent = (points: number) => {
  const percent = points / 10
  return Number.isInteger(percent) ? `${percent}` : percent.toFixed(1)
}
export const fruitPointsText = (points: number) => `+${pointsPercent(points)}%`

// 餵食成功時從柵欄上浮起的字：加成一行、親密一行，沒增加的那部分不寫（由餵食前後的寵物算出）
export const feedEffect = (before: Pet, after: Pet, food: PetFood): string[] => {
  const bonusGain = fruitPointsOf(after, food.bonus) - fruitPointsOf(before, food.bonus)
  const intimacyGain = after.intimacy - before.intimacy
  return [
    ...(bonusGain > 0 ? [`${petBonusLabels[food.bonus]} ${fruitPointsText(bonusGain)}`] : []),
    ...(intimacyGain > 0 ? [`♥ +${intimacyGain}`] : []),
  ]
}

// 果實槽：四項加成各一列（順序固定），每列初級、中級各一顆
export type FruitRow = {
  readonly kind: PetBonusKind
  readonly label: string
  readonly points: number
  readonly foods: readonly PetFood[]
}

export const fruitRows = (pet: Pet, foods: readonly PetFood[]): FruitRow[] =>
  petBonusKinds.map((kind) => ({
    kind,
    label: petBonusLabels[kind],
    points: fruitPointsOf(pet, kind),
    foods: foods.filter((food) => food.bonus === kind).sort((a, b) => a.cost - b.cost),
  }))

// 欄頭的價格：初級、中級
export const fruitPrices = (foods: readonly PetFood[]) =>
  [...new Set(foods.map((food) => food.cost))].sort((a, b) => a - b)

// 果實鈕的唸法；滿的部分寫「已滿」
export const fruitLabel = (pet: Pet, food: PetFood) =>
  `${food.name}，${petBonusLabels[food.bonus]} ${
    fruitBonusFull(pet, food.bonus) ? "已滿" : fruitPointsText(food.points)
  }，親密 ${intimacyFull(pet) ? "已滿" : `+${food.intimacy}`}，${food.cost} 金錢`

// 餵食冷卻（伺服器 PetCare 的 10 秒）
export const FeedCooldownMilliseconds = 10_000

// 冷卻已經過了多久：果實槽的金線從這個進度接著縮
export const feedCooldownElapsed = (nextFeedAt: Date, now: Date) =>
  Math.min(
    FeedCooldownMilliseconds,
    Math.max(0, FeedCooldownMilliseconds - (nextFeedAt.getTime() - now.getTime())),
  )

// 餵寵物：要有另一隻沒攜帶的寵物，而且還沒到最高等級
export const canAbsorbAny = (pets: readonly Pet[], pet: Pet) =>
  pet.level < pet.maxLevel && pets.some((other) => other.id !== pet.id && !other.carried)

export type AbsorbPreview = {
  readonly worth: string
  readonly levelBefore: number
  readonly levelAfter: number
  readonly experience: ExperienceBar
}

// 確認前的預覽：吃掉 absorbed 之後的等級與經驗條（伺服器用同一條規則結算）
export const absorbPreview = (pet: Pet, absorbed: Pet): AbsorbPreview => {
  const after = levelAfterAbsorbing(pet, absorbed.absorbWorth)
  return {
    worth: `經驗 +${formatNumber(absorbed.absorbWorth)}`,
    levelBefore: pet.level,
    levelAfter: after.level,
    experience: experienceBar({
      level: after.level,
      maxLevel: pet.maxLevel,
      experience: after.experience,
      experienceToNextLevel: experienceToNextLevel(after.level, pet.maxLevel),
    }),
  }
}

// 果實停用：冷卻中、錢不夠、加成與親密都滿（吃飽不停用）
export const fruitDisabled = (pet: Pet, food: PetFood, money: number, now: Date) =>
  now.getTime() < pet.nextFeedAt.getTime() ||
  money < food.cost ||
  (fruitBonusFull(pet, food.bonus) && intimacyFull(pet))

// 勳章所兌換 C、B 級要用的兩種勳章（大陸、王國）的道具內容圖鍵；名冊便條上畫這兩枚
export const HonourMedalKeys = ["item-1304", "item-1305"] as const

export const canHire = (
  entry: MercenaryCatalogueEntry,
  contract: MercenaryContract | null,
  money: number,
) => entry.price !== null && contract === null && money >= entry.price

export type DeployPlace = { id: number; name: string; level: string }
export type DeployGroup = { name: string; places: DeployPlace[] }

// 派遣清單：依大陸分組、排除禁區，附建議等級
export const deployGroups = (areas: readonly WorldAreaVo[]): DeployGroup[] =>
  areas
    .map((area) => ({
      name: area.name,
      places: area.places
        .filter((place) => !place.restricted)
        .map((place) => ({
          id: place.id,
          name: place.name,
          level: `Lv ${place.recommended.minimum}–${place.recommended.maximum}`,
        })),
    }))
    .filter((group) => group.places.length > 0)
