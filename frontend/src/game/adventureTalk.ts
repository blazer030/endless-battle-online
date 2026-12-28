// 冒險頁上主角自己說的話（規格 adventure-screen「Waiting and failures」「Offline summary popup」「Map and moving」）
import type { AdventureOfflineVo, LevelUpReport } from "./battleEvents"
import type { CharacterTalk } from "./characterTalk"
import { offlineSummary, type OfflineSummary } from "./offlineSummary"
import { slotFailureText } from "./skills"
import { mapFailureText } from "./world"

const ConnectionFailedText = "連線失敗"

const settingsReasonTexts: Record<string, string> = {
  INVALID_PERCENT: "門檻必須是 0～100 的整數",
  INVALID_POTION: "這個藥水不能用",
}

// fights 是已經寫好千分位的場數
export const awayLine = (fights: string) => `打了 ${fights} 場，\n收穫還不錯！`

export const levelUpLine = "感覺力氣變大了，\n再往前走走看吧！"

// 離開回來要說的：先是離開期間，那段有升級就接著說升級
export type AwayStep =
  | { readonly kind: "away"; readonly summary: OfflineSummary }
  | { readonly kind: "level-up"; readonly report: LevelUpReport }

// 離開太短或什麼都沒發生就不說
export const awaySteps = (settled: AdventureOfflineVo): AwayStep[] => {
  const summary = offlineSummary(settled)
  if (summary === null) return []
  return [
    { kind: "away", summary },
    ...(settled.levelUp === null ? [] : [{ kind: "level-up", report: settled.levelUp } as const]),
  ]
}

export const mapLoadFailureTalk = {
  result: { kind: "failure", text: "讀取失敗" },
  line: "奇怪，地圖攤不開……",
} as const satisfies CharacterTalk

export const potionsLoadFailureTalk = {
  result: { kind: "failure", text: "讀取失敗" },
  line: "奇怪，藥水找不到……",
} as const satisfies CharacterTalk

// reasons 是伺服器拒絕的原因，沒連到是 null
export const moveFailureTalk = (reasons: readonly string[] | null): CharacterTalk => ({
  result: { kind: "failure", text: mapFailureText(reasons) },
  line: "路好像不通……\n我等一下再出發。",
})

// 第一個認得的原因；各動作的代碼不重複，一起查
const changeFailureText = (reasons: readonly string[] | null) =>
  (reasons ?? [])
    .map((code) => {
      const known = [settingsReasonTexts[code], slotFailureText([code]), mapFailureText([code])]
      return known.find((text) => text !== undefined && text !== ConnectionFailedText)
    })
    .find((text) => text !== undefined) ?? ConnectionFailedText

// 設定、技能、星數與解放
export const changeFailureTalk = (reasons: readonly string[] | null): CharacterTalk => ({
  result: { kind: "failure", text: changeFailureText(reasons) },
  line: "剛才沒有換好……\n我再試一次。",
})
