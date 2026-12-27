import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { expect, test, vi } from "vitest"
import { Slider } from "./Slider"

const renderSlider = (
  props: Pick<Parameters<typeof Slider>[0], "minimum" | "maximum" | "step" | "value"> & {
    disabled?: boolean
  },
) => {
  const onChange = vi.fn()
  render(<Slider label="數量" fill="quantity" onChange={onChange} {...props} />)
  return onChange
}

const press = async (action: "+" | "−" | "右方向鍵") => {
  if (action === "右方向鍵") {
    act(() => screen.getByRole("slider").focus())
    await userEvent.keyboard("{ArrowRight}")
    return
  }
  await userEvent.click(
    screen.getByRole("button", { name: action === "+" ? "數量增加" : "數量減少" }),
  )
}

test.each([
  [4, "+", [[5]]],
  [4, "−", [[3]]],
  [4, "右方向鍵", [[5]]],
  [9, "+", []],
  [1, "−", []],
] as const)("Slider_OneToNine_At%iPressing%s_Reports%j", async (value, action, reported) => {
  const onChange = renderSlider({ minimum: 1, maximum: 9, step: 1, value })

  await press(action)

  expect(onChange.mock.calls).toEqual(reported)
})

test("Slider_InStepsOfFive_ReportsWholeSteps", async () => {
  const onChange = renderSlider({ minimum: 0, maximum: 100, step: 5, value: 20 })

  await press("+")

  expect(onChange.mock.calls).toEqual([[25]])
})

test("Slider_ExposesItsRangeAndCurrentValue", () => {
  renderSlider({ minimum: 1, maximum: 9, step: 1, value: 4 })

  const slider = screen.getByRole("slider", { name: "數量" })
  expect(slider).toHaveAttribute("aria-valuemin", "1")
  expect(slider).toHaveAttribute("aria-valuemax", "9")
  expect(slider).toHaveAttribute("aria-valuenow", "4")
})

test("Slider_Disabled_DoesNotChange", async () => {
  const onChange = renderSlider({ minimum: 1, maximum: 9, step: 1, value: 4, disabled: true })

  await press("+")
  await press("−")
  await press("右方向鍵")

  expect(screen.getByRole("slider")).toHaveAttribute("aria-disabled", "true")
  expect(onChange).not.toHaveBeenCalled()
})

test("Slider_BetweenSteps_MovesToTheNextWholeStep", async () => {
  const onChange = renderSlider({ minimum: 0, maximum: 100, step: 5, value: 33 })

  await press("+")
  await press("−")

  expect(onChange.mock.calls).toEqual([[35], [30]])
})

test("Slider_Dragging_ReportsTheStepUnderTheFingerUntilReleased", () => {
  const onChange = renderSlider({ minimum: 0, maximum: 100, step: 5, value: 0 })
  const slider = screen.getByRole("slider")
  slider.setPointerCapture = vi.fn()
  // 握把中心在左右各內縮 11 之間走：11 是 0，211 是 100
  slider.getBoundingClientRect = () => new DOMRect(0, 0, 222, 44)

  fireEvent.pointerDown(slider, { clientX: 60 })
  fireEvent.pointerMove(slider, { clientX: 111 })
  fireEvent.pointerMove(slider, { clientX: 400 })
  fireEvent.pointerUp(slider, { clientX: 400 })
  fireEvent.pointerMove(slider, { clientX: 111 })

  expect(onChange.mock.calls).toEqual([[25], [50], [100]])
})

// 握把中心在左右各內縮 11 之間走，軌道長 220
const onTrack = (fraction: number) => ({ clientX: 11 + 220 * fraction })
const track = () => {
  const slider = screen.getByRole("slider")
  slider.setPointerCapture = vi.fn()
  slider.getBoundingClientRect = () => new DOMRect(0, 0, 242, 44)
  return slider
}

// 規格 A step that does not divide the range
test.each([
  [8 / 11, []],
  [5 / 11, [[4]]],
  [1, []],
] as const)(
  "Slider_WhenTheStepDoesNotDivideTheRange_PressingAt%f_Reports%j",
  (fraction, reported) => {
    const onChange = renderSlider({ minimum: 0, maximum: 11, step: 4, value: 8 })

    fireEvent.pointerDown(track(), onTrack(fraction))

    expect(onChange.mock.calls).toEqual(reported)
  },
)

test("Slider_WhenTheStepDoesNotDivideTheRange_DraggingFollowsTheHandle", () => {
  const Quantity = () => {
    const [value, setValue] = useState(0)
    return (
      <Slider
        label="數量"
        fill="quantity"
        minimum={0}
        maximum={11}
        step={4}
        value={value}
        onChange={setValue}
      />
    )
  }
  render(<Quantity />)
  const slider = track()

  fireEvent.pointerDown(slider, onTrack(0))
  // 停在一個值的握把位置，就是那個值；最右端不在格線上，留在最後一格
  const shown = [4, 8, 11, 8, 4, 0].map((value) => {
    fireEvent.pointerMove(slider, onTrack(value / 11))
    return Number(slider.getAttribute("aria-valuenow"))
  })

  expect(shown).toEqual([4, 8, 8, 8, 4, 0])
})

test("Slider_Stacked_ShowsTheValueBetweenTheButtons", async () => {
  const onChange = vi.fn()
  render(
    <Slider
      stacked
      label="數量"
      fill="quantity"
      minimum={1}
      maximum={2}
      step={1}
      value={1}
      onChange={onChange}
    />,
  )

  expect(screen.getByText("1")).toBeInTheDocument()
  expect(screen.getByRole("slider", { name: "數量" })).toHaveAttribute("aria-valuemax", "2")
  await userEvent.click(screen.getByRole("button", { name: "數量增加" }))
  expect(onChange.mock.calls).toEqual([[2]])
})

// 規格 ui-kit「Slider off position」
test("Slider_OffAtTheMinimum_IsMarkedOffAndStillReportsTheNextStep", async () => {
  const onChange = vi.fn()
  const slider = (value: number, offLabel?: string) => (
    <Slider
      label="數量"
      fill="hp"
      minimum={0}
      maximum={100}
      step={5}
      value={value}
      offLabel={offLabel}
      onChange={onChange}
    />
  )
  const { rerender } = render(slider(0, "略過"))
  expect(screen.getByRole("slider")).toHaveAttribute("data-off")
  expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "略過")

  await press("+")

  expect(onChange.mock.calls).toEqual([[5]])
  rerender(slider(5, "略過"))
  expect(screen.getByRole("slider")).not.toHaveAttribute("data-off")
  rerender(slider(0))
  expect(screen.getByRole("slider")).not.toHaveAttribute("data-off")
})
