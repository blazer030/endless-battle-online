import sharp from "sharp"
import { describe, expect, it } from "vitest"
import { AssetError } from "./process.ts"
import { layOutSpriteSheet, parseFrameData } from "./spriteSheet.ts"
import { frameStrip, pixelAt, syntheticImage } from "./testing/images.ts"

const frames = (cellW: number, cellH: number, anchorY: number, count: number, hover?: number) => ({
  cellW,
  cellH,
  anchorY,
  frames: count,
  ...(hover === undefined ? {} : { hover }),
})

const sizeOf = async (png: Buffer) => {
  const { width, height } = await sharp(png).metadata()
  return [width, height]
}

describe("layOutSpriteSheet", () => {
  // 規格 content-assets「A job sheet is laid out in two rows」
  it("職業的 11 格加喝藥格排成 6 欄 2 列，喝藥格在最後", async () => {
    // 每格中央一塊 10×10，紅色值是格序×10；喝藥格 200
    const strip = await frameStrip(
      400,
      342,
      Array.from({ length: 11 }, (_, index) => index * 10),
    )
    const drink = await frameStrip(400, 342, [200])

    const sheet = await layOutSpriteSheet("job-battle-sprites", {
      strip,
      frames: frames(400, 342, 0.9357, 11),
      drink,
    })

    expect(await sizeOf(sheet.png)).toEqual([2400, 684])
    expect(sheet.sprite).toMatchObject({
      cellWidth: 400,
      cellHeight: 342,
      columns: 6,
      frames: 12,
      anchorY: 0.9357,
    })
    expect(sheet.sprite).not.toHaveProperty("hover")
    const reds = await Promise.all(
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(
        async (cell) =>
          (await pixelAt(sheet.png, (cell % 6) * 400 + 200, cell < 6 ? 171 : 513)).red,
      ),
    )
    expect(reds).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200])
    expect((await pixelAt(sheet.png, 0, 0)).alpha).toBe(0)
  })

  // 規格 content-assets「A monster sheet keeps one row and its hover」
  it("怪物的 5 格維持一排並留下 hover", async () => {
    const strip = await frameStrip(265, 241, [0, 10, 20, 30, 40])

    const sheet = await layOutSpriteSheet("monster-battle-sprites", {
      strip,
      frames: frames(265, 241, 0.9048, 5, 90),
    })

    expect(await sizeOf(sheet.png)).toEqual([1325, 241])
    expect(sheet.sprite).toMatchObject({ columns: 5, frames: 5, hover: 90 })
  })

  // 規格 content-assets「Rejected imports」
  describe("拒絕不合格的交付", () => {
    it.each([
      ["橫排圖不是 cellW × frames 寬", 1300, 241, frames(265, 241, 0.9, 5), "1325×241"],
      ["橫排圖不是 cellH 高", 1325, 240, frames(265, 241, 0.9, 5), "1325×241"],
      ["怪物不是 5 格", 1060, 241, frames(265, 241, 0.9, 4), "5 格"],
    ])("%s", async (_, width, height, data, message) => {
      const strip = await syntheticImage(width, height, [
        { left: 10, top: 10, width: 50, height: 50 },
      ])

      const rejected = layOutSpriteSheet("monster-battle-sprites", { strip, frames: data })

      await expect(rejected).rejects.toThrow(AssetError)
      await expect(rejected).rejects.toThrow(message)
    })

    it("怪物給了喝藥格", async () => {
      await expect(
        layOutSpriteSheet("monster-battle-sprites", {
          strip: await frameStrip(100, 100, [0, 0, 0, 0, 0]),
          frames: frames(100, 100, 0.9, 5),
          drink: await frameStrip(100, 100, [0]),
        }),
      ).rejects.toThrow("--drink")
    })

    it("職業少了喝藥格", async () => {
      await expect(
        layOutSpriteSheet("job-battle-sprites", {
          strip: await frameStrip(
            100,
            100,
            Array.from({ length: 11 }, () => 0),
          ),
          frames: frames(100, 100, 0.9, 11),
        }),
      ).rejects.toThrow("--drink")
    })

    it("職業的橫排圖是 12 格", async () => {
      await expect(
        layOutSpriteSheet("job-battle-sprites", {
          strip: await frameStrip(
            100,
            100,
            Array.from({ length: 12 }, () => 0),
          ),
          frames: frames(100, 100, 0.9, 12),
          drink: await frameStrip(100, 100, [0]),
        }),
      ).rejects.toThrow("11 格")
    })

    // 量不出正值的圖前端不會用：每格 100×100、腳底線在 y 50
    it.each([
      ["待機格不透明處都在腳底線以下", { left: 40, top: 60, height: 20 }, "idleHeight"],
      ["每一格不透明處都在中線左邊", { left: 10, top: 10, height: 40 }, "右伸"],
      ["每一格不透明處都剛好到中線為止", { left: 30, top: 10, height: 40 }, "右伸"],
    ])("%s", async (_, { left, top, height }, message) => {
      const strip = await syntheticImage(
        500,
        100,
        [0, 1, 2, 3, 4].map((cell) => ({ left: cell * 100 + left, top, width: 20, height })),
      )

      const rejected = layOutSpriteSheet("monster-battle-sprites", {
        strip,
        frames: frames(100, 100, 0.5, 5),
      })

      await expect(rejected).rejects.toThrow(AssetError)
      await expect(rejected).rejects.toThrow(message)
    })

    it("喝藥格跟一格不一樣大", async () => {
      await expect(
        layOutSpriteSheet("job-battle-sprites", {
          strip: await frameStrip(
            100,
            100,
            Array.from({ length: 11 }, () => 0),
          ),
          frames: frames(100, 100, 0.9, 11),
          drink: await frameStrip(90, 100, [0]),
        }),
      ).rejects.toThrow("100×100")
    })
  })

  // 規格 content-assets「Measured numbers」
  it("量出待機高度與右側伸出量，alpha 24 以下不算", async () => {
    // 第 0 格最高的不透明列在 y 20；第 4 格最右的不透明欄在 x 94（右緣 95）
    const strip = await syntheticImage(500, 100, [
      { left: 40, top: 20, width: 20, height: 70 },
      { left: 145, top: 10, width: 20, height: 80 },
      { left: 240, top: 30, width: 20, height: 60 },
      { left: 340, top: 30, width: 20, height: 60 },
      { left: 450, top: 30, width: 45, height: 60 },
      { left: 30, top: 5, width: 69, height: 5, alpha: 24 / 255 },
    ])

    const { sprite } = await layOutSpriteSheet("monster-battle-sprites", {
      strip,
      frames: frames(100, 100, 0.9, 5),
    })

    expect(sprite.idleHeight).toBe(70)
    expect(sprite.frameReach[0]).toEqual([10, 10])
    expect(sprite.frameReach[4]).toEqual([0, 45])
  })

  // 規格 content-assets「Measured numbers」
  it("量出每格的左伸與右伸", async () => {
    const strip = await syntheticImage(500, 100, [
      { left: 30, top: 20, width: 40, height: 70 },
      { left: 110, top: 30, width: 70, height: 60 },
      { left: 225, top: 30, width: 50, height: 60 },
      { left: 335, top: 30, width: 25, height: 60 },
      { left: 405, top: 30, width: 90, height: 60 },
    ])

    const { sprite } = await layOutSpriteSheet("monster-battle-sprites", {
      strip,
      frames: frames(100, 100, 0.9, 5),
    })

    expect(sprite.idleHeight).toBe(70)
    expect(sprite.frameReach).toEqual([
      [20, 20],
      [40, 30],
      [25, 25],
      [15, 10],
      [45, 45],
    ])
  })

  it("整格透明是 [0, 0]，沒跨過中線的那一邊是負數", async () => {
    const strip = await syntheticImage(500, 100, [
      { left: 30, top: 20, width: 40, height: 70 },
      { left: 110, top: 30, width: 20, height: 60 },
      { left: 270, top: 30, width: 20, height: 60 },
      { left: 430, top: 30, width: 40, height: 60 },
    ])

    const { sprite } = await layOutSpriteSheet("monster-battle-sprites", {
      strip,
      frames: frames(100, 100, 0.9, 5),
    })

    expect(sprite.frameReach).toEqual([
      [20, 20],
      [40, -20],
      [-20, 40],
      [0, 0],
      [20, 20],
    ])
  })
})

describe("parseFrameData", () => {
  it.each([
    ["不是 JSON", "nope"],
    ["少了欄位", '{"cellW":10,"cellH":10,"frames":5}'],
    ["格寬不是正整數", '{"cellW":0,"cellH":10,"anchorY":0.9,"frames":5}'],
    ["anchorY 超過 1", '{"cellW":10,"cellH":10,"anchorY":9,"frames":5}'],
    ["hover 是文字", '{"cellW":10,"cellH":10,"anchorY":0.9,"frames":5,"hover":"9"}'],
  ])("%s時拒絕", (_, text) => {
    expect(() => parseFrameData(text)).toThrow(AssetError)
  })
})
