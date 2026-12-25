import { describe, expect, it } from "vitest"
import { characterLayout } from "./characterScreen"
import { fullOffsetOf, journalAt, revealed } from "./journalSlide"

const fullOffset = fullOffsetOf(characterLayout(624).deskTop)

// 規格 character-screen「The journal slides over the desk」
describe("journalSlide", () => {
  it("最大偏移是桌緣到離頂 8", () => {
    expect(fullOffset).toBeCloseTo(304.52)
  })

  // 規格例表「sharing a scroll at stage height 624」：往上捲是正的
  it.each([
    { offset: 0, content: 0, scroll: 100, offsetAfter: 100, contentAfter: 0 },
    { offset: 250, content: 0, scroll: 100, offsetAfter: 304.52, contentAfter: 45.48 },
    { offset: 304.52, content: 45.48, scroll: 60, offsetAfter: 304.52, contentAfter: 105.48 },
    { offset: 304.52, content: 105.48, scroll: -80, offsetAfter: 304.52, contentAfter: 25.48 },
    { offset: 304.52, content: 25.48, scroll: -80, offsetAfter: 250, contentAfter: 0 },
    { offset: 0, content: 0, scroll: -50, offsetAfter: 0, contentAfter: 0 },
  ])(
    "偏移 $offset、內容 $content 再捲 $scroll",
    ({ offset, content, scroll, offsetAfter, contentAfter }) => {
      const after = journalAt(offset + content + scroll, fullOffset)

      expect(after.offset).toBeCloseTo(offsetAfter)
      expect(after.content).toBeCloseTo(contentAfter)
    },
  )

  // 瀏覽器的捲動位置會取整，差不到 1px 也算到頂
  it.each([
    [303, false],
    [304, true],
    [400, true],
  ])("捲到 %d 時手帳在頂：%s", (position, raised) => {
    expect(journalAt(position, fullOffset).raised).toBe(raised)
  })

  // 規格「Expanding a card brings its button into view」
  it("超出 120：手帳往上 120，內容不捲", () => {
    expect(revealed({ offset: 0, content: 0, fullOffset, over: 120, room: 200 })).toEqual({
      offset: 120,
      content: 0,
    })
  })

  it("超出 400：手帳到頂，剩下的 95.48 由內容捲", () => {
    const after = revealed({ offset: 0, content: 0, fullOffset, over: 400, room: 200 })

    expect(after.offset).toBeCloseTo(304.52)
    expect(after.content).toBeCloseTo(95.48)
  })

  it("本來就看得到：都不動", () => {
    expect(revealed({ offset: 50, content: 0, fullOffset, over: -30, room: 200 })).toEqual({
      offset: 50,
      content: 0,
    })
  })

  // 卡片上緣不高過職業列下緣
  it("卡片太長時停在卡片上緣碰到職業列", () => {
    const after = revealed({ offset: 0, content: 0, fullOffset, over: 400, room: 40 })

    expect(after.offset).toBeCloseTo(304.52)
    expect(after.content).toBeCloseTo(40)
  })

  // 收起上面那張卡後，剛展開的卡會跑到職業列後面
  it("卡片上緣被職業列蓋住時捲回來", () => {
    const after = revealed({ offset: fullOffset, content: 300, fullOffset, over: -90, room: -120 })

    expect(after.content).toBeCloseTo(180)
  })
})
