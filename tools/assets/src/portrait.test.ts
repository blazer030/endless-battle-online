import sharp from "sharp"
import { describe, expect, it, vi } from "vitest"
import { AssetError, processImage } from "./process.ts"
import { measure, syntheticImage } from "./testing/images.ts"

describe("立繪對齊", () => {
  it("RowSpan_DecodesOnceForManyRows", async ({ onTestFinished }) => {
    const source = await syntheticImage(8, 3, [
      { left: 2, top: 1, width: 3, height: 1 },
      { left: 0, top: 2, width: 1, height: 1 },
      { left: 7, top: 2, width: 1, height: 1 },
    ])
    const decode = vi.spyOn(sharp.prototype, "toBuffer")
    onTestFinished(() => decode.mockRestore())

    const measured = await measure(source)
    expect(measured.rowSpan(0)).toBeNull()
    expect(measured.rowSpan(1)).toEqual({ left: 2, right: 5 })
    expect(measured.rowSpan(2)).toEqual({ left: 0, right: 8 })
    expect(measured.opaque!.bottom).toBe(2)
    expect(decode).toHaveBeenCalledTimes(1)
  })

  it("兩張不同尺寸的合成立繪腳底都在 1180、中線都在 600", async () => {
    // A：身體在 150～350，右上方多一把只到 30% 高度的武器，不應該影響中線
    const first = await syntheticImage(500, 1000, [
      { left: 150, top: 0, width: 200, height: 1000 },
      { left: 350, top: 0, width: 120, height: 300 },
    ])
    const second = await syntheticImage(300, 800, [{ left: 100, top: 50, width: 100, height: 700 }])

    const portraits = await Promise.all(
      [first, second].map((source) => processImage("portraits", source)),
    )
    for (const { webp } of portraits) {
      const measured = await measure(webp)
      expect([measured.width, measured.height]).toEqual([1200, 1200])
      expect(measured.opaque!.bottom).toBe(1180)
      const span = measured.rowSpan(900)!
      expect(Math.abs((span.left + span.right) / 2 - 600)).toBeLessThanOrEqual(1)
    }
  })

  it("高 1000 的原圖頂端落在 y=80", async () => {
    const source = await syntheticImage(400, 1000, [
      { left: 100, top: 0, width: 200, height: 1000 },
    ])

    const opaque = (await measure((await processImage("portraits", source)).webp)).opaque!

    expect(opaque.top).toBe(80)
    expect(opaque.bottom).toBe(1180)
  })

  it("headY 40 把原圖第 40 列放到 y=80", async () => {
    // 0～39 列是一頂窄帽子，40 列起才是身體
    const source = await syntheticImage(400, 1000, [
      { left: 190, top: 0, width: 20, height: 40 },
      { left: 100, top: 40, width: 200, height: 960 },
    ])

    const webp = (await processImage("portraits", source, { headY: 40 })).webp
    const measured = await measure(webp)

    let bodyTop = -1
    for (let y = 0; y < 1200 && bodyTop < 0; y++) {
      const span = measured.rowSpan(y)
      if (span !== null && span.right - span.left > 100) bodyTop = y
    }
    expect(Math.abs(bodyTop - 80)).toBeLessThanOrEqual(1)
    expect(measured.opaque!.bottom).toBe(1180)
  })

  it("同一張圖用同一個 headY 再轉一次，輸出位元組相同（檔名雜湊不變）", async () => {
    const source = await syntheticImage(400, 1000, [
      { left: 190, top: 0, width: 20, height: 40 },
      { left: 100, top: 40, width: 200, height: 960 },
    ])

    const [first, second] = await Promise.all([
      processImage("portraits", source, { headY: 40 }),
      processImage("portraits", source, { headY: 40 }),
    ])

    expect(second.webp.equals(first.webp)).toBe(true)
  })

  it("人物一側離中線 550 的立繪可以匯入、不透明範圍都在畫布內", async () => {
    // 高 1000 放大 1100/999 倍；身體在 100～299，右上方橫拿的武器到 699，放大後離中線約 550
    const source = await syntheticImage(700, 1000, [
      { left: 100, top: 0, width: 200, height: 1000 },
      { left: 300, top: 0, width: 400, height: 300 },
    ])

    const opaque = (await measure((await processImage("portraits", source)).webp)).opaque!

    expect(opaque.right - 600).toBeGreaterThanOrEqual(549)
    expect(opaque.left).toBeGreaterThanOrEqual(0)
    expect(opaque.right).toBeLessThanOrEqual(1199)
  })

  it("左邊超出時拒絕並寫『左側超出畫布』", async () => {
    const source = await syntheticImage(1200, 1000, [
      { left: 900, top: 0, width: 100, height: 1000 },
      { left: 0, top: 0, width: 900, height: 100 },
    ])

    const error = await processImage("portraits", source).catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(AssetError)
    expect((error as Error).message).toContain("左側超出畫布")
  })

  it("headY 不在人物範圍內時拒絕", async () => {
    const source = await syntheticImage(400, 1000, [
      { left: 100, top: 100, width: 200, height: 800 },
    ])

    await expect(processImage("portraits", source, { headY: 950 })).rejects.toThrow(AssetError)
  })
})
