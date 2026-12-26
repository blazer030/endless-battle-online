import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test } from "vitest"
import { MoneyPill } from "./MoneyPill"

test("MoneyPill_ShowsTheAmountAndIsNotAControl", async () => {
  render(<MoneyPill amount={51303076} />)

  expect(screen.getByText("51,303,076")).toBeInTheDocument()
  expect(screen.queryByRole("button")).toBeNull()
  await userEvent.tab()
  expect(document.body).toHaveFocus()
})
