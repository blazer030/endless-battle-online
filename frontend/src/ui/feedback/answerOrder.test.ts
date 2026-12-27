import { expect, test, vi } from "vitest"
import { createAnswerOrder } from "./answerOrder"

test("較晚送出的先回來，較早的就不用了", () => {
  const send = createAnswerOrder()
  const older = send()
  const newer = send()
  const applyOlder = vi.fn()
  const applyNewer = vi.fn()

  newer(applyNewer)
  older(applyOlder)

  expect(applyNewer).toHaveBeenCalledTimes(1)
  expect(applyOlder).not.toHaveBeenCalled()
})

test("照順序回來的都用", () => {
  const send = createAnswerOrder()
  const older = send()
  const newer = send()
  const apply = vi.fn()

  older(apply)
  newer(apply)

  expect(apply).toHaveBeenCalledTimes(2)
})
