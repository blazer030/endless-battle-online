import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { StrictMode } from "react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { pressDeviceBack, startAtTheEndOfHistory, traversed } from "../../test/deviceBack"
import { useBackStep } from "./backStep"
import { useDeviceBack } from "./useDeviceBack"

const Layer = ({ onBack }: { onBack: () => void }) => {
  useBackStep(onBack)
  return null
}
const Page = ({ playing, layer }: { playing: boolean; layer?: () => void }) => {
  useDeviceBack(playing)
  return (
    <>
      <button type="button">畫面</button>
      {layer && <Layer onBack={layer} />}
    </>
  )
}
const page = (props: Parameters<typeof Page>[0]) => (
  <StrictMode>
    <Page {...props} />
  </StrictMode>
)
const touch = () => fireEvent.click(screen.getByRole("button", { name: "畫面" }))

beforeEach(startAtTheEndOfHistory)
afterEach(cleanup)

// 規格 device-back-key「The back key stays in the game」
test("DeviceBack_InTheGame_StaysOnTheSameEntryHoweverOftenItIsPressed", async () => {
  render(page({ playing: true }))
  touch()
  const { href } = window.location
  const { length, state } = window.history

  for (let count = 0; count < 5; count += 1) await pressDeviceBack()

  expect(window.location.href).toBe(href)
  // 還在最後那一筆，所以沒有可以前進的
  expect(window.history).toMatchObject({ length, state })
})

test("DeviceBack_InTheGame_TakesTheStepOnce", async () => {
  const step = vi.fn()
  render(page({ playing: true, layer: step }))
  touch()

  await pressDeviceBack()

  expect(step).toHaveBeenCalledTimes(1)
})

// 玩家碰畫面之前放的紀錄，iPhone 的 Safari 會直接跳過
test("DeviceBack_BeforeTheFirstTouch_AddsNoEntry", () => {
  const { length } = window.history

  render(page({ playing: true }))
  expect(window.history.length).toBe(length)

  touch()
  expect(window.history.length).toBe(length + 1)
})

// 規格「Before entering the game the back key may leave」
test("DeviceBack_BeforeTheGameWithNothingOpen_LeavesThePage", async () => {
  const { state } = window.history
  render(page({ playing: false }))
  touch()

  expect(window.history.state).toEqual(state)
  await pressDeviceBack()
  expect(window.history.state).not.toEqual(state)
})

test("DeviceBack_BeforeTheGameWithALayerOpen_TakesTheStepAndStays", async () => {
  const { state } = window.history
  const view = render(page({ playing: false }))
  touch()
  const step = vi.fn(() => view.rerender(page({ playing: false })))
  view.rerender(page({ playing: false, layer: step }))
  await traversed()
  expect(window.history.state).not.toEqual(state)

  await pressDeviceBack()

  expect(step).toHaveBeenCalledTimes(1)
  expect(window.history.state).toEqual(state)
})

test("DeviceBack_BackOnTheTitle_RemovesTheEntry", async () => {
  const { state } = window.history
  const view = render(page({ playing: true }))
  touch()
  expect(window.history.state).not.toEqual(state)

  view.rerender(page({ playing: false }))
  await traversed()

  expect(window.history.state).toEqual(state)
})

// 在墊子那一筆重新整理：打開時還沒進遊戲，只退回原本那一筆，不多退
test("DeviceBack_ReloadedOnTheEntry_RemovesOnlyThatEntry", async () => {
  const { state } = window.history
  const view = render(page({ playing: true }))
  touch()
  view.unmount()

  // jsdom 會把連著的兩次併成一次，瀏覽器不會，所以數次數
  const goBack = vi.spyOn(window.history, "back")
  render(page({ playing: false }))
  await traversed()

  expect(goBack).toHaveBeenCalledTimes(1)
  goBack.mockRestore()
  expect(window.history.state).toEqual(state)
})
