import { useCallback, useEffect, useRef, useState } from "react"
import { ApiError } from "../api/client"
import type { ApiClient } from "../api/client"
import type { BattlePlayback, PlaybackItem } from "../game/battlePlayback"
import type { AdvanceVo, AdventureOfflineVo } from "../game/battleEvents"
import { PollIntervalMilliseconds } from "../motion/timings"

const RetryMessage = "連線不穩，稍後自動重試"

const isConflict = (reason: unknown) => reason instanceof ApiError && reason.status === 409

type Options = {
  api: Pick<ApiClient, "advance" | "enterAdventure">
  playback: BattlePlayback
  onItems: (items: PlaybackItem[]) => void
  // 每次推進回應都會呼叫，用來取播放佇列以外的資訊（例如禁區通行證）
  onResponse?: (response: AdvanceVo) => void
  now?: () => number
}

export const useAdventureLoop = ({
  api,
  playback,
  onItems,
  onResponse,
  now = Date.now,
}: Options): {
  error: string | null
  offline: AdventureOfflineVo | null
  onMoved: (waitSecondsLeft: number) => void
  settle: () => Promise<void>
} => {
  const [error, setError] = useState<string | null>(null)
  const [offline, setOffline] = useState<AdventureOfflineVo | null>(null)
  const latest = useRef({ api, playback, onItems, onResponse, now })
  // 放在 ref 而非 effect 內，StrictMode 重掛時不會在請求未回來前再送一次
  const inFlight = useRef<Promise<void> | null>(null)
  // 離開期間結算成功前不送 advance，兩種請求不會同時在路上而互相 409
  const offlineSettled = useRef(false)
  // 移動成功就加一；請求回來時世代已變表示是舊地區的戰鬥，不排進播放佇列
  const generation = useRef(0)
  // 移動後等待走完就送的那一次；再移動或卸載時取消
  const waitTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    latest.current = { api, playback, onItems, onResponse, now }
  })

  // 整頁唯一決定送哪個請求的地方：已有請求在路上就等它；
  // 離開期間還沒結算就送結算，否則送 advance。失敗時往外丟，讓呼叫的人決定怎麼處理
  const send = useCallback((): Promise<void> => {
    if (inFlight.current !== null) return inFlight.current
    const request = (async () => {
      const { api, playback, onResponse, now } = latest.current
      const sentGeneration = generation.current
      try {
        let response: AdvanceVo
        if (offlineSettled.current) {
          response = await api.advance()
        } else {
          // 移動過也算結算完成：摘要照常給，下一輪送 advance
          const settled = await api.enterAdventure()
          offlineSettled.current = true
          setOffline(settled)
          response = settled
        }
        setError(null)
        if (sentGeneration !== generation.current) return
        playback.enqueue(response, now())
        onResponse?.(response)
      } catch (reason) {
        // 409 表示另一個請求正在結算，等下一輪即可
        if (!isConflict(reason)) setError(RetryMessage)
        throw reason
      }
    })().finally(() => {
      inFlight.current = null
    })
    inFlight.current = request
    return request
  }, [])

  useEffect(() => {
    // 輪詢失敗只顯示連線不穩，下一輪再試
    const poll = () => {
      send().catch(() => {})
    }

    // 分頁在背景時 animation frame 暫停，回來後第一幀會一次交出所有到期項目
    let frame = 0
    const tick = () => {
      const { playback, onItems, now } = latest.current
      const items = playback.takeDue(now())
      if (items.length > 0) onItems(items)
      frame = requestAnimationFrame(tick)
    }

    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") return
      // 背景期間沒有輪詢，回到前景先結算離開期間
      offlineSettled.current = false
      poll()
    }

    poll()
    // 背景時不輪詢：伺服器會結算離開期間，回到前景時一次拿回摘要與最後一段事件
    const interval = setInterval(() => {
      if (document.visibilityState !== "hidden") poll()
    }, PollIntervalMilliseconds)
    frame = requestAnimationFrame(tick)
    document.addEventListener("visibilitychange", onVisibilityChange)
    return () => {
      clearInterval(interval)
      if (waitTimer.current !== null) clearTimeout(waitTimer.current)
      cancelAnimationFrame(frame)
      document.removeEventListener("visibilitychange", onVisibilityChange)
    }
  }, [send])

  // 存設定前先把到現在為止的戰鬥結算完；409 表示別的請求正在結算，照樣往下做
  const settle = useCallback(
    () =>
      send().catch((reason: unknown) => {
        if (!isConflict(reason)) throw reason
      }),
    [send],
  )

  // 移動後佇列已丟掉、手上沒有下一場：還要等時，等待走完就送一次，不等下一輪輪詢
  const onMoved = (waitSecondsLeft: number) => {
    generation.current += 1
    if (waitTimer.current !== null) clearTimeout(waitTimer.current)
    waitTimer.current = null
    if (waitSecondsLeft <= 0) return
    waitTimer.current = setTimeout(() => {
      waitTimer.current = null
      send().catch(() => {})
    }, waitSecondsLeft * 1000)
  }

  return { error, offline, onMoved, settle }
}
