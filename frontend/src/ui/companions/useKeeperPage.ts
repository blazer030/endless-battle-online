import { useEffect, useRef, useState } from "react"
import { ApiError } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import type { KeeperEvent } from "../../game/companions"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import type { CompanionsApi } from "./CompanionsScreen"

type Options<T> = {
  api: Pick<CompanionsApi, "getMyCharacter">
  // 進頁與重試時讀的資料；呼叫端用 useCallback 固定
  load: () => Promise<T>
  onCharacterChange: (character: CharacterVo) => void
  // 讀不到時說的事件；呼叫端傳模組常數
  loadFailed: KeeperEvent
  // 伺服器擋下時的原因代碼（與目前的頁面資料）→ 管理人的事件；連線錯誤與沒有原因代碼時用 failed
  rejected: (reason: string, view: T | null) => KeeperEvent
  failed: KeeperEvent
}

// 獸欄與傭兵所共用：讀資料、重試、送出走共用等待（同一時間只送一個）、等待層收掉後結果交給管理人說；錢不夠時重讀角色
export const useKeeperPage = <T>({
  api,
  load,
  onCharacterChange,
  loadFailed,
  rejected,
  failed,
}: Options<T>) => {
  const [view, setView] = useState<T | null>(null)
  const [loadFailedNow, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [event, setEvent] = useState<KeeperEvent | null>(null)
  const feedback = useActionFeedback()
  const busy = feedback.phase !== "idle"
  // 等待時按鈕維持原樣，點擊由等待層擋住；不送請求的按鈕用它擋鍵盤
  const unlessBusy = (action: () => void) => () => {
    if (!busy) action()
  }
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  useEffect(() => {
    let isCurrent = true
    load().then(
      (loaded) => {
        if (!isCurrent) return
        setView(loaded)
        setLoadFailed(false)
        setEvent(null)
      },
      () => {
        if (!isCurrent) return
        setLoadFailed(true)
        setEvent(loadFailed)
      },
    )
    return () => {
      isCurrent = false
    }
  }, [load, loadFailed, attempt])

  const fail = (error: unknown, speak: boolean) => {
    if (error instanceof ApiError && error.reasons.length > 0) {
      if (speak) setEvent(rejected(error.reasons[0]!, view))
      if (error.reasons.includes("NOT_ENOUGH_MONEY"))
        void reloadCharacter(api, (character) => {
          if (alive.current) onCharacterChange(character)
        })
    } else if (speak) setEvent(failed)
  }

  // 送一個請求：成功時交給 onSuccess 套用結果並回傳要說的事件（null 不說話）；回傳是否成功
  // speak 在回應回來時判斷還要不要說（例如玩家已經換開了別張羊皮紙，就不說在那張裡）
  const perform = async <R>(
    action: () => Promise<R>,
    onSuccess: (result: R) => KeeperEvent | null,
    speak: () => boolean = () => true,
  ) => {
    setEvent(null)
    const outcome = await feedback.run(action)
    if (!alive.current) return outcome.ok
    if (!outcome.ok) {
      fail(outcome.error, speak())
      return false
    }
    const said = onSuccess(outcome.value)
    setEvent(speak() ? said : null)
    return true
  }

  // 回應就是新的頁面資料時：換上並說 success
  const run = (action: () => Promise<T>, success: KeeperEvent, speak?: () => boolean) =>
    perform(
      action,
      (result) => {
        setView(result)
        return success
      },
      speak,
    )

  const retry = () => {
    setEvent(null)
    setLoadFailed(false)
    setAttempt((count) => count + 1)
  }

  return {
    view,
    setView,
    loadFailed: loadFailedNow,
    event,
    setEvent,
    feedback,
    unlessBusy,
    alive,
    perform,
    run,
    retry,
  }
}
