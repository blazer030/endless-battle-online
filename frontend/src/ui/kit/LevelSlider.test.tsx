import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { LevelSlider } from "./LevelSlider"

const renderSlider = (level: number, maximum = 10) => {
  const onChange = vi.fn()
  render(
    <LevelSlider
      label="重斬等級"
      level={level}
      maximum={maximum}
      marked={[5, 10]}
      onChange={onChange}
    />,
  )
  return onChange
}

// 規格 ui-kit「Marked levels」
test("LevelSlider_WithMarkedLevels_DrawsLargerDotsAtThem", () => {
  renderSlider(1)

  const dots = screen.getAllByTestId("level-dot")
  expect(dots).toHaveLength(10)
  expect(dots.flatMap((dot, index) => (dot.dataset.marked === "" ? [index + 1] : []))).toEqual([
    5, 10,
  ])
})

// 規格 ui-kit「Moving with the keyboard」
test.each([
  [4, "{ArrowRight}", [[5]]],
  [4, "{ArrowLeft}", [[3]]],
  [10, "{ArrowRight}", []],
  [1, "{ArrowLeft}", []],
] as const)("LevelSlider_OnLevel%iPressing%s_Reports%j", async (level, key, reported) => {
  const onChange = renderSlider(level)

  act(() => screen.getByRole("slider").focus())
  await userEvent.keyboard(key)

  expect(onChange.mock.calls).toEqual(reported)
})

test("LevelSlider_ExposesItsRangeAndLevel", () => {
  renderSlider(4)

  const slider = screen.getByRole("slider", { name: "重斬等級" })
  expect(slider).toHaveAttribute("aria-valuemin", "1")
  expect(slider).toHaveAttribute("aria-valuemax", "10")
  expect(slider).toHaveAttribute("aria-valuenow", "4")
})

test("LevelSlider_PressedAndDragged_ReportsTheNearestLevels", () => {
  const onChange = renderSlider(1)
  const slider = screen.getByRole("slider")
  slider.setPointerCapture = vi.fn()
  slider.getBoundingClientRect = () => new DOMRect(0, 0, 90, 44)

  fireEvent.pointerDown(slider, { clientX: 41, pointerId: 1 })
  fireEvent.pointerMove(slider, { clientX: 81, pointerId: 1 })
  fireEvent.pointerUp(slider, { clientX: 81, pointerId: 1 })
  fireEvent.pointerMove(slider, { clientX: 20, pointerId: 1 })

  expect(onChange.mock.calls).toEqual([[5], [9]])
})
