import { expect, test, vi } from "vitest"
import { createBackSteps } from "./backSteps"

test("PressBack_NothingRegistered_ReportsNone", () => {
  expect(createBackSteps().pressBack()).toBe("none")
})

test("PressBack_TakesOnlyTheLatestStep", () => {
  const steps = createBackSteps()
  const [screen, popup] = [vi.fn(), vi.fn()]
  steps.register(() => screen)
  steps.register(() => popup)

  expect(steps.pressBack()).toBe("done")

  expect(popup).toHaveBeenCalledTimes(1)
  expect(screen).not.toHaveBeenCalled()
})

test("PressBack_LatestIsBlocked_DoesNotReachTheOneBelow", () => {
  const steps = createBackSteps()
  const screen = vi.fn()
  steps.register(() => screen)
  steps.register(() => "blocked")

  expect(steps.pressBack()).toBe("blocked")

  expect(screen).not.toHaveBeenCalled()
})

test("PressBack_AfterTheLatestIsRemoved_TakesTheOneBelow", () => {
  const steps = createBackSteps()
  const screen = vi.fn()
  steps.register(() => screen)
  const remove = steps.register(() => "blocked")

  remove()

  expect(steps.pressBack()).toBe("done")
  expect(screen).toHaveBeenCalledTimes(1)
})

// 停用又啟用的返回鍵不會跑到彈窗上面
test("PressBack_AStepThatChanges_KeepsItsPlace", () => {
  const steps = createBackSteps()
  const [screen, popup] = [vi.fn(), vi.fn()]
  let step: (() => void) | "blocked" = "blocked"
  steps.register(() => step)
  steps.register(() => popup)

  step = screen
  steps.pressBack()

  expect(popup).toHaveBeenCalledTimes(1)
  expect(screen).not.toHaveBeenCalled()
})

test("Subscribe_HearsWhenTheFirstStepComesAndTheLastGoes", () => {
  const steps = createBackSteps()
  const seen: boolean[] = []
  const unsubscribe = steps.subscribe(() => seen.push(steps.isEmpty()))

  const remove = steps.register(() => "blocked")
  remove()
  unsubscribe()
  steps.register(() => "blocked")

  expect(seen).toEqual([false, true])
})

// 展開與收回的動畫中：這時才出現的層也不能退
test("PressBack_WhileHeld_IsBlockedWhateverIsOnTop", () => {
  const steps = createBackSteps()
  const popup = vi.fn()
  const release = steps.hold()
  steps.register(() => popup)

  expect(steps.pressBack()).toBe("blocked")
  release()

  expect(popup).not.toHaveBeenCalled()
  expect(steps.pressBack()).toBe("done")
})

// 層跟頁面同一輪出現時，層可能先登記；頁面的返回鍵永遠在層底下
test("PressBack_AScreenRegisteredAfterALayer_StaysBelowIt", () => {
  const steps = createBackSteps()
  const [popup, screen] = [vi.fn(), vi.fn()]
  const close = steps.register(() => popup)
  steps.register(() => screen, "screen")

  steps.pressBack()
  expect(popup).toHaveBeenCalledTimes(1)
  expect(screen).not.toHaveBeenCalled()

  close()
  steps.pressBack()
  expect(screen).toHaveBeenCalledTimes(1)
})
