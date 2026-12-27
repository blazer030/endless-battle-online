import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { Button } from "./Button"

test("Button_Pressed_CallsItsActionOnce", async () => {
  const onClick = vi.fn()
  render(
    <Button kind="primary" onClick={onClick}>
      確認
    </Button>,
  )

  await userEvent.click(screen.getByRole("button", { name: "確認" }))

  expect(onClick).toHaveBeenCalledTimes(1)
})

test("Button_Disabled_DoesNotCallItsAction", async () => {
  const onClick = vi.fn()
  render(
    <Button kind="danger" disabled onClick={onClick}>
      賣出
    </Button>,
  )
  const button = screen.getByRole("button", { name: "賣出" })

  await userEvent.click(button)

  expect(onClick).not.toHaveBeenCalled()
  expect(button).toBeDisabled()
})

test("Button_WithAnAmount_ShowsItWithThousandsSeparators", () => {
  render(
    <Button kind="primary" amount={12500} onClick={vi.fn()}>
      住宿
    </Button>,
  )

  expect(screen.getByRole("button")).toHaveTextContent("住宿12,500")
})

// 按住 Enter 時瀏覽器每次重複都會送 click：擋下重複的那幾次，按住只算一次
test("Button_HeldEnter_CountsOnce", () => {
  render(
    <Button kind="danger" onClick={() => undefined}>
      卸下
    </Button>,
  )
  const button = screen.getByRole("button", { name: "卸下" })

  expect(fireEvent.keyDown(button, { key: "Enter" })).toBe(true)
  expect(fireEvent.keyDown(button, { key: "Enter", repeat: true })).toBe(false)
  expect(fireEvent.keyDown(button, { key: "Tab", repeat: true })).toBe(true)
})
