import { afterEach, beforeEach, expect, test } from "vitest"
import { preventImageGestures } from "./imageGestures"

let stop = () => {}
beforeEach(() => {
  document.body.innerHTML = '<button><img alt="" /></button><input />'
  stop = preventImageGestures(document)
})
afterEach(() => stop())

// 回傳瀏覽器的預設動作有沒有被擋下
const prevented = (selector: string, type: string, pointerType?: string) => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  if (pointerType !== undefined) Object.assign(event, { pointerType })
  document.querySelector(selector)!.dispatchEvent(event)
  return event.defaultPrevented
}

test("ImageGestures_ImagesCannotBeDragged", () => {
  expect(prevented("img", "dragstart")).toBe(true)
  expect(prevented("input", "dragstart")).toBe(false)
})

// 手指長按圖片不跳系統選單；滑鼠右鍵與輸入欄位的選單照常
test("ImageGestures_LongPressOnAnImageHasNoMenu", () => {
  expect(prevented("img", "contextmenu", "touch")).toBe(true)
  expect(prevented("img", "contextmenu", "mouse")).toBe(false)
  expect(prevented("input", "contextmenu", "touch")).toBe(false)
})
