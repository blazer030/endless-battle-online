import { randomBytes } from "node:crypto"
import { access, mkdtemp, readdir, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import sharp from "sharp"
import { beforeEach, describe, expect, it } from "vitest"
import { runCli, type CliEnvironment } from "./cli.ts"
import { FakeStorage } from "./testing/fakeStorage.ts"
import { frameStrip, measure, noiseImage, syntheticImage } from "./testing/images.ts"

let root: string
let environment: CliEnvironment

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "ebo-design-"))
  environment = {
    repositoryRoot: root,
    workingDirectory: root,
    createStorage: () => new FakeStorage(),
  }
})

const run = (args: string[]) =>
  runCli(args, { log: () => undefined, error: () => undefined }, environment)

const output = (group: string, name: string) =>
  join(root, "frontend/src/assets", group, `${name}.webp`)

describe("design", () => {
  it("--max-width 0 時非零結束並說明要 1 以上", async () => {
    await writeFile(
      join(root, "strip.png"),
      await syntheticImage(100, 50, [{ left: 0, top: 0, width: 100, height: 50 }]),
    )
    const lines: string[] = []

    const exitCode = await runCli(
      ["design", "ui", "paper-strip", "strip.png", "--max-width", "0"],
      { log: (line) => lines.push(line), error: (line) => lines.push(line) },
      environment,
    )

    expect(exitCode).not.toBe(0)
    expect(lines.join("\n")).toContain("--max-width 要是 1 以上的整數")
  })

  it("1200 寬的來源加 --max-width 600 輸出 600 寬", async () => {
    await writeFile(
      join(root, "strip.png"),
      await syntheticImage(1200, 300, [{ left: 0, top: 0, width: 1200, height: 150 }]),
    )

    const exitCode = await run(["design", "ui", "paper-strip", "strip.png", "--max-width", "600"])

    expect(exitCode).toBe(0)
    const measured = await measure(await sharp(output("ui", "paper-strip")).toBuffer())
    expect([measured.width, measured.height]).toEqual([600, 150])
    expect(measured.hasAlpha).toBe(true)
  })

  it("比 --max-width 窄的來源維持原尺寸", async () => {
    await writeFile(
      join(root, "icon.png"),
      await syntheticImage(200, 100, [{ left: 0, top: 0, width: 50, height: 50 }]),
    )

    await run(["design", "icons", "bag", "icon.png", "--max-width", "600"])

    expect((await measure(await sharp(output("icons", "bag")).toBuffer())).width).toBe(200)
  })

  it("--quality 蓋過預設的 85", async () => {
    const noise = await sharp(randomBytes(200 * 200 * 3), {
      raw: { width: 200, height: 200, channels: 3 },
    })
      .png()
      .toBuffer()
    await writeFile(join(root, "noise.png"), noise)
    const bytesWith = async (...options: string[]) => {
      expect(await run(["design", "scenes", "noise", "noise.png", ...options])).toBe(0)
      return readFile(output("scenes", "noise"))
    }

    const usual = await bytesWith()
    expect(await bytesWith("--quality", "85")).toEqual(usual)
    expect((await bytesWith("--quality", "95")).length).toBeGreaterThan(usual.length)
  })

  it.each(["0", "101", "高"])("--quality %s 時拒絕", async (quality) => {
    await writeFile(
      join(root, "a.png"),
      await syntheticImage(10, 10, [{ left: 0, top: 0, width: 5, height: 5 }]),
    )

    expect(await run(["design", "ui", "a", "a.png", "--quality", quality])).not.toBe(0)
    await expect(access(output("ui", "a"))).rejects.toThrow()
  })

  it("超過上限時不寫檔並非零結束", async () => {
    await writeFile(join(root, "noise.png"), await noiseImage(704, 704))
    const errors: string[] = []

    const exitCode = await runCli(
      ["design", "scenes", "noise", "noise.png"],
      { log: () => undefined, error: (line) => errors.push(line) },
      environment,
    )

    expect(exitCode).not.toBe(0)
    expect(errors.join("\n")).toContain("超過上限 307200 bytes")
    await expect(access(output("scenes", "noise"))).rejects.toThrow()
  })

  it("分類名稱不合格時非零結束", async () => {
    await writeFile(
      join(root, "a.png"),
      await syntheticImage(10, 10, [{ left: 0, top: 0, width: 5, height: 5 }]),
    )

    expect(await run(["design", "UI", "a", "a.png"])).not.toBe(0)
  })

  // 規格 content-assets「A design asset without frames is unchanged」
  it("不帶 --frames 時只寫出 webp", async () => {
    await writeFile(
      join(root, "strip.png"),
      await syntheticImage(100, 50, [{ left: 0, top: 0, width: 100, height: 50 }]),
    )

    await run(["design", "ui", "paper-strip", "strip.png", "--max-width", "600"])

    expect(await readdir(join(root, "frontend/src/assets/ui"))).toEqual(["paper-strip.webp"])
  })
})

// 規格 content-assets「Generic battle sprites」
describe("design 通用戰鬥圖", () => {
  const writeFrames = (value: unknown) =>
    writeFile(join(root, "frames.json"), JSON.stringify(value))

  const spriteData = async (name: string) =>
    JSON.parse(await readFile(join(root, "frontend/src/assets/adventure", `${name}.json`), "utf8"))

  it("5 格的橫排圖維持一排，旁邊寫出格子資料", async () => {
    await writeFile(join(root, "strip.png"), await frameStrip(295, 269, [0, 0, 0, 0, 0]))
    await writeFrames({ cellW: 295, cellH: 269, anchorY: 0.9182, frames: 5 })

    const exitCode = await run([
      ...["design", "adventure", "generic-monster-battle-sprite", "strip.png"],
      ...["--frames", "frames.json"],
    ])

    expect(exitCode).toBe(0)
    const measured = await measure(
      await sharp(output("adventure", "generic-monster-battle-sprite")).toBuffer(),
    )
    expect([measured.width, measured.height]).toEqual([1475, 269])
    // 每格正中央一塊 10×10：最高的列在 y 129，左緣離中線 5.5、右緣 4.5
    expect(await spriteData("generic-monster-battle-sprite")).toEqual({
      cellWidth: 295,
      cellHeight: 269,
      columns: 5,
      frames: 5,
      anchorY: 0.9182,
      idleHeight: 118,
      frameReach: [
        [5.5, 4.5],
        [5.5, 4.5],
        [5.5, 4.5],
        [5.5, 4.5],
        [5.5, 4.5],
      ],
    })
  })

  it("11 格加 --drink 排成 6 欄 2 列", async () => {
    await writeFile(
      join(root, "strip.png"),
      await frameStrip(
        100,
        80,
        Array.from({ length: 11 }, () => 0),
      ),
    )
    await writeFile(join(root, "drink.png"), await frameStrip(100, 80, [0]))
    await writeFrames({ cellW: 100, cellH: 80, anchorY: 0.9, frames: 11 })

    const exitCode = await run([
      ...["design", "adventure", "generic-job-battle-sprite", "strip.png"],
      ...["--frames", "frames.json", "--drink", "drink.png"],
    ])

    expect(exitCode).toBe(0)
    const measured = await measure(
      await sharp(output("adventure", "generic-job-battle-sprite")).toBuffer(),
    )
    expect([measured.width, measured.height]).toEqual([600, 160])
    const data = await spriteData("generic-job-battle-sprite")
    expect(data).toMatchObject({ columns: 6, frames: 12 })
    expect(data.frameReach).toHaveLength(12)
  })

  it.each([
    ["--drink 沒有搭配 --frames", ["--drink", "strip.png"]],
    ["--frames 跟 --max-width 一起用", ["--frames", "frames.json", "--max-width", "600"]],
    ["--frames 跟 --quality 一起用", ["--frames", "frames.json", "--quality", "95"]],
  ])("%s時拒絕", async (_, options) => {
    await writeFile(join(root, "strip.png"), await frameStrip(100, 80, [0, 0, 0, 0, 0]))
    await writeFrames({ cellW: 100, cellH: 80, anchorY: 0.9, frames: 5 })

    expect(await run(["design", "adventure", "generic", "strip.png", ...options])).not.toBe(0)
    await expect(access(output("adventure", "generic"))).rejects.toThrow()
  })
})
