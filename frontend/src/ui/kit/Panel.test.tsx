import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { Panel } from "./Panel"

test("Panel_WithAnActionThatCanRun_ShowsItsTextAndAnEnabledButton", async () => {
  const onAction = vi.fn()
  render(<Panel action={{ label: "合成", text: "可以做 3 次", onAction }}>內容</Panel>)

  expect(screen.getByText("可以做 3 次")).not.toHaveAttribute("data-error")
  await userEvent.click(screen.getByRole("button", { name: "合成" }))

  expect(onAction).toHaveBeenCalledTimes(1)
})

test("Panel_WithAReason_ShowsItAsAnErrorAndDisablesTheButton", async () => {
  const onAction = vi.fn()
  render(
    <Panel action={{ label: "合成", text: "可以做 0 次", reason: "材料不足", onAction }}>
      內容
    </Panel>,
  )
  const button = screen.getByRole("button", { name: "合成" })

  await userEvent.click(button)

  expect(screen.getByText("材料不足")).toHaveAttribute("data-error")
  expect(screen.queryByText("可以做 0 次")).toBeNull()
  expect(button).toBeDisabled()
  expect(onAction).not.toHaveBeenCalled()
})

// 規格 ui-kit「Plain reason」
test("Panel_WithAPlainReason_ShowsItInThePlainColourAndDisablesTheButton", () => {
  render(
    <Panel action={{ label: "轉職", reason: "目前的職業", reasonTone: "plain", onAction: vi.fn() }}>
      內容
    </Panel>,
  )

  expect(screen.getByText("目前的職業")).not.toHaveAttribute("data-error")
  expect(screen.getByRole("button", { name: "轉職" })).toBeDisabled()
})

test("Panel_WithoutAnAction_DrawsNoActionBar", () => {
  render(<Panel title="熔爐">內容</Panel>)

  expect(screen.getByRole("heading", { name: "熔爐" })).toBeInTheDocument()
  expect(screen.queryByRole("button")).toBeNull()
})

// 規格 ui-kit「Panel title aside」
test("Panel_WithATitleAside_ShowsItInTheTitleRow", () => {
  const { rerender } = render(
    <Panel title="客房" aside="一次 8 小時">
      內容
    </Panel>,
  )
  const heading = screen.getByRole("heading", { name: "客房" })
  expect(heading.parentElement).toHaveTextContent(/^客房一次 8 小時$/)

  rerender(<Panel title="客房">內容</Panel>)

  expect(screen.queryByText("一次 8 小時")).toBeNull()
})
