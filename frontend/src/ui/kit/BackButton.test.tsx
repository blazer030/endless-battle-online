import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { BackButton } from "./BackButton"

test("BackButton_IsNamedAfterItsDestinationAndCallsItsAction", async () => {
  const onClick = vi.fn()
  render(<BackButton label="市集" onClick={onClick} />)

  await userEvent.click(screen.getByRole("button", { name: "市集" }))

  expect(onClick).toHaveBeenCalledTimes(1)
})
