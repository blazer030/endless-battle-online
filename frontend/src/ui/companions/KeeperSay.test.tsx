import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"
import { KeeperSay } from "./KeeperSay"

// 規格 action-feedback「Loading and failures are announced」：失敗的那句是 alert，其他是 status
test("KeeperSay_FailedLineIsAnAlert", () => {
  const { rerender } = render(<KeeperSay line={{ keeper: "mira", text: "沒弄好", failed: true }} />)
  expect(screen.getByRole("alert")).toHaveTextContent("沒弄好")
  expect(screen.queryByRole("status")).not.toBeInTheDocument()

  rerender(<KeeperSay line={{ keeper: "mira", text: "牠很喜歡喔", failed: false }} />)
  expect(screen.getByRole("status")).toHaveTextContent("牠很喜歡喔")
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
})
