import { act } from "@testing-library/react"
import { backSteps } from "../ui/stage/backStep"

// 手機返回鍵的測試工具

// jsdom 的瀏覽紀錄用真的時間移動，先留著真的計時器，測試換成假時鐘也等得到
const realSetTimeout = globalThis.setTimeout
const TraversalMilliseconds = 20

// 等返回與程式接著做的移動都做完
export const traversed = () =>
  act(() => new Promise<void>((resolve) => realSetTimeout(resolve, TraversalMilliseconds)))

// 整條路：瀏覽器真的退一筆
export const pressDeviceBack = async () => {
  window.history.back()
  await traversed()
}

// 只看畫面怎麼退，不經過瀏覽紀錄
export const pressBack = () => {
  let outcome: ReturnType<typeof backSteps.pressBack> = "none"
  act(() => {
    outcome = backSteps.pressBack()
  })
  return outcome
}

// 每條測試前先放兩筆：後面有一筆可以離開到那裡，前面的測試留下的紀錄也清掉
export const startAtTheEndOfHistory = () => {
  window.history.pushState({ test: "before" }, "")
  window.history.pushState({ test: "page" }, "")
}
