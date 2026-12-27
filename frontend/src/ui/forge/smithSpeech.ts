import type { ForgeData } from "../../game/forgePlaces"
import {
  confirmationTalk,
  outcomeTalk,
  type ForgeOutcome,
  type ForgeStep,
  type ForgeTalk,
} from "../../game/forgeTalk"

// 洛岡在前層說的事。serial 是第幾次的結果，attempt 是連續做的第幾次
export type Talk =
  | { readonly kind: "confirmation"; readonly step: ForgeStep }
  | {
      readonly kind: "outcome"
      readonly outcome: ForgeOutcome
      readonly serial: number
      readonly attempt: number
    }
  // back 是送出時正在看的，點掉之後回到那裡
  | {
      readonly kind: "failure"
      readonly text: string
      readonly line: string
      readonly serial: number
      readonly back: Talk
    }
  | { readonly kind: "loadFailure"; readonly serial: number }

// 要說的東西已經不在時是 null
export const speechOf = (
  talk: Extract<Talk, { kind: "confirmation" | "outcome" }>,
  data: ForgeData | null,
): ForgeTalk | null => {
  if (data === null) return null
  return talk.kind === "outcome"
    ? outcomeTalk(talk.outcome, data)
    : confirmationTalk(talk.step, data)
}

export const canSpeak = (talk: Talk, data: ForgeData | null) =>
  talk.kind === "failure" || talk.kind === "loadFailure" || speechOf(talk, data) !== null
