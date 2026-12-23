import { useLayoutEffect, useRef } from "react"

// 每畫一幀叫一次，now 是 performance.now()；重新 render 後也在畫面出現前叫一次，
// 換了狀態不會先閃一幀舊的位置。enabled 是 false 時不跑
export const useEachFrame = (draw: (now: number) => void, enabled = true) => {
  const latest = useRef(draw)
  useLayoutEffect(() => {
    latest.current = draw
    if (enabled) draw(performance.now())
  })
  useLayoutEffect(() => {
    if (!enabled) return
    let request = 0
    const next = () => {
      latest.current(performance.now())
      request = requestAnimationFrame(next)
    }
    request = requestAnimationFrame(next)
    return () => cancelAnimationFrame(request)
  }, [enabled])
}
