import { CharacterNameMaxLength, shownNameLength } from "./names"
import type { CreateCharacterCommand } from "./character"

export const CharacterNameMinLength = 2

// 建角登記證要填的四欄；null 表示還沒填
export type CreationDraft = {
  readonly name: string | null
  readonly sex: number | null
  readonly birth: number | null
  readonly jobId: string | null
}

export const emptyDraft: CreationDraft = {
  name: null,
  sex: null,
  birth: null,
  jobId: null,
}

// 名字去掉前後空白後要 2～12 個字；不合時回 null，草稿不變
export const acceptName = (draft: CreationDraft, input: string): CreationDraft | null => {
  const name = input.trim()
  const length = shownNameLength(name)
  if (length < CharacterNameMinLength || length > CharacterNameMaxLength) return null
  return { ...draft, name }
}

export const toCommand = (draft: CreationDraft): CreateCharacterCommand => {
  const { name, sex, birth, jobId } = draft
  if (name === null || sex === null || birth === null || jobId === null)
    throw new Error("登記證還沒填完")
  return { name, sex, birth, jobId }
}
