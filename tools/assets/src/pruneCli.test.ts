import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { beforeEach, describe, expect, it } from "vitest"
import { runCli } from "./cli.ts"
import { FakeStorage } from "./testing/fakeStorage.ts"

let root: string
let storage: FakeStorage
const manifestPath = () => join(root, "frontend/src/assets/content-manifest.json")

const Assets = {
  "items/item-1": { file: "items/item-1.bbbbbbbbbbbb.webp", original: "items/item-1.cc.png" },
  "monsters/monster-1": {
    file: "monsters/monster-1.dd.webp",
    original: "monsters/monster-1.ee.png",
  },
}

const writeAssets = (assets: unknown) =>
  writeFile(manifestPath(), JSON.stringify({ baseUrl: "https://assets.test", assets }))

const run = async (...args: string[]) => {
  const lines: string[] = []
  const exitCode = await runCli(
    ["prune", ...args],
    { log: (line) => lines.push(line), error: (line) => lines.push(line) },
    {
      repositoryRoot: root,
      workingDirectory: root,
      createStorage: () => storage,
      now: () => new Date("2026-12-02T12:00:00Z"),
    },
  )
  return { exitCode, text: lines.join("\n") }
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "ebo-prune-"))
  await mkdir(join(root, "frontend/src/assets"), { recursive: true })
  await writeAssets(Assets)
  await writeFile(
    join(root, ".env.r2"),
    "R2_ENDPOINT=https://e\nR2_ACCESS_KEY_ID=id\nR2_SECRET_ACCESS_KEY=secret\n",
  )
  storage = new FakeStorage()
  for (const [key, bytes] of [
    ["content:items/item-1.aaaaaaaaaaaa.webp", 1_500],
    ["content:items/item-1.bbbbbbbbbbbb.webp", 10],
    ["content:monsters/monster-1.00.webp", 2_000],
    ["content:monsters/monster-1.dd.webp", 10],
    ["content:other/logo.webp", 10],
    ["originals:items/item-1.old.png", 10],
  ] as const)
    storage.objects.set(key, { body: Buffer.alloc(bytes), contentType: "image/webp" })
})

describe("prune", () => {
  it("預設只列出沒被清單指到的內容圖與總數，不刪除", async () => {
    const { exitCode, text } = await run()

    expect(exitCode).toBe(0)
    expect(text).toContain("items/item-1.aaaaaaaaaaaa.webp  1,500 bytes  2026-12-01T08:30:00.000Z")
    expect(text).toContain("monsters/monster-1.00.webp  2,000 bytes")
    expect(text).toContain("共 2 個、3,500 bytes")
    for (const kept of ["bbbbbbbbbbbb", "monster-1.dd", "other/logo", ".old.png"])
      expect(text).not.toContain(kept)
    expect(storage.deletes).toEqual([])
  })

  it("給類別就只看那一類", async () => {
    const { exitCode, text } = await run("items")

    expect(exitCode).toBe(0)
    expect(text).toContain("items/item-1.aaaaaaaaaaaa.webp")
    expect(text).not.toContain("monsters/")
  })

  it("加 --delete 才刪，只刪候選", async () => {
    const { exitCode, text } = await run("--delete")

    expect(exitCode).toBe(0)
    expect(storage.deletes).toEqual([
      "content:items/item-1.aaaaaaaaaaaa.webp",
      "content:monsters/monster-1.00.webp",
    ])
    expect(text).toContain("已刪除 2 個")
  })

  it.each([
    ["多給參數", ["items", "monsters", "--delete"], "用法"],
    ["打錯選項", ["--delete", "--dry-run"], "不認得的選項：--dry-run"],
    ["類別不認得", ["other", "--delete"], "不認得的類別：other"],
    ["清單裡沒有那一類的圖", ["skills", "--delete"], "清單裡沒有 skills 的圖"],
  ])("指令不對時不刪除：%s", async (_, args, message) => {
    storage.objects.set("content:skills/skill-1.aa.webp", {
      body: Buffer.alloc(1),
      contentType: "image/webp",
    })

    const { exitCode, text } = await run(...args)

    expect(exitCode).not.toBe(0)
    expect(text).toContain(message)
    expect(storage.deletes).toEqual([])
  })

  it.each([
    ["不是 JSON", "<<<<<<< HEAD"],
    ["沒有 assets", '{"baseUrl": "https://assets.test"}'],
    ["空的", '{"baseUrl": "https://assets.test", "assets": {}}'],
    ["有一筆沒有 file", '{"assets": {"items/item-1": {"original": "items/item-1.cc.png"}}}'],
    ["有一筆的 file 是空字串", '{"assets": {"items/item-1": {"file": ""}}}'],
    ["有一筆的 file 只有空白", '{"assets": {"items/item-1": {"file": "  "}}}'],
  ])("清單讀不完整時不刪除：%s", async (_, text) => {
    await writeFile(manifestPath(), text)

    expect((await run("--delete")).exitCode).not.toBe(0)
    expect(storage.deletes).toEqual([])
  })

  it("找不到清單時不刪除", async () => {
    await rm(manifestPath())

    expect((await run("--delete")).exitCode).not.toBe(0)
    expect(storage.deletes).toEqual([])
  })

  it("有一類列不出來時一個都不刪", async () => {
    storage.failingPrefix = "monsters/"

    const { exitCode, text } = await run("--delete")

    expect(exitCode).not.toBe(0)
    expect(text).toContain("列出 monsters/ 失敗")
    expect(storage.deletes).toEqual([])
  })

  it("列表途中剛匯入的圖不算候選", async () => {
    const list = storage.list.bind(storage)
    storage.list = async (bucket, prefix) => {
      const objects = await list(bucket, prefix)
      if (prefix === "items/")
        await writeAssets({
          ...Assets,
          "items/item-1": {
            file: "items/item-1.aaaaaaaaaaaa.webp",
            original: "items/item-1.x.png",
          },
        })
      return objects
    }

    expect((await run("items")).text).not.toContain("aaaaaaaaaaaa")
  })

  it("刪到一半失敗就停下，寫出已經刪了幾個", async () => {
    storage.undeletableKey = "monsters/monster-1.00.webp"

    const { exitCode, text } = await run("--delete")

    expect(exitCode).not.toBe(0)
    expect(text).toContain("已刪除 1 個，刪 monsters/monster-1.00.webp 時失敗")
    expect(text).toContain("被拒絕")
  })

  it.each([
    ["變成空的", {}],
    ["少了列過的一類", { "items/item-1": Assets["items/item-1"] }],
  ])("列表途中清單%s時不刪除", async (_, assets) => {
    const list = storage.list.bind(storage)
    storage.list = async (bucket, prefix) => {
      await writeAssets(assets)
      return list(bucket, prefix)
    }

    const { exitCode, text } = await run("--delete")

    expect(exitCode).not.toBe(0)
    expect(text).toContain("monsters 的圖")
    expect(storage.deletes).toEqual([])
  })

  // 匯入先上傳、後寫清單，中間那段時間新圖還沒被清單指到
  it("一小時內上傳的不算候選，另外寫略過幾個", async () => {
    storage.modified.set("content:items/item-1.aaaaaaaaaaaa.webp", new Date("2026-12-02T11:00:01Z"))
    storage.modified.set("content:monsters/monster-1.00.webp", new Date("2026-12-02T11:00:00Z"))

    const { text } = await run("--delete")

    expect(storage.deletes).toEqual(["content:monsters/monster-1.00.webp"])
    expect(text).not.toContain("aaaaaaaaaaaa")
    expect(text).toContain("共 1 個、2,000 bytes")
    expect(text).toContain("略過 1 個剛上傳的")
  })
})
