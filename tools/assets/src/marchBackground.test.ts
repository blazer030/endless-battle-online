import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import sharp from "sharp"
import { beforeEach, describe, expect, it } from "vitest"
import { runCli, type CliEnvironment } from "./cli.ts"
import { FakeStorage } from "./testing/fakeStorage.ts"

// 規格 content-assets「March background images」

const EmptyManifest = '{\n  "baseUrl": "https://ebo-assets.blazer030.dev",\n  "assets": {}\n}\n'

let root: string
let storage: FakeStorage
let environment: CliEnvironment
const manifestPath = () => join(root, "frontend/src/assets/content-manifest.json")

const blank = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: { r: 90, g: 130, b: 90 } } })

// 補到指定大小：解碼器只讀 RIFF 標頭寫的長度，後面多的不影響
const webpOf = async (width: number, height: number, bytes: number) => {
  const encoded = await blank(width, height).webp().toBuffer()
  return Buffer.concat([encoded, Buffer.alloc(bytes - encoded.length)])
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "ebo-march-"))
  await mkdir(join(root, "frontend/src/assets"), { recursive: true })
  await mkdir(join(root, "backend/content"), { recursive: true })
  await writeFile(manifestPath(), EmptyManifest)
  const content: Record<string, unknown> = {
    "jobs.json": { jobs: [] },
    "skills.json": { skills: [] },
    "items.json": { items: [] },
    "monsters.json": { monsters: [] },
    "world.json": { places: [{ id: 1 }, { id: 7 }] },
    "inn.json": { rooms: [] },
  }
  for (const [file, value] of Object.entries(content))
    await writeFile(join(root, "backend/content", file), JSON.stringify(value))
  await writeFile(
    join(root, ".env.r2"),
    "R2_ENDPOINT=https://e\nR2_ACCESS_KEY_ID=id\nR2_SECRET_ACCESS_KEY=secret\n",
  )
  storage = new FakeStorage()
  environment = { repositoryRoot: root, workingDirectory: root, createStorage: () => storage }
})

const run = async (...args: string[]) => {
  const lines: string[] = []
  const exitCode = await runCli(
    args,
    { log: (line) => lines.push(line), error: (line) => lines.push(line) },
    environment,
  )
  return { exitCode, text: lines.join("\n") }
}

describe("import march-backgrounds", () => {
  // 規格 A layer is uploaded as it is
  it("原檔照傳，清單的 file 與 original 是同一個檔", async () => {
    const source = await webpOf(1900, 822, 150_000)
    await writeFile(join(root, "far.webp"), source)

    const { exitCode } = await run("import", "march-backgrounds", "7-far", "far.webp")

    expect(exitCode).toBe(0)
    const entry = JSON.parse(await readFile(manifestPath(), "utf8")).assets[
      "march-backgrounds/7-far"
    ]
    expect(entry.file).toMatch(/^march-backgrounds\/7-far\.[0-9a-f]{12}\.webp$/)
    expect(entry).toEqual({ file: entry.file, original: entry.file })
    expect(storage.objects.get(`content:${entry.file}`)).toEqual({
      body: source,
      contentType: "image/webp",
    })
  })

  it.each([821, 823])("高 %i 也收", async (height) => {
    await writeFile(join(root, "far.webp"), await webpOf(1900, height, 150_000))

    const { exitCode } = await run("import", "march-backgrounds", "7-far", "far.webp", "--dry-run")

    expect(exitCode).toBe(0)
  })

  // 規格 Sources that are rejected
  it.each([
    ["PNG", () => blank(1900, 822).png().toBuffer(), "WebP"],
    ["高 800", () => webpOf(1900, 800, 150_000), "821 到 823"],
    ["高 824", () => webpOf(1900, 824, 150_000), "821 到 823"],
    ["寬 900", () => webpOf(900, 822, 150_000), "1024 到 2048"],
    ["寬 2100", () => webpOf(2100, 822, 150_000), "1024 到 2048"],
    ["250000 bytes", () => webpOf(1900, 822, 250_000), "204,800"],
    ["不是圖", async () => Buffer.from("not an image"), "WebP"],
  ])("%s 拒絕並說原因，不上傳、清單不變", async (_, makeSource, reason) => {
    await writeFile(join(root, "far.webp"), await makeSource())

    const { exitCode, text } = await run("import", "march-backgrounds", "7-far", "far.webp")

    expect(exitCode).not.toBe(0)
    expect(text).toContain(reason)
    expect(storage.puts).toEqual([])
    expect(await readFile(manifestPath(), "utf8")).toBe(EmptyManifest)
  })

  // 規格 Unknown key
  it.each(["7-sky", "99-far"])("鍵 %s 拒絕，--dry-run 只警告", async (key) => {
    await writeFile(join(root, "far.webp"), await webpOf(1900, 822, 150_000))
    const args = ["import", "march-backgrounds", key, "far.webp"]

    const rejected = await run(...args)
    expect(rejected.exitCode).not.toBe(0)
    expect(rejected.text).toContain(`march-backgrounds/${key}`)

    const warned = await run(...args, "--dry-run")
    expect(warned.exitCode).toBe(0)
    expect(warned.text).toContain(`march-backgrounds/${key}`)
    expect(storage.puts).toEqual([])
  })
})

// 規格 Missing report
it("missing 列出每個地點缺的層", async () => {
  await writeFile(
    join(root, "backend/content/world.json"),
    JSON.stringify({ places: [{ id: 1 }, { id: 2 }] }),
  )
  const entry = { file: "f", original: "o" }
  await writeFile(
    manifestPath(),
    JSON.stringify({
      baseUrl: "https://x",
      assets: { "march-backgrounds/1-far": entry, "march-backgrounds/1-mid": entry },
    }),
  )

  const { text } = await run("missing", "march-backgrounds")

  expect(text).toBe("march-backgrounds：有圖 2／應有 6\n  缺：1-ground、2-far、2-mid、2-ground")
})
