import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { PanelButton } from "./PanelButton"

test("PanelButton_Pressed_CallsItsActionOnceUnlessDisabled", async () => {
  const onClick = vi.fn()
  const { rerender } = render(
    <PanelButton kind="plain" onClick={onClick}>
      拆下
    </PanelButton>,
  )
  const button = screen.getByRole("button", { name: "拆下" })

  await userEvent.click(button)
  expect(onClick).toHaveBeenCalledTimes(1)

  rerender(
    <PanelButton kind="primary" disabled onClick={onClick}>
      拆下
    </PanelButton>,
  )
  await userEvent.click(button)

  expect(button).toBeDisabled()
  expect(onClick).toHaveBeenCalledTimes(1)
})

test("PanelButton_LargeAndDisabled_CallsNothing", async () => {
  const onClick = vi.fn()
  render(
    <PanelButton kind="primary" size="large" disabled onClick={onClick}>
      確認
    </PanelButton>,
  )
  const button = screen.getByRole("button", { name: "確認" })

  await userEvent.click(button)

  expect(button).toBeDisabled()
  expect(onClick).not.toHaveBeenCalled()
})
