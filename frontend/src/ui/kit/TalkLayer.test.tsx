import { render, screen } from "@testing-library/react"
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
