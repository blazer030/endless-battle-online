import { useLayoutEffect, type RefObject } from "react"

// 進行中的 transition 不會跟著改短的時長重算：剩下的時間超過 limit 就加快，在 limit 內到位
export const useShortenedMotion = (element: RefObject<HTMLElement | null>, limit: number) => {
  useLayoutEffect(() => {
    // jsdom 沒有 getAnimations
    for (const animation of element.current?.getAnimations?.() ?? []) {
      const end = Number(animation.effect?.getComputedTiming().endTime ?? 0)
      const remaining = end - Number(animation.currentTime ?? 0)
      if (remaining > limit) animation.updatePlaybackRate(remaining / limit)
    }
  }, [element, limit])
}
