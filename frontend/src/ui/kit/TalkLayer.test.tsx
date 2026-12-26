import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { expect, test, vi } from "vitest"
import { TalkLayer } from "./TalkLayer"

// jsdom 不處理 inert 的點擊，只看按鈕在不在 inert 裡；按不按得到在真的瀏覽器確認
const isBlocked = (name: string) => screen.getByRole("button", { name }).closest("[inert]") !== null

test("TalkLayer_WhileOpen_BlocksTheControlsBehindIt", () => {
  const layer = (open: boolean) => (
    <TalkLayer open={open} name="葛雷" line="鐵砧空著呢。" onAdvance={vi.fn()}>
      <button type="button">合成</button>
    </TalkLayer>
  )
  const { rerender } = render(layer(true))
  expect(isBlocked("合成")).toBe(true)
  expect(isBlocked("繼續")).toBe(false)

  rerender(layer(false))

  expect(isBlocked("合成")).toBe(false)
  expect(isBlocked("繼續")).toBe(true)
})

// 規格 Two failures in a row：前層一直開著，再試一次還是失敗
test("TalkLayer_FailingTwiceInARow_ShakesForEachFailure", async () => {
  const Refining = () => {
    const [failures, setFailures] = useState(1)
    return (
      <TalkLayer
        open
        name="葛雷"
        result={{ kind: "failure", text: "精鍊失敗", serial: failures }}
        line="唔，石頭碎了。"
        options={[{ label: "再精鍊", onSelect: () => setFailures((count) => count + 1) }]}
      >
        <p>面板</p>
      </TalkLayer>
    )
  }
  const { container } = render(<Refining />)
  const shake = () => container.querySelector("[data-shaking]")?.getAttribute("data-shaking")
  const seen = [shake()]
  for (let count = 0; count < 2; count++) {
    await userEvent.click(screen.getByRole("button", { name: "再精鍊" }))
    seen.push(shake())
  }

  expect(seen).not.toContain(undefined)
  expect(seen[1]).not.toBe(seen[0])
  expect(seen[2]).not.toBe(seen[1])
})
