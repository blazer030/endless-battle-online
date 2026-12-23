import { randomBytes } from "node:crypto"
import { access, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import sharp from "sharp"
import { beforeEach, describe, expect, it } from "vitest"
import { runCli, type CliEnvironment } from "./cli.ts"
import { FakeStorage } from "./testing/fakeStorage.ts"
import { frameStrip, measure, syntheticImage } from "./testing/images.ts"

const EmptyManifest = '{\n  "baseUrl": "https://ebo-assets.blazer030.dev",\n  "assets": {}\n}\n'

const capture = () => {
  const lines: string[] = []
  return {
    lines,
    output: { log: (line: string) => lines.push(line), error: (line: string) => lines.push(line) },
  }
}

let root: string
let storage: FakeStorage
let storageCreated: boolean
let environment: CliEnvironment
const manifestPath = () => join(root, "frontend/src/assets/content-manifest.json")

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "ebo-cli-"))
  await mkdir(join(root, "frontend/src/assets"), { recursive: true })
  await writeFile(manifestPath(), EmptyManifest)
  // import 會比對內容裡有沒有這個鍵
  await mkdir(join(root, "backend/content"), { recursive: true })
  const content: Record<string, unknown> = {
    "jobs.json": { jobs: [{ id: "job-6" }] },
    "skills.json": { skills: [] },
    "items.json": { items: [] },
    "monsters.json": { monsters: [{ id: "monster-1" }, { id: "monster-1003" }] },
    "world.json": { places: [{ id: 1 }] },
    "inn.json": { rooms: [{ id: "apprentice-loft" }] },
  }
  for (const [file, value] of Object.entries(content))
    await writeFile(join(root, "backend/content", file), JSON.stringify(value))
  await writeFile(
    join(root, "monster.png"),
    await syntheticImage(300, 300, [{ left: 50, top: 50, width: 200, height: 200 }]),
  )
  storage = new FakeStorage()
  storageCreated = false
  environment = {
    repositoryRoot: root,
    workingDirectory: root,
    createStorage: () => {
      storageCreated = true
      return storage
    },
  }
})

describe("runCli", () => {
  it("未知指令以非零 exit code 結束並印出可用指令", async () => {
    const { lines, output } = capture()

    const exitCode = await runCli(["unknown"], output, environment)

    expect(exitCode).not.toBe(0)
    const text = lines.join("\n")
    for (const command of ["import", "missing", "design"]) expect(text).toContain(command)
  })
})

describe("import", () => {
  it("沒有 .env.r2 時 --dry-run 產生預覽並以 0 結束、清單不變", async () => {
    const { output } = capture()

    const exitCode = await runCli(
      ["import", "monsters", "monster-1", "monster.png", "--dry-run"],
      output,
      environment,
    )

    expect(exitCode).toBe(0)
    await access(join(root, ".asset-preview/monsters/monster-1.png"))
    expect(await readFile(manifestPath(), "utf8")).toBe(EmptyManifest)
    expect(storageCreated).toBe(false)
  })

  it("非 dry-run 缺金鑰時非零結束且不上傳", async () => {
    const { lines, output } = capture()

    const exitCode = await runCli(
      ["import", "monsters", "monster-1", "monster.png"],
      output,
      environment,
    )

    expect(exitCode).not.toBe(0)
    expect(lines.join("\n")).toContain(".env.r2")
    expect(storageCreated).toBe(false)
    expect(await readFile(manifestPath(), "utf8")).toBe(EmptyManifest)
  })

  it("有金鑰時上傳並把內容圖寫進清單", async () => {
    await writeFile(
      join(root, ".env.r2"),
      "R2_ENDPOINT=https://e\nR2_ACCESS_KEY_ID=id\nR2_SECRET_ACCESS_KEY=secret\n",
    )
    const { output } = capture()

    const exitCode = await runCli(
      ["import", "monsters", "monster-1", "monster.png"],
      output,
      environment,
    )

    expect(exitCode).toBe(0)
    const manifest = JSON.parse(await readFile(manifestPath(), "utf8"))
    expect(manifest.assets["monsters/monster-1"].file).toMatch(
      /^monsters\/monster-1\.[0-9a-f]{12}\.webp$/,
    )
    expect(storage.puts).toHaveLength(2)
  })

  it("上傳失敗時非零結束且清單不變", async () => {
    await writeFile(
      join(root, ".env.r2"),
      "R2_ENDPOINT=https://e\nR2_ACCESS_KEY_ID=id\nR2_SECRET_ACCESS_KEY=secret\n",
    )
    storage.failingBucket = "content"
    const { output } = capture()

    const exitCode = await runCli(
      ["import", "monsters", "monster-1", "monster.png"],
      output,
      environment,
    )

    expect(exitCode).not.toBe(0)
    expect(await readFile(manifestPath(), "utf8")).toBe(EmptyManifest)
  })

  describe("有金鑰但輸入不合格時非零結束、不上傳、清單不變", () => {
    beforeEach(async () => {
      await writeFile(
        join(root, ".env.r2"),
        "R2_ENDPOINT=https://e\nR2_ACCESS_KEY_ID=id\nR2_SECRET_ACCESS_KEY=secret\n",
      )
      await writeFile(
        join(root, "portrait.png"),
        await syntheticImage(400, 1000, [{ left: 100, top: 0, width: 200, height: 1000 }]),
      )
      // 雜訊圖壓到品質 60 仍遠超過戰鬥背景的 150 KB
      const noise = randomBytes(1024 * 1024 * 3)
      await writeFile(
        join(root, "noise.png"),
        await sharp(noise, { raw: { width: 1024, height: 1024, channels: 3 } })
          .png()
          .toBuffer(),
      )
    })

    it.each([
      ["品質降到 60 仍超過上限", ["battlefields", "1", "noise.png"]],
      ["類別不認得", ["weapons", "sword-1", "monster.png"]],
      // 規格 content-assets：Job icons are no longer a category
      ["職業圖示不再是認得的類別", ["job-icons", "job-6", "monster.png"]],
      ["鍵含大寫", ["monsters", "Monster-1", "monster.png"]],
      ["鍵不在內容裡", ["monsters", "monster-l", "monster.png"]],
      ["立繪漏了 -male／-female", ["portraits", "job-6", "portrait.png"]],
    ])("%s", async (_, args) => {
      const { output } = capture()

      const exitCode = await runCli(["import", ...args], output, environment)

      expect(exitCode).not.toBe(0)
      expect(storage.puts).toEqual([])
      expect(await readFile(manifestPath(), "utf8")).toBe(EmptyManifest)
    })

    it("類別不認得時列出可用的十二類", async () => {
      const { output, lines } = capture()

      await runCli(["import", "weapons", "sword-1", "monster.png"], output, environment)

      expect(lines.join("\n")).toContain(
        "（可用：portraits、skills、items、monsters、battlefields、room-badges、room-backgrounds、job-scenes、job-backgrounds、job-seals、job-battle-sprites、monster-battle-sprites）",
      )
    })

    // 規格 content-assets：Seal only for a first-tier job
    it("浮水印章的鍵是有前一階的職業時拒絕並寫出 job-seals/job-10", async () => {
      await writeFile(
        join(root, "backend/content/jobs.json"),
        JSON.stringify({ jobs: [{ id: "job-6" }, { id: "job-10", parentId: "job-6" }] }),
      )
      const { lines, output } = capture()

      const exitCode = await runCli(
        ["import", "job-seals", "job-10", "monster.png"],
        output,
        environment,
      )

      expect(exitCode).not.toBe(0)
      expect(lines.join("\n")).toContain("job-seals/job-10")
      expect(storage.puts).toEqual([])
      expect(await readFile(manifestPath(), "utf8")).toBe(EmptyManifest)
    })

    it("鍵不在內容裡時錯誤訊息寫出類別與鍵", async () => {
      const { lines, output } = capture()

      await runCli(["import", "portraits", "job-6", "portrait.png"], output, environment)

      expect(lines.join("\n")).toContain("portraits/job-6")
    })
  })

  it("--dry-run 時鍵不在內容裡只警告", async () => {
    const { lines, output } = capture()

    const exitCode = await runCli(
      ["import", "monsters", "monster-l", "monster.png", "--dry-run"],
      output,
      environment,
    )

    expect(exitCode).toBe(0)
    expect(lines.join("\n")).toContain("內容裡沒有 monsters/monster-l")
  })

  it("--head-y 只能用在立繪", async () => {
    const { lines, output } = capture()

    const exitCode = await runCli(
      ["import", "monsters", "monster-1", "monster.png", "--head-y", "10", "--dry-run"],
      output,
      environment,
    )

    expect(exitCode).not.toBe(0)
    expect(lines.join("\n")).toContain("--head-y")
  })

  it("來源圖讀不到時非零結束", async () => {
    const { lines, output } = capture()

    const exitCode = await runCli(
      ["import", "monsters", "monster-1", "nope.png", "--dry-run"],
      output,
      environment,
    )

    expect(exitCode).not.toBe(0)
    expect(lines.join("\n")).toContain("nope.png")
  })
})

// 規格 content-assets「Battle sprite sheets」
describe("import 戰鬥圖", () => {
  const monsterFrames = { cellW: 265, cellH: 241, anchorY: 0.9048, frames: 5, hover: 90 }

  beforeEach(async () => {
    await writeFile(
      join(root, ".env.r2"),
      "R2_ENDPOINT=https://e\nR2_ACCESS_KEY_ID=id\nR2_SECRET_ACCESS_KEY=secret\n",
    )
    await writeFile(join(root, "strip.png"), await frameStrip(265, 241, [0, 10, 20, 30, 40]))
    await writeFile(join(root, "frames.json"), JSON.stringify(monsterFrames))
    await writeFile(
      join(root, "job-strip.png"),
      await frameStrip(
        100,
        80,
        Array.from({ length: 11 }, () => 0),
      ),
    )
    await writeFile(
      join(root, "job-frames.json"),
      JSON.stringify({ cellW: 100, cellH: 80, anchorY: 0.9, frames: 11 }),
    )
    await writeFile(join(root, "drink.png"), await frameStrip(100, 80, [0]))
  })

  const run = async (...args: string[]) => {
    const { lines, output } = capture()
    const exitCode = await runCli(["import", ...args], output, environment)
    return { exitCode, text: lines.join("\n") }
  }

  it("怪物的格子資料寫進清單，原檔是排版後的 PNG", async () => {
    const { exitCode } = await run(
      ...["monster-battle-sprites", "monster-1003", "strip.png", "--frames", "frames.json"],
    )

    expect(exitCode).toBe(0)
    const entry = JSON.parse(await readFile(manifestPath(), "utf8")).assets[
      "monster-battle-sprites/monster-1003"
    ]
    expect(entry.file).toMatch(/^monster-battle-sprites\/monster-1003\.[0-9a-f]{12}\.webp$/)
    expect(entry.original).toMatch(/^monster-battle-sprites\/monster-1003\.[0-9a-f]{12}\.png$/)
    // 每格正中央一塊 10×10：最高的列在 y 115，左右緣離中線 5（奇數寬的格差半格）
    expect(entry.sprite).toEqual({
      cellWidth: 265,
      cellHeight: 241,
      columns: 5,
      frames: 5,
      anchorY: 0.9048,
      hover: 90,
      idleHeight: 103,
      frameReach: [
        [5.5, 4.5],
        [5.5, 4.5],
        [5.5, 4.5],
        [5.5, 4.5],
        [5.5, 4.5],
      ],
      rightReach: 4.5,
    })
    const uploaded = await measure(storage.objects.get(`content:${entry.file}`)!.body)
    expect([uploaded.width, uploaded.height, uploaded.hasAlpha]).toEqual([1325, 241, true])
  })

  // 清單在 frontend 也過 prettier 檢查：一組左右伸寫在同一行
  it("清單裡每格的左伸與右伸寫成一行", async () => {
    await run(...["monster-battle-sprites", "monster-1003", "strip.png", "--frames", "frames.json"])

    expect(await readFile(manifestPath(), "utf8")).toContain(
      '"frameReach": [\n          [5.5, 4.5],\n          [5.5, 4.5],',
    )
  })

  it("職業帶喝藥格，原檔與內容圖都是 6 欄 2 列", async () => {
    const { exitCode } = await run(
      ...["job-battle-sprites", "job-6-male", "job-strip.png"],
      ...["--frames", "job-frames.json", "--drink", "drink.png"],
    )

    expect(exitCode).toBe(0)
    const entry = JSON.parse(await readFile(manifestPath(), "utf8")).assets[
      "job-battle-sprites/job-6-male"
    ]
    expect(entry.sprite).toMatchObject({ columns: 6, frames: 12 })
    expect(entry.sprite.frameReach).toHaveLength(12)
    const original = await measure(storage.objects.get(`originals:${entry.original}`)!.body)
    expect([original.width, original.height]).toEqual([600, 160])
  })

  it("--dry-run 印出尺寸、品質、bytes 與量到的數字，寫預覽圖、不上傳", async () => {
    const { exitCode, text } = await run(
      ...["monster-battle-sprites", "monster-1003", "strip.png"],
      ...["--frames", "frames.json", "--dry-run"],
    )

    expect(exitCode).toBe(0)
    expect(text).toMatch(/輸出 1325×241、品質 80、[\d,]+ bytes/)
    expect(text).toContain(
      "idleHeight 103、frameReach [5.5, 4.5] [5.5, 4.5] [5.5, 4.5] [5.5, 4.5] [5.5, 4.5]",
    )
    await access(join(root, ".asset-preview/monster-battle-sprites/monster-1003.png"))
    expect(storageCreated).toBe(false)
    expect(await readFile(manifestPath(), "utf8")).toBe(EmptyManifest)
  })

  // 規格 content-assets「Rejected imports」
  it.each([
    ["沒有 --frames", ["monster-battle-sprites", "monster-1003", "strip.png"], "--frames"],
    [
      "職業沒有 --drink",
      ["job-battle-sprites", "job-6-male", "job-strip.png", "--frames", "job-frames.json"],
      "--drink",
    ],
    [
      "怪物帶了 --drink",
      [
        "monster-battle-sprites",
        "monster-1003",
        "strip.png",
        "--frames",
        "frames.json",
        "--drink",
        "drink.png",
      ],
      "--drink",
    ],
    [
      "橫排圖跟格子資料不符",
      ["monster-battle-sprites", "monster-1003", "drink.png", "--frames", "frames.json"],
      "1325×241",
    ],
    [
      "--frames 用在其他類別",
      ["monsters", "monster-1", "monster.png", "--frames", "frames.json"],
      "--frames",
    ],
    [
      "--drink 用在其他類別",
      ["monsters", "monster-1", "monster.png", "--drink", "drink.png"],
      "--drink",
    ],
    [
      "--head-y 用在戰鬥圖",
      [
        "monster-battle-sprites",
        "monster-1003",
        "strip.png",
        "--frames",
        "frames.json",
        "--head-y",
        "3",
      ],
      "--head-y",
    ],
    [
      "鍵不在內容裡",
      ["monster-battle-sprites", "monster-9999", "strip.png", "--frames", "frames.json"],
      "monster-battle-sprites/monster-9999",
    ],
    [
      "職業的鍵漏了性別",
      [
        "job-battle-sprites",
        "job-6",
        "job-strip.png",
        "--frames",
        "job-frames.json",
        "--drink",
        "drink.png",
      ],
      "job-battle-sprites/job-6",
    ],
  ])("%s時拒絕", async (_, args, reason) => {
    const { exitCode, text } = await run(...args)

    expect(exitCode).not.toBe(0)
    expect(text).toContain(reason)
    expect(storage.puts).toEqual([])
    expect(await readFile(manifestPath(), "utf8")).toBe(EmptyManifest)
  })

  it("品質降到 60 仍超過 307,200 bytes 時拒絕", async () => {
    const noise = randomBytes(1000 * 900 * 3)
    await writeFile(
      join(root, "noise-strip.png"),
      await sharp(noise, { raw: { width: 1000, height: 900, channels: 3 } })
        .png()
        .toBuffer(),
    )
    await writeFile(
      join(root, "noise-frames.json"),
      JSON.stringify({ cellW: 200, cellH: 900, anchorY: 0.9, frames: 5 }),
    )

    const { exitCode, text } = await run(
      ...["monster-battle-sprites", "monster-1003", "noise-strip.png"],
      ...["--frames", "noise-frames.json"],
    )

    expect(exitCode).not.toBe(0)
    expect(text).toContain("307200")
    expect(storage.puts).toEqual([])
  })
})
