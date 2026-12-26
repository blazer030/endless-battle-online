import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { PlusIcon } from "./icons"
import { RoundButton } from "./RoundButton"

test("RoundButton_Pressed_CallsItsActionOnceUnlessDisabled", async () => {
  const onClick = vi.fn()
  const { rerender } = render(
    <RoundButton label="增加" onClick={onClick}>
      <PlusIcon />
    </RoundButton>,
  )
  const button = screen.getByRole("button", { name: "增加" })

  await userEvent.click(button)
  expect(onClick).toHaveBeenCalledTimes(1)

  rerender(
    <RoundButton label="增加" disabled onClick={onClick}>
      <PlusIcon />
    </RoundButton>,
  )
  await userEvent.click(button)

  expect(button).toBeDisabled()
  expect(onClick).toHaveBeenCalledTimes(1)
})
