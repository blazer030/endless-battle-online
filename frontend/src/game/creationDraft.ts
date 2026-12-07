import { CharacterNameMaxLength, nameLength } from "./names"
import type { BaseStats, CreateCharacterCommand } from "./character"
import type { GrowthStatKey, JobVo } from "./jobBook"

export const CharacterNameMinLength = 2

// 與後端 CharacterFactory 相同：四項各 10，職業的主能力 +5
const StartingStatValue = 10
const MainStatBonus = 5

// 建角登記證要填的五欄；null 表示還沒填
export type CreationDraft = {
  readonly name: string | null
  readonly sex: number | null
  readonly birth: number | null
  readonly element: number | null
  readonly jobId: string | null
}

export const emptyDraft: CreationDraft = {
  name: null,
  sex: null,
  birth: null,
  element: null,
  jobId: null,
}

// 名字去掉前後空白後要 2～12 個字；不合時回 null，草稿不變
export const acceptName = (draft: CreationDraft, input: string): CreationDraft | null => {
  const name = input.trim()
  const length = nameLength(name)
  if (length < CharacterNameMinLength || length > CharacterNameMaxLength) return null
  return { ...draft, name }
}

export const isReady = (draft: CreationDraft) =>
  draft.name !== null &&
  draft.sex !== null &&
  draft.birth !== null &&
  draft.element !== null &&
  draft.jobId !== null

export type RegistryStats = {
  readonly base: BaseStats
  readonly mainStat: GrowthStatKey
  readonly maxHealthPoints: number | null
  readonly maxManaPoints: number | null
}

// 登記證的能力區照選的職業寫；還沒選職業時是 null
export const registryStats = (job: JobVo | undefined): RegistryStats | null => {
  if (job === undefined) return null
  const even: BaseStats = {
    strength: StartingStatValue,
    intelligence: StartingStatValue,
    agility: StartingStatValue,
    spirit: StartingStatValue,
  }
  return {
    base: { ...even, [job.mainStat]: StartingStatValue + MainStatBonus },
    mainStat: job.mainStat,
    maxHealthPoints: job.startingHealthPoints,
    maxManaPoints: job.startingManaPoints,
  }
}

export const toCommand = (draft: CreationDraft): CreateCharacterCommand => {
  const { name, sex, birth, element, jobId } = draft
  if (name === null || sex === null || birth === null || element === null || jobId === null)
    throw new Error("登記證還沒填完")
  return { name, sex, birth, element, jobId }
}
