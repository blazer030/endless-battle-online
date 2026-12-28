import type { JobProficiencyRequirement } from "./jobBook"
import { jobChangeFailureReason } from "./jobPages"
import type { RebirthPreviewVo } from "./rebirth"

// 祭司瑟蕾娜的台詞與結果的第一行（規格 temple-jobs、rebirth-screen）

export const PriestessName = "瑟蕾娜"

export type TempleTalk = {
  readonly line: string
  readonly result?: { readonly kind: "success" | "failure"; readonly text: string }
}

export const arrivalLine = "歡迎回來，旅人。\n今天要向星光祈求什麼呢？"

export const jobConfirmationLine = (jobName: string, hasInactive: boolean) =>
  `要走上${jobName}的道路嗎？\n${hasInactive ? "有些裝備會暫時用不了喔。" : "至今的努力都會留著喔。"}`

export const rebirthConfirmationLine = "要把這段旅程交給星光嗎？\n交出去，就不能復原了喔。"

export const loadFailureTalk: TempleTalk = {
  result: { kind: "failure", text: "讀取失敗" },
  line: "星光有些模糊……\n請再等我一下。",
}

const interrupted = (text: string) =>
  ({
    result: { kind: "failure", text },
    line: "祈禱被打斷了……\n稍後再來一次吧。",
  }) as const satisfies TempleTalk

// 確認前讀不到背包
export const connectionFailureTalk = interrupted("連線失敗")
export const rebirthFailureTalk = interrupted("沒有轉生")

// reasons 是伺服器拒絕的原因，沒連到是 null；isKnown 是認得原因，職業資料要重讀
export const jobChangeFailureTalk = (
  reasons: readonly string[] | null,
  requirements: readonly JobProficiencyRequirement[],
): TempleTalk & { readonly isKnown: boolean } => {
  const reason = jobChangeFailureReason(reasons, requirements)
  return { ...interrupted(reason ?? "沒有轉職"), isKnown: reason !== null }
}

export const jobChangedTalk = (jobName: string): TempleTalk => ({
  result: { kind: "success", text: `成為${jobName}` },
  line: `新的道路已經為你敞開。\n去吧，${jobName}。`,
})

export const rebornTalk: TempleTalk = {
  result: { kind: "success", text: "轉生完成" },
  line: "星光記住你的努力了。\n從這裡，重新出發吧。",
}

// 轉生面板下方那一列左邊的字；給 reason 時鈕停用
export const rebirthPanelBar = (preview: RebirthPreviewVo | null) => {
  if (preview === null) return { reason: "" }
  return preview.available
    ? { text: `Lv ${preview.level} → Lv 1` }
    : { reason: `Lv ${preview.requiredLevel} 開放` }
}
