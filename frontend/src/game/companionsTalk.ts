import { formatNumber } from "./format"
import type { MercenaryCatalogueEntry, MercenaryContract } from "./mercenaries"
import type { Pet } from "./pets"

// 米菈與巴頓說的話（規格 companions-screen「Keepers speak results」等）；「\n」是對話框裡的換行

export type KeeperLines = {
  readonly line: string
  readonly result?: { readonly kind: "success" | "failure" | "warning"; readonly text: string }
}

const success = (text: string, line: string): KeeperLines => ({
  line,
  result: { kind: "success", text },
})
const failure = (text: string, line: string): KeeperLines => ({
  line,
  result: { kind: "failure", text },
})
const shortOfMoney = (line: string): KeeperLines => ({
  line,
  result: { kind: "warning", text: "金錢不足" },
})

export const miraGreetingLine = (pets: readonly Pet[]) => {
  if (pets.length === 0) return "獸欄空蕩蕩的……\n孵出寵物就帶來給我照顧吧！"
  const carried = pets.find((pet) => pet.carried)
  return carried === undefined
    ? "孩子們都在欄裡等你呢，\n今天要帶誰出門？"
    : `${carried.name}今天也很有精神喔！\n要來看看牠們嗎？`
}

export const bartonGreetingLine = (contract: MercenaryContract | null) => {
  if (contract === null) return "想找人手？\n名冊上的傢伙個個都能打。"
  return contract.fighting
    ? `${contract.name}還在${contract.placeName ?? "外頭"}幹活，\n契約我幫你顧著。`
    : `${contract.name}在後頭磨刀，\n隨時可以再派出去。`
}

export const miraLoadFailure = failure("讀取失敗", "咦，名冊放到哪去了……\n再等我一下喔。")
export const bartonLoadFailure = failure("讀取失敗", "嘖，名冊不見了。\n我再找找。")

export const petRenameLine = "要幫牠取什麼名字呢？"
export const releaseQuestionLine = (name: string) => `要讓${name}回野外去嗎？\n牠就不會再回來了喔。`
export const feedingQuestionLine = (name: string, fed: readonly Pick<Pet, "name">[]) =>
  fed.length === 1
    ? `要把${fed[0].name}餵給${name}嗎？\n${fed[0].name}就不會再回來了喔。`
    : `要把這 ${fed.length} 隻餵給${name}嗎？\n牠們就不會再回來了喔。`

export const mercenaryRenameLine = "要改叫什麼？\n寫清楚點。"
export const dismissQuestionLine = (name: string) => `要收掉${name}的契約？\n剩下的場次不退錢。`
export const deployQuestionLine = (name: string, place: string) => `派${name}去${place}？`

export type PetOutcome =
  | { readonly kind: "carried" | "stored" | "renamed" | "released"; readonly name: string }
  | {
      readonly kind: "fed"
      readonly name: string
      // 吃掉的合計經驗與餵完的等級
      readonly worth: number
      readonly levelBefore: number
      readonly level: number
      readonly maxLevel: number
    }

export const petResultTalk = (outcome: PetOutcome): KeeperLines => {
  const { name } = outcome
  switch (outcome.kind) {
    case "carried":
      return success(`攜帶${name}`, `${name}會跟著你出門囉！`)
    case "stored":
      return success("放回獸欄", `${name}回欄裡休息囉。`)
    case "renamed":
      return success("改名完成", `「${name}」，\n牠很喜歡喔！`)
    case "released":
      return success("放生了", `${name}回到野外去了，\n要保重喔。`)
    case "fed": {
      const { worth, levelBefore, level, maxLevel } = outcome
      if (level === levelBefore)
        return success(`經驗 +${formatNumber(worth)}`, `${name}又長大了一點。`)
      return success(
        `升到 Lv ${level}`,
        level >= maxLevel
          ? `${name}已經長到最大了！\n真是了不起。`
          : `${name}升級了！\n看牠多有精神。`,
      )
    }
  }
}

// 吃飽：按果實時就由米菈說，伺服器擋下也說同一句
export const fullPetTalk = (name: string): KeeperLines => ({
  line: `${name}肚子圓滾滾的，\n晚點再餵吧。`,
})

type Refusals = Readonly<Record<string, (name: string) => KeeperLines>>

const petRefusals: Refusals = {
  PET_LOCKED: () => failure("寵物已鎖定", "這隻寵物不能放生或當作飼料。"),
  FULL: fullPetTalk,
  TOO_SOON: () => ({ line: "慢慢來，\n讓牠先嚼完這顆。" }),
  NOT_ENOUGH_MONEY: () => shortOfMoney("哎呀，\n這顆果實的錢好像不太夠。"),
  NAME_INVALID: () => failure("改名失敗", "這名字牠好像記不住呢。"),
}

const honourOnlyTalk: KeeperLines = { line: "那兩位得去勳章所換，\n我這兒不賣。" }
const hiredTalk = (name: string): KeeperLines => ({
  line: `一次只接一份契約，\n先把${name}的處理掉。`,
})
const tooPoorToHireTalk = shortOfMoney("錢不夠，\n這張契約簽不了。")

const mercenaryRefusals: Refusals = {
  NOT_ENOUGH_MONEY: () => tooPoorToHireTalk,
  MERCENARY_HIRED: hiredTalk,
  HONOUR_ONLY: () => honourOnlyTalk,
  NAME_INVALID: () => failure("改名失敗", "這名字名冊上寫不了，\n換一個。"),
}

const refusalTalk = (
  refusals: Refusals,
  reasons: readonly string[] | null,
  name: string,
  otherwise: KeeperLines,
) => {
  const known = reasons?.find((reason) => Object.hasOwn(refusals, reason))
  return known === undefined ? otherwise : refusals[known](name)
}

// reasons 是伺服器拒絕的原因代碼，沒有送達是 null；name 是那隻寵物
export const petFailureTalk = (reasons: readonly string[] | null, name: string) =>
  refusalTalk(petRefusals, reasons, name, failure("連線失敗", "咦，剛剛沒弄好……\n再試一次吧？"))

// name 是手上那份契約的傭兵
export const mercenaryFailureTalk = (reasons: readonly string[] | null, name = "那位") =>
  refusalTalk(
    mercenaryRefusals,
    reasons,
    name,
    failure("連線失敗", "嘖，文書出了點差錯，\n再來一次。"),
  )

export type MercenaryOutcome =
  | { readonly kind: "hired" | "rested" | "dismissed" | "renamed"; readonly name: string }
  | { readonly kind: "deployed"; readonly name: string; readonly place: string }

export const mercenaryResultTalk = (outcome: MercenaryOutcome): KeeperLines => {
  const { name } = outcome
  switch (outcome.kind) {
    case "hired":
      return success("簽約完成", `契約簽好了，\n${name}歸你使喚。`)
    case "deployed":
      return success("出發了", `${name}往${outcome.place}出發了。`)
    case "rested":
      return success("召回休息", `${name}回來歇口氣了。`)
    case "dismissed":
      return success("解約完成", `${name}的契約，\n我收回來了。`)
    case "renamed":
      return success("改名完成", `${name}？\n行，名冊上改好了。`)
  }
}

// 按了名冊的一列；有 price 才能簽
export const hireTalk = (
  { id, price }: MercenaryCatalogueEntry,
  contract: MercenaryContract | null,
  money: number,
): KeeperLines & { readonly price?: number } => {
  if (contract?.mercenaryId === id)
    return { line: `${contract.name}就是這一級的，\n已經在替你幹活了。` }
  if (price === null) return honourOnlyTalk
  if (contract !== null) return hiredTalk(contract.name)
  if (money < price) return tooPoorToHireTalk
  return { line: "這傢伙靠得住。\n簽了？", price }
}
