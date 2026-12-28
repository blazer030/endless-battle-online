import { render } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { pressBack } from "../../test/deviceBack"
import { BackLayer } from "./BackLayer"
import { PutAway } from "./PutAway"

// 收起來的頁裡面有開著的面板：外層收起時裡面全部不算
test("PutAway_AnOpenAreaInsideAPutAwayOne_DoesNotCount", () => {
  const onBack = vi.fn()
  const page = (isAway: boolean) => (
    <PutAway when={isAway}>
      <PutAway when={false}>
        <BackLayer onBack={onBack} />
      </PutAway>
    </PutAway>
  )
  const { rerender } = render(page(true))
  expect(pressBack()).toBe("none")

  rerender(page(false))
  expect(pressBack()).toBe("done")
})
