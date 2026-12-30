import { expect, test } from "vitest"
import { LongHiddenSeconds } from "../motion/timings"
import { HiddenTime } from "./hiddenTime"

const long = LongHiddenSeconds * 1000

test("tells a long time hidden from a short one", () => {
  const time = new HiddenTime()

  time.hide(1_000)
  expect(time.show(1_000 + long - 1)).toBe(false)

  time.hide(5_000)
  expect(time.show(5_000 + long)).toBe(true)
})

test("counts from the first time it was hidden and starts over once shown", () => {
  const time = new HiddenTime()

  time.hide(0)
  time.hide(long - 1)
  expect(time.show(long)).toBe(true)

  // 沒有隱藏過就顯示
  expect(time.show(long * 3)).toBe(false)
})
