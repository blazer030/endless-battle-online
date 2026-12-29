import { fireEvent, render, screen } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { SelectionBar } from "./SelectionBar"

const bar = { label: "餵寵物", count: "已選 2 隻", gain: "經驗 +500", before: "Lv 10" }

test("SelectionBar_Pressed_Reports", () => {
  const onAction = vi.fn()
  render(<SelectionBar {...bar} after="Lv 11" raised action="餵" onAction={onAction} />)

  expect(screen.getByRole("status")).toHaveTextContent("已選 2 隻・經驗 +500Lv 10 → Lv 11")
  fireEvent.click(screen.getByRole("button", { name: "餵" }))
  expect(onAction).toHaveBeenCalledOnce()
})

test("SelectionBar_NothingSelected_DisablesTheAction", () => {
  render(<SelectionBar {...bar} after="Lv 10" action="餵" disabled onAction={() => {}} />)
  expect(screen.getByRole("button", { name: "餵" })).toBeDisabled()
})
