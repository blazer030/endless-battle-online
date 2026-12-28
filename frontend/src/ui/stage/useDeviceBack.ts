import { useEffect, useRef } from "react"
import { backSteps } from "./backStep"

const Cushion = { deviceBackCushion: true }
const onCushion = () =>
  (window.history.state as Partial<typeof Cushion> | null)?.deviceBackCushion === true

// 裝置的返回鍵、瀏覽器的上一頁（規格 device-back-key）：在同一個網址上多放一筆紀錄當墊子，
// 返回時落在原本那一筆，做完該做的事再往前走回墊子。
// 走回去而不是再放一筆：返回之後沒有新的點擊就放的紀錄，Chrome 會整頁跳過。
// 玩家碰過畫面才放：碰之前放的，iPhone 的 Safari 會跳過。
export const useDeviceBack = (isPlaying: boolean) => {
  const playing = useRef(isPlaying)
  const settle = useRef(() => {})

  useEffect(() => {
    let touched = false
    // 自己叫瀏覽器移動、還沒到
    let moving = false
    const isNeeded = () => playing.current || !backSteps.isEmpty()
    let isMounted = true
    const update = () => {
      if (moving || !isMounted) return
      if (isNeeded() && !onCushion()) {
        if (touched) window.history.pushState(Cushion, "")
      } else if (!isNeeded() && onCushion()) {
        moving = true
        window.history.back()
      }
    }
    // 同一輪裡一層換一層（或 StrictMode 重掛）時先少後多，等都換完再看
    let isQueued = false
    const queueUpdate = () => {
      if (isQueued) return
      isQueued = true
      queueMicrotask(() => {
        isQueued = false
        update()
      })
    }
    const touch = () => {
      touched = true
      update()
    }
    const moved = () => {
      if (moving) {
        moving = false
        update()
        return
      }
      if (onCushion() || !isNeeded()) return
      backSteps.pressBack()
      moving = true
      window.history.forward()
    }

    settle.current = queueUpdate
    const unsubscribe = backSteps.subscribe(queueUpdate)
    window.addEventListener("click", touch, true)
    window.addEventListener("keydown", touch, true)
    window.addEventListener("popstate", moved)
    return () => {
      isMounted = false
      unsubscribe()
      window.removeEventListener("click", touch, true)
      window.removeEventListener("keydown", touch, true)
      window.removeEventListener("popstate", moved)
    }
  }, [])

  useEffect(() => {
    playing.current = isPlaying
    settle.current()
  }, [isPlaying])
}
