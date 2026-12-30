import { useCallback, useEffect, useRef, useState } from "react"
import { ApiError } from "../api/client"
import type { ApiClient } from "../api/client"
import type { BattlePlayback, PlaybackItem } from "../game/battlePlayback"
import { catchUp } from "../game/awayCatchUp"
import type { AdvanceVo, AdventureOfflineVo } from "../game/battleEvents"
import { HiddenTime } from "../game/hiddenTime"
import type { CharacterVo } from "../game/character"
import {
  ConflictRetryMilliseconds,
  FailureRetryMilliseconds,
  PollIntervalMilliseconds,
} from "../motion/timings"

const RetryMessage = "連線不穩，稍後自動重試"

const isConflict = (reason: unknown) => reason instanceof ApiError && reason.status === 409

type Options = {
  api: Pick<ApiClient, "advance" | "enterAdventure">
  playback: BattlePlayback
  onItems: (items: PlaybackItem[]) => void
  // 每次推進回應都會呼叫，用來取播放佇列以外的資訊（例如角色）
  onResponse?: (response: AdvanceVo) => void
  // 離開太久、還沒補完的結算：只有角色是新的，戰鬥與報告等補完的那份
  onBehind?: (character: CharacterVo) => void
  now?: () => number
}

export const useAdventureLoop = ({
  api,
  playback,
  onItems,
  onResponse,
  onBehind,
  now = Date.now,
}: Options): {
  error: string | null
  offline: AdventureOfflineVo | null
  onMoved: (waitSecondsLeft: number) => void
  settle: () => Promise<void>
} => {
  const [error, setError] = useState<string | null>(null)
  const [offline, setOffline] = useState<AdventureOfflineVo | null>(null)
  const latest = useRef({ api, playback, onItems, onResponse, onBehind, now })
  // 放在 ref 而非 effect 內，StrictMode 重掛時不會在請求未回來前再送一次
  const inFlight = useRef<Promise<void> | null>(null)
  // 離開期間結算成功前不送 advance，兩種請求不會同時在路上而互相 409
  const offlineSettled = useRef(false)
  // 移動成功就加一；請求回來時世代已變表示是舊地區的戰鬥，不排進播放佇列
  const generation = useRef(0)
  // 已為哪一段時間線的結尾送過請求；同一段等待只送一次，沒拿到新事件就交回輪詢
  const fetchedForTimelineEnd = useRef(0)
  // 輪詢只在停下來時補上：每送出一個新請求就從頭計時；掛載期間由 effect 提供
  const restartPolling = useRef(() => {})
  // 卸載後回來的進場回應不接著送 advance
  const mounted = useRef(false)

  useEffect(() => {
    latest.current = { api, playback, onItems, onResponse, onBehind, now }
  })

  // 整頁唯一決定送哪個請求的地方：已有請求在路上就等它；
  // 離開期間還沒結算就送結算，否則送 advance。失敗時往外丟，讓呼叫的人決定怎麼處理
  const send = useCallback((): Promise<void> => {
    if (inFlight.current !== null) return inFlight.current
    restartPolling.current()
    const request = (async () => {
      const { api, playback, onResponse, onBehind, now } = latest.current
      const sentGeneration = generation.current
      // 世代已變（移動過）的回應不排進播放佇列；回傳有沒有排進去
      const received = (response: AdvanceVo) => {
        if (sentGeneration !== generation.current) return false
        playback.enqueue(response, now())
        onResponse?.(response)
        return true
      }
      // 卸載或分頁到背景後才回來：沒人在看
      const isWatched = () => mounted.current && document.visibilityState !== "hidden"
      try {
        if (offlineSettled.current) {
          const response = await api.advance()
          setError(null)
          received(response)
          return
        }
        // 移動過也算結算完成：摘要照常給，下一輪送 advance
        const settled = await catchUp({
          request: () => api.enterAdventure(),
          onBehind: ({ character }) => {
            setError(null)
            restartPolling.current()
            if (sentGeneration === generation.current) onBehind?.(character)
          },
          isWanted: isWatched,
        })
        // 還沒補完就沒人在看了：回來時再接著補
        if (settled === null) return
        offlineSettled.current = true
        setOffline(settled)
        setError(null)
        if (!received(settled)) return
        // 進場回應沒有事件、也不用等：接著要第一場，不等輪詢（同一個請求，兩種請求不會同時在路上）
        if (settled.events.length > 0 || settled.waitSecondsLeft > 0) return
        // 沒人在看，不照看著的節奏開打
        if (!isWatched()) return
        restartPolling.current()
        const response = await api.advance()
        setError(null)
        received(response)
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
    // 409（別的請求正在寫同一個角色）1 秒後重送；其他失敗顯示連線不穩、2 秒後重試一次，
    // 那次也失敗就交回輪詢，成功過才再給一次重試
    mounted.current = true
    // 卸載後才回來的失敗不再排重試
    let disposed = false
    let retryTimer: ReturnType<typeof setTimeout> | null = null
    let failureRetried = false
    const retryLater = (milliseconds: number) => {
      if (disposed) return
      if (retryTimer !== null) clearTimeout(retryTimer)
      retryTimer = setTimeout(() => {
        retryTimer = null
        if (document.visibilityState !== "hidden") poll()
      }, milliseconds)
    }
    // 隱藏很久才回來：遊戲會回到歡迎回來，這裡不再送
    let isOver = false
    const poll = () => {
      if (isOver) return
      if (retryTimer !== null) clearTimeout(retryTimer)
      retryTimer = null
      send().then(
        () => {
          failureRetried = false
        },
        (reason: unknown) => {
          if (isConflict(reason)) {
            retryLater(ConflictRetryMilliseconds)
          } else if (!failureRetried) {
            failureRetried = true
            retryLater(FailureRetryMilliseconds)
          }
        },
      )
    }

    // 分頁在背景時 animation frame 暫停，回來後第一幀會一次交出所有到期項目
    let frame = 0
    const tick = () => {
      const { playback, onItems, now } = latest.current
      const current = now()
      const items = playback.takeDue(current)
      if (items.length > 0) onItems(items)
      // 收到的都播完、最後的等待也走完：馬上要下一批，不等輪詢
      const end = playback.timelineEndsAt
      if (
        end > 0 &&
        current >= end &&
        fetchedForTimelineEnd.current !== end &&
        document.visibilityState !== "hidden"
      ) {
        fetchedForTimelineEnd.current = end
        poll()
      }
      frame = requestAnimationFrame(tick)
    }

    const hidden = new HiddenTime()
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") {
        hidden.hide(latest.current.now())
        return
      }
      if (hidden.show(latest.current.now())) {
        isOver = true
        return
      }
      // 背景期間沒有輪詢，回到前景先結算離開期間
      offlineSettled.current = false
      poll()
    }

    // 背景時不輪詢：伺服器會照沒在看的節奏結算離開期間，回到前景時只拿回摘要，不重播。
    // 先排好下一輪再送：請求還在路上時 send 不會重新計時，輪詢也不會就此停掉
    // 收到的還沒播完、等待還沒走完（時間線結尾在未來）時這一輪不送，結尾到了由 tick 要下一場
    let pollTimer: ReturnType<typeof setTimeout> | null = null
    const schedulePoll = () => {
      if (pollTimer !== null) clearTimeout(pollTimer)
      pollTimer = setTimeout(() => {
        schedulePoll()
        const { playback, now } = latest.current
        if (playback.timelineEndsAt > now()) return
        if (document.visibilityState !== "hidden") poll()
      }, PollIntervalMilliseconds)
    }
    restartPolling.current = schedulePoll

    poll()
    frame = requestAnimationFrame(tick)
    document.addEventListener("visibilitychange", onVisibilityChange)
    return () => {
      disposed = true
      mounted.current = false
      restartPolling.current = () => {}
      if (pollTimer !== null) clearTimeout(pollTimer)
      if (retryTimer !== null) clearTimeout(retryTimer)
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

  // 移動後佇列已丟掉：還要等時，時間線接在等待結尾，走完就照同一條規則要下一批
  const onMoved = (waitSecondsLeft: number) => {
    generation.current += 1
    const { playback, now } = latest.current
    playback.waitUntil(waitSecondsLeft > 0 ? now() + waitSecondsLeft * 1000 : 0)
  }

  return { error, offline, onMoved, settle }
}
