// 離開太久時伺服器一次只結算一段：請求到補到現在為止（規格 adventure-screen「Loading and connection states」、title-and-character-creation「Load the character before entering」）
import type { AdventureOfflineVo } from "./battleEvents"

export const settlingAwayText = "結算離開期間的冒險"

type CatchUp = {
  request: () => Promise<AdventureOfflineVo>
  // 還沒補完的回應
  onBehind: (settled: AdventureOfflineVo) => void
  // 沒人在等（離開畫面、分頁到背景）就不再請求
  isWanted?: () => boolean
}

// 回傳補完的那份；中途沒人在等是 null
export const catchUp = async ({
  request,
  onBehind,
  isWanted = () => true,
}: CatchUp): Promise<AdventureOfflineVo | null> => {
  do {
    const settled = await request()
    if (settled.offline.caughtUp) return settled
    onBehind(settled)
  } while (isWanted())
  return null
}
