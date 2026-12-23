import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { beforeEach, describe, expect, it } from "vitest"
import { runCli, type CliEnvironment } from "./cli.ts"
import { serializeManifest, type ManifestEntry } from "./manifest.ts"
import { FakeStorage } from "./testing/fakeStorage.ts"
import { syntheticImage, type Block } from "./testing/images.ts"

let root: string
let storage: FakeStorage
let environment: CliEnvironment
const manifestPath = () => join(root, "frontend/src/assets/content-manifest.json")

const geometry = { cellWidth: 100, cellHeight: 100, columns: 5, frames: 5, anchorY: 0.9 }

// 補量前的清單沒有 frameReach
const oldEntry = (name: string, sprite: object) =>
  ({
    file: `${name}.0a1b2c3d4e5f.webp`,
    original: `${name}.00112233aabb.png`,
    sprite,
  }) as unknown as ManifestEntry

const monster = "monster-battle-sprites/monster-1003"
const otherMonster = "monster-battle-sprites/monster-1001"
const job = "job-battle-sprites/job-6-male"

const assets = {
  [monster]: oldEntry(monster, { ...geometry, hover: 90, idleHeight: 70, rightReach: 45 }),
  [otherMonster]: oldEntry(otherMonster, { ...geometry, idleHeight: 70, rightReach: 45 }),
  [job]: oldEntry(job, { ...geometry, columns: 6, frames: 12, idleHeight: 1, rightReach: 1 }),
  "monsters/monster-1003": { file: "monsters/a.webp", original: "monsters/a.png" },
}

// 規格「Measured numbers」的五格
const fiveFrames: Block[] = [
  { left: 30, top: 20, width: 40, height: 70 },
  { left: 110, top: 30, width: 70, height: 60 },
  { left: 225, top: 30, width: 50, height: 60 },
  { left: 335, top: 30, width: 25, height: 60 },
  { left: 405, top: 30, width: 90, height: 60 },
]
const fiveReaches = [
  [20, 20],
  [40, 30],
  [25, 25],
  [15, 10],
  [45, 45],
]

const store = (name: string, body: Buffer) =>
  storage.objects.set(`originals:${name}.00112233aabb.png`, { body, contentType: "image/png" })

const read = async () => JSON.parse(await readFile(manifestPath(), "utf8"))

const run = async (...args: string[]) => {
  const lines: string[] = []
  const output = {
    log: (line: string) => lines.push(line),
    error: (line: string) => lines.push(line),
  }
  const exitCode = await runCli(["remeasure", ...args], output, environment)
  return { exitCode, text: lines.join("\n") }
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "ebo-remeasure-"))
  await mkdir(dirname(manifestPath()), { recursive: true })
  await writeFile(manifestPath(), serializeManifest({ baseUrl: "https://e", assets }))
  await writeFile(
    join(root, ".env.r2"),
    "R2_ENDPOINT=https://e\nR2_ACCESS_KEY_ID=id\nR2_SECRET_ACCESS_KEY=secret\n",
  )
  storage = new FakeStorage()
  store(monster, await syntheticImage(500, 100, fiveFrames))
  store(otherMonster, await syntheticImage(500, 100, fiveFrames))
  // 第 n 格的圖案左緣在 10+n，右緣固定 70
  store(
    job,
    await syntheticImage(
      600,
      200,
      Array.from({ length: 12 }, (_, cell) => ({
        left: (cell % 6) * 100 + 10 + cell,
        top: Math.floor(cell / 6) * 100 + 40,
        width: 60 - cell,
        height: 50,
      })),
    ),
  )
  environment = { repositoryRoot: root, workingDirectory: root, createStorage: () => storage }
})

// 規格 content-assets「Re-measuring uploaded battle sprite sheets」
describe("remeasure", () => {
  it("重量一筆只改 sprite 的量測值，不上傳", async () => {
    const { exitCode } = await run("monster-battle-sprites", "monster-1003")

    expect(exitCode).toBe(0)
    const after = (await read()).assets
    expect(after[monster]).toEqual({
      file: assets[monster]?.file,
      original: assets[monster]?.original,
      sprite: { ...geometry, hover: 90, idleHeight: 70, frameReach: fiveReaches },
    })
    expect(after[otherMonster]).toEqual(assets[otherMonster])
    expect(storage.puts).toEqual([])
  })

  it("職業圖照 6 欄 2 列切格", async () => {
    const { exitCode } = await run("job-battle-sprites", "job-6-male")

    expect(exitCode).toBe(0)
    const { sprite } = (await read()).assets[job]
    expect(sprite.idleHeight).toBe(50)
    expect(sprite.frameReach).toEqual(
      [40, 39, 38, 37, 36, 35, 34, 33, 32, 31, 30, 29].map((left) => [left, 20]),
    )
  })

  it("沒給鍵時處理整個類別，其他類別不變", async () => {
    const { exitCode } = await run("monster-battle-sprites")

    expect(exitCode).toBe(0)
    const after = (await read()).assets
    expect(after[monster].sprite.frameReach).toEqual(fiveReaches)
    expect(after[otherMonster].sprite.frameReach).toEqual(fiveReaches)
    expect(after[job]).toEqual(assets[job])
    expect(after["monsters/monster-1003"]).toEqual(assets["monsters/monster-1003"])
  })

  it("--dry-run 印出每個鍵的數字，清單不變", async () => {
    const before = await readFile(manifestPath(), "utf8")

    const { exitCode, text } = await run("monster-battle-sprites", "--dry-run")

    expect(exitCode).toBe(0)
    const numbers = "idleHeight 70、frameReach [20, 20] [40, 30] [25, 25] [15, 10] [45, 45]"
    expect(text).toContain(`${monster}：${numbers}`)
    expect(text).toContain(`${otherMonster}：${numbers}`)
    expect(await readFile(manifestPath(), "utf8")).toBe(before)
  })

  // 規格「Refused re-measures」：整批不寫，先量好的也不寫
  it.each([
    ["不是戰鬥圖類別", ["monsters", "monster-1003"], () => undefined, "monster-battle-sprites"],
    [
      "鍵不在清單裡",
      ["monster-battle-sprites", "monster-9999"],
      () => undefined,
      "monster-battle-sprites/monster-9999",
    ],
    [
      "其中一筆的原檔讀不到",
      ["monster-battle-sprites"],
      () => storage.objects.delete(`originals:${monster}.00112233aabb.png`),
      `${monster}.00112233aabb.png`,
    ],
    [
      "其中一筆的原檔尺寸不符",
      ["monster-battle-sprites"],
      async () => store(monster, await syntheticImage(480, 100, fiveFrames.slice(0, 4))),
      "500×100",
    ],
    [
      "其中一筆量不出正的右伸",
      ["monster-battle-sprites"],
      async () =>
        store(
          monster,
          await syntheticImage(500, 100, [{ left: 10, top: 10, width: 20, height: 50 }]),
        ),
      monster,
    ],
    ["不認得的選項", ["monster-battle-sprites", "--dryrun"], () => undefined, "--dryrun"],
  ])("%s時拒絕，清單不變", async (_, args, arrange, reason) => {
    await arrange()
    const before = await readFile(manifestPath(), "utf8")

    const { exitCode, text } = await run(...args)

    expect(exitCode).not.toBe(0)
    expect(text).toContain(reason)
    expect(await readFile(manifestPath(), "utf8")).toBe(before)
    expect(storage.puts).toEqual([])
  })

  it.each([
    [
      "讀取時出錯",
      () => {
        storage.get = async () => {
          throw new Error("連線逾時")
        }
      },
      "連線逾時",
    ],
    ["原檔不是圖片", () => store(monster, Buffer.from("not an image")), "失敗"],
  ])("%s時訊息寫出是哪一筆，清單不變", async (_, arrange, reason) => {
    arrange()
    const before = await readFile(manifestPath(), "utf8")

    const { exitCode, text } = await run("monster-battle-sprites", "monster-1003")

    expect(exitCode).not.toBe(0)
    expect(text).toContain(monster)
    expect(text).toContain(reason)
    expect(await readFile(manifestPath(), "utf8")).toBe(before)
  })
})
