import { canFeedPet, experienceBar } from "./companions"
import { arrangedPets, defaultPetView, type PetView } from "./petList"
import { experienceToNextLevel, levelAfterAbsorbing, type Pet } from "./pets"

// 餵寵物的多選（規格 companions-screen「Feeding pets to a pet」）；選取是寵物編號，照選的順序

// 餵寵物頁每次打開都從這裡開始：全部、等級低到高
export const defaultFeedingView: PetView = {
  ...defaultPetView,
  sort: { key: "level", descending: false },
}

export const toggleFedPet = (selected: readonly number[], petId: number): readonly number[] =>
  selected.includes(petId) ? selected.filter((id) => id !== petId) : [...selected, petId]

// 重讀之後已離開、改成攜帶中或鎖定的，不能再算在選取裡
export const stillFeedable = (
  selected: readonly number[],
  pets: readonly Pet[],
  pet: Pet,
): readonly number[] => {
  const eligible = new Set(pets.filter((other) => canFeedPet(other, pet)).map(({ id }) => id))
  return selected.filter((id) => eligible.has(id))
}

export type FeedingPreview = {
  readonly fed: readonly Pet[]
  readonly worth: number
  readonly levelBefore: number
  readonly levelAfter: number
  // 餵完之後的「經驗 / 所需」或 MAX
  readonly experienceAfter: string
  readonly reachesHighest: boolean
}

// 選的合起來會升到幾級；伺服器用同一條規則結算
export const feedingPreview = (
  pet: Pet,
  pets: readonly Pet[],
  selected: readonly number[],
): FeedingPreview => {
  const byId = new Map(pets.map((other) => [other.id, other]))
  const fed = selected.flatMap((id) => {
    const candidate = byId.get(id)
    return candidate && canFeedPet(candidate, pet) ? [candidate] : []
  })
  const worth = fed.reduce((sum, { absorbWorth }) => sum + absorbWorth, 0)
  const { level, experience } = levelAfterAbsorbing(pet, worth)
  const { maxLevel } = pet
  return {
    fed,
    worth,
    levelBefore: pet.level,
    levelAfter: level,
    experienceAfter: experienceBar({
      level,
      maxLevel,
      experience,
      experienceToNextLevel: experienceToNextLevel(level, maxLevel),
    }).text,
    reachesHighest: level >= maxLevel,
  }
}

// 三位數的等級前後對照，一般的字級在卡片裡放不下
export const hasLongLevels = ({ levelBefore, levelAfter }: FeedingPreview) =>
  `Lv ${levelBefore}Lv ${levelAfter}`.length > 10

export type FeedingRow = {
  readonly pet: Pet
  readonly selected: boolean
  readonly disabled: boolean
}

// 夠升到最高等級之後沒選的不能再選；攜帶中的排最後、不能選
export const feedingRows = (
  pet: Pet,
  pets: readonly Pet[],
  view: PetView,
  selected: readonly number[],
  { reachesHighest } = feedingPreview(pet, pets, selected),
): FeedingRow[] => {
  const picked = new Set(selected)
  const { carried, others } = arrangedPets(
    pets.filter(({ id }) => id !== pet.id),
    view,
  )
  return [
    ...others.map((other) => {
      const isSelected = !other.locked && picked.has(other.id)
      return {
        pet: other,
        selected: isSelected,
        disabled: other.locked || (!isSelected && reachesHighest),
      }
    }),
    ...(carried === null ? [] : [{ pet: carried, selected: false, disabled: true }]),
  ]
}

// 畫面只列這個篩選下的寵物，但已選的順序與經驗包含其他篩選的選取
export const feedingBulkAction = (
  pet: Pet,
  rows: readonly FeedingRow[],
  preview: FeedingPreview,
) => {
  const selected = preview.fed.map(({ id }) => id)
  const next = [...selected]
  let worth = preview.worth
  for (const row of rows) {
    if (row.selected || row.disabled) continue
    next.push(row.pet.id)
    worth += row.pet.absorbWorth
    if (levelAfterAbsorbing(pet, worth).level >= pet.maxLevel) break
  }
  if (next.length > selected.length) return { label: "全選", disabled: false, next }

  const visible = new Set(rows.filter((row) => row.selected).map(({ pet }) => pet.id))
  if (visible.size === 0) return { label: "全選", disabled: true, next: selected }
  return { label: "全不選", disabled: false, next: selected.filter((id) => !visible.has(id)) }
}
