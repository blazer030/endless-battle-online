import { fireEvent, render, screen } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import { SegmentedControl } from "./SegmentedControl"

it("marks the chosen one and reports a press", () => {
  const onSelect = vi.fn()
  render(
    <SegmentedControl
      label="類型"
      choices={["全部", "攻擊", "輔助"]}
      selected="攻擊"
      onSelect={onSelect}
    />,
  )

  expect(screen.getByRole("button", { pressed: true }).textContent).toBe("攻擊")
  fireEvent.click(screen.getByRole("button", { name: "輔助" }))
  expect(onSelect).toHaveBeenCalledExactlyOnceWith("輔助")
})
