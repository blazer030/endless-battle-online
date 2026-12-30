import { formatNumber } from "./format"
import type { MercenaryContract } from "./mercenaries"
import {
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

// 同伴頁顯示的內容：入口的狀態、量條、數值、果實與派遣清單

export function stableChip({ pets, maxPets }: Pick<PetsVo, "pets" | "maxPets">): string {
  const carried = pets.find((pet) => pet.carried)
  return `寵物 ${pets.length} / ${maxPets}${carried === undefined ? "" : `・${carried.name} 攜帶中`}`
}

export const hallChip = (contract: MercenaryContract | null) =>
  contract === null ? "沒有契約" : `${contract.name}・${contract.fighting ? "戰鬥中" : "休息中"}`

// 同伴頁從城門口的「同伴」紙籤展開：圓心固定在舞台 (307, 317)
export const companionsRevealOrigin = () => ({ x: 307, y: 317 })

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
// 果實加個性的總點數
export const bonusPointsOf = (pet: Pet, kind: PetBonusKind) => pet.bonuses[bonusKeys[kind]].points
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

// 餵食成功時從寵物圖上浮起的字：加成一行、親密一行，沒增加的那部分不寫（由餵食前後的寵物算出）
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

// 餵寵物：要有另一隻沒攜帶也沒鎖定的寵物，而且還沒到最高等級
export const canFeedPet = (other: Pet, recipient: Pet) =>
  other.id !== recipient.id && !other.carried && !other.locked

export const canAbsorbAny = (pets: readonly Pet[], pet: Pet) =>
  pet.level < pet.maxLevel && pets.some((other) => canFeedPet(other, pet))

// 果實停用：冷卻中、錢不夠、加成與親密都滿（吃飽不停用）
export const fruitDisabled = (pet: Pet, food: PetFood, money: number, now: Date) =>
  now.getTime() < pet.nextFeedAt.getTime() ||
  money < food.cost ||
  (fruitBonusFull(pet, food.bonus) && intimacyFull(pet))

export type DeployPlace = { id: number; name: string; level: string }
export type DeployGroup = { name: string; places: DeployPlace[] }

// 派遣清單：每個地點依大陸分組，附建議等級
export const deployGroups = (areas: readonly WorldAreaVo[]): DeployGroup[] =>
  areas
    .map((area) => ({
      name: area.name,
      places: area.places.map((place) => ({
        id: place.id,
        name: place.name,
        level: `Lv ${place.recommended.minimum}–${place.recommended.maximum}`,
      })),
    }))
    .filter((group) => group.places.length > 0)
