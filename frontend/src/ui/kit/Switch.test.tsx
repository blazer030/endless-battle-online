import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { Switch } from "./Switch"

test("Switch_PressingTheRow_ReportsTheOppositeState", async () => {
  const onChange = vi.fn()
  render(<Switch name="安全精鍊石" note="持有 2" on={false} onChange={onChange} />)
  expect(screen.getByRole("switch", { name: "安全精鍊石" })).not.toBeChecked()

  await userEvent.click(screen.getByText("持有 2"))

  expect(onChange.mock.calls).toEqual([[true]])
})

test("Switch_Disabled_ReportsNothing", async () => {
  const onChange = vi.fn()
  render(<Switch name="安全精鍊石" note="持有 0" on={false} disabled onChange={onChange} />)

  await userEvent.click(screen.getByRole("switch", { name: "安全精鍊石" }))

  expect(onChange).not.toHaveBeenCalled()
})
