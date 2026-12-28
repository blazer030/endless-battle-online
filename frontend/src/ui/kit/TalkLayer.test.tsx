import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { expect, test, vi } from "vitest"
import portraitPlaceholder from "../../assets/placeholders/portraits.svg"
import { BackButton } from "./BackButton"
import { TalkLayer } from "./TalkLayer"
import { pressBack } from "../../test/deviceBack"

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

test("TalkLayer_WithACard_ShowsItWithTheOptions", async () => {
  const cancel = vi.fn()
  render(
    <TalkLayer
      open
      name="葛雷"
      line="要敲上去了。"
      card={<p>成功率 81%</p>}
      options={[
        { label: "精鍊", kind: "primary", onSelect: vi.fn() },
        { label: "取消", onSelect: cancel },
      ]}
    >
      <p>面板</p>
    </TalkLayer>,
  )

  expect(screen.getByTestId("talk-card")).toHaveTextContent("成功率 81%")
  await userEvent.click(screen.getByRole("button", { name: "取消" }))
  expect(cancel).toHaveBeenCalledTimes(1)
})

// 收起時卡片留著淡出，下一次打開是另一件的確認
test("TalkLayer_OpeningAgain_StartsTheCardAtTheTop", () => {
  const layer = (open: boolean) => (
    <TalkLayer
      open={open}
      name="葛雷"
      line="要敲上去了。"
      card={<p>成功率 81%</p>}
      options={[{ label: "取消", onSelect: vi.fn() }]}
    >
      <p>面板</p>
    </TalkLayer>
  )
  const { rerender } = render(layer(true))
  screen.getByTestId("talk-card").scrollTop = 120

  rerender(layer(false))
  expect(screen.getByTestId("talk-card").scrollTop).toBe(120)
  rerender(layer(true))

  expect(screen.getByTestId("talk-card").scrollTop).toBe(0)
})

test("TalkLayer_WithoutACard_DrawsNone", () => {
  const options = ["精鍊", "鑲嵌", "合成"].map((label) => ({ label, onSelect: vi.fn() }))
  render(
    <TalkLayer open name="葛雷" line="今天要敲什麼？" options={options}>
      <p>面板</p>
    </TalkLayer>,
  )

  expect(screen.getAllByRole("button")).toHaveLength(3)
  expect(screen.queryByTestId("talk-card")).toBeNull()
})

const withJobPortrait = (portraitKey: string) => (
  <TalkLayer
    open
    portrait={{ portraitKey, height: 560, left: -62 }}
    name="收尾者"
    line="我要換上這件嗎？"
    options={[{ label: "取消", onSelect: vi.fn() }]}
  >
    <p>面板</p>
  </TalkLayer>
)

test("TalkLayer_WithAJobPortrait_DrawsTheFigureAtItsHeight", () => {
  const { container } = render(withJobPortrait("job-6-male"))

  const figure = container.querySelector<HTMLElement>(".portrait-figure")
  expect(figure?.style.height).toBe("560px")
  expect(figure?.querySelector("img")).toHaveAttribute("data-asset", "portraits/job-6-male")
})

test("TalkLayer_WithAJobPortraitWithoutAPicture_ShowsThePlaceholderAndTheOptions", () => {
  const { container } = render(withJobPortrait("job-0-male"))

  expect(container.querySelector(".portrait-figure img")).toHaveAttribute(
    "src",
    portraitPlaceholder,
  )
  expect(isBlocked("取消")).toBe(false)
  expect(screen.getByText("我要換上這件嗎？")).toBeInTheDocument()
})

// 規格 ui-kit「Talk layer portrait size」
test.each([
  [{}, "560px", "calc(100% - 420px)"],
  [{ height: 720, aboveBottom: 560 }, "720px", "calc(100% - 560px)"],
])("TalkLayer_PicturePortraitGiven%o_IsThatTallAndHigh", (size, height, top) => {
  render(
    <TalkLayer
      open
      portrait={{ source: "lise.webp", left: -6, ...size }}
      name="莉瑟"
      line="歡迎。"
      onAdvance={vi.fn()}
    >
      <p>面板</p>
    </TalkLayer>,
  )

  const portrait = document.querySelector<HTMLImageElement>('img[src="lise.webp"]')
  expect(portrait?.style.height).toBe(height)
  expect(portrait?.style.top).toBe(top)
})

// 規格 device-back-key「A blocked layer does not let the press through」
test("TalkLayer_WhoseOptionsAllDoSomething_BlocksTheDeviceBack", () => {
  const leave = vi.fn()
  render(
    <TalkLayer open name="葛雷" line="要哪一把？" options={[{ label: "這把", onSelect: vi.fn() }]}>
      <BackButton label="市集" onClick={leave} />
    </TalkLayer>,
  )

  expect(pressBack()).toBe("blocked")
  expect(leave).not.toHaveBeenCalled()
})

// 規格 ui-kit「Options follow the wide card」；寬度與高度上限在真的瀏覽器確認
test("TalkLayer_WithAWideCard_ShowsBothOptions", async () => {
  const cancel = vi.fn()
  render(
    <TalkLayer
      open
      name="收尾者"
      line="再多練練，"
      card={<p>Lv 4 → Lv 5</p>}
      wideCard
      options={[
        { label: "升級", onSelect: vi.fn() },
        { label: "取消", onSelect: cancel },
      ]}
    >
      <p>面板</p>
    </TalkLayer>,
  )

  expect(screen.getByTestId("talk-card")).toHaveAttribute("data-wide")
  expect(screen.getByRole("button", { name: "升級" })).toBeInTheDocument()
  await userEvent.click(screen.getByRole("button", { name: "取消" }))
  expect(cancel).toHaveBeenCalledTimes(1)
})

// 規格 ui-kit「Talk layer job portrait top edge」
test.each([
  ["給了上緣", 470, "calc(100% - 470px)"],
  ["沒給上緣", undefined, "calc(100% - 420px)"],
])("TalkLayer_JobPortrait_%s_PlacesItsTopEdge", (_, aboveBottom, top) => {
  const { container } = render(
    <TalkLayer
      open
      portrait={{ portraitKey: "job-6-male", height: 640, left: -62, aboveBottom }}
      name="收尾者"
      line="再多練練，"
      onAdvance={vi.fn()}
    >
      <p>面板</p>
    </TalkLayer>,
  )

  expect(container.querySelector(".kit-portrait")).toHaveStyle({ top })
})
