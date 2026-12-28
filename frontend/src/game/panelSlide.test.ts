import { describe, expect, it } from "vitest"
import { characterStage } from "./characterStage"
import { fullOffsetOf, panelAt, panelFade } from "./panelSlide"

const fullOffset = fullOffsetOf(characterStage(624).panelTop)

// 規格 character-screen「The panel slides over the portrait」
describe("panelSlide", () => {
  it("最大偏移是靜止的上緣到離頂 56", () => {
    expect(fullOffset).toBeCloseTo(212)
  })

  // 規格「Raising before scrolling」「Scrolling the content at the full offset」
  // 「Lowering after the content is back at its top」：舞台高 624，往上捲是正的
  it.each([
    { offset: 0, content: 0, scroll: 100, offsetAfter: 100, contentAfter: 0 },
    { offset: 150, content: 0, scroll: 100, offsetAfter: 212, contentAfter: 38 },
    { offset: 212, content: 38, scroll: 60, offsetAfter: 212, contentAfter: 98 },
    { offset: 212, content: 98, scroll: -80, offsetAfter: 212, contentAfter: 18 },
    { offset: 212, content: 18, scroll: -80, offsetAfter: 150, contentAfter: 0 },
    { offset: 0, content: 0, scroll: -50, offsetAfter: 0, contentAfter: 0 },
  ])(
    "偏移 $offset、內容 $content 再捲 $scroll",
    ({ offset, content, scroll, offsetAfter, contentAfter }) => {
      const after = panelAt(offset + content + scroll, fullOffset)

      expect(after.offset).toBeCloseTo(offsetAfter)
      expect(after.content).toBeCloseTo(contentAfter)
    },
  )

  // 瀏覽器的捲動位置會取整，差不到 1px 也算到頂
  it.each([
    [210.5, false],
    [211.5, true],
    [400, true],
  ])("捲到 %f 時面板在頂：%s", (position, raised) => {
    expect(panelAt(position, fullOffset).raised).toBe(raised)
  })
})

// 規格「The panel slides over the portrait」：滑到頂時左邊資料不見、立繪剩三成
describe("panelFade", () => {
  it.each([
    [0, 1, 1],
    [100, 0.2, 0.65],
    [200, 0, 0.3],
  ])("偏移 %d／200", (offset, summary, portrait) => {
    const fade = panelFade(offset, 200)

    expect(fade.summary).toBeCloseTo(summary)
    expect(fade.portrait).toBeCloseTo(portrait)
  })
})
