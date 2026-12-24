import { describe, expect, it } from "vitest"
import { R2Storage, type CommandSender } from "./r2Storage.ts"

type Sent = { name: string; input: Record<string, unknown> }

const clientReturning = (respond: (sent: Sent) => unknown) => {
  const sent: Sent[] = []
  const client: CommandSender = {
    send: async (command) => {
      const record = {
        name: command.constructor.name,
        input: command.input as unknown as Record<string, unknown>,
      }
      sent.push(record)
      return respond(record)
    },
  }
  return { client, sent }
}

describe("R2Storage", () => {
  it("內容圖上傳到 ebo-content 並帶正確的 Content-Type 與 Cache-Control", async () => {
    const { client, sent } = clientReturning(() => ({}))

    await new R2Storage(client).put(
      "content",
      "items/a.0123456789ab.webp",
      Buffer.from("x"),
      "image/webp",
    )

    expect(sent[0]?.name).toBe("PutObjectCommand")
    expect(sent[0]?.input).toMatchObject({
      Bucket: "ebo-content",
      Key: "items/a.0123456789ab.webp",
      ContentType: "image/webp",
      CacheControl: "public, max-age=31536000, immutable",
    })
  })

  it("原檔上傳到 ebo-originals", async () => {
    const { client, sent } = clientReturning(() => ({}))

    await new R2Storage(client).put(
      "originals",
      "items/a.0123456789ab.png",
      Buffer.from("x"),
      "image/png",
    )

    expect(sent[0]?.input).toMatchObject({ Bucket: "ebo-originals", ContentType: "image/png" })
  })

  it("物件不存在（404）時 exists 回傳 false", async () => {
    const { client } = clientReturning(() => {
      throw Object.assign(new Error("NotFound"), {
        name: "NotFound",
        $metadata: { httpStatusCode: 404 },
      })
    })

    expect(await new R2Storage(client).exists("content", "x")).toBe(false)
  })

  it("物件存在時 exists 回傳 true", async () => {
    const { client, sent } = clientReturning(() => ({}))

    expect(await new R2Storage(client).exists("content", "x")).toBe(true)
    expect(sent[0]).toMatchObject({
      name: "HeadObjectCommand",
      input: { Bucket: "ebo-content", Key: "x" },
    })
  })

  it("讀回原檔的位元組", async () => {
    const { client, sent } = clientReturning(() => ({
      Body: { transformToByteArray: async () => new Uint8Array([1, 2, 3]) },
    }))

    expect(await new R2Storage(client).get("originals", "a.png")).toEqual(Buffer.from([1, 2, 3]))
    expect(sent[0]).toMatchObject({
      name: "GetObjectCommand",
      input: { Bucket: "ebo-originals", Key: "a.png" },
    })
  })

  it("要讀的物件不存在時 get 回傳 null，其他錯誤照樣丟出", async () => {
    const failing = (name: string, httpStatusCode: number) =>
      new R2Storage(
        clientReturning(() => {
          throw Object.assign(new Error(name), { name, $metadata: { httpStatusCode } })
        }).client,
      )

    expect(await failing("NoSuchKey", 404).get("originals", "a.png")).toBeNull()
    await expect(failing("Forbidden", 403).get("originals", "a.png")).rejects.toThrow("Forbidden")
  })

  it("其他錯誤（例如權限）照樣丟出，不當成不存在", async () => {
    const { client } = clientReturning(() => {
      throw Object.assign(new Error("Forbidden"), {
        name: "Forbidden",
        $metadata: { httpStatusCode: 403 },
      })
    })

    await expect(new R2Storage(client).exists("content", "x")).rejects.toThrow("Forbidden")
  })

  it("列出前綴底下的物件，分頁讀到最後一頁", async () => {
    const lastModified = new Date("2026-12-01T00:00:00Z")
    const { client, sent } = clientReturning(({ input }) =>
      input.ContinuationToken === undefined
        ? {
            Contents: [{ Key: "items/a.webp", Size: 10, LastModified: lastModified }],
            IsTruncated: true,
            NextContinuationToken: "第二頁",
          }
        : {
            Contents: [{ Key: "items/b.webp", Size: 20, LastModified: lastModified }],
            IsTruncated: false,
          },
    )

    expect(await new R2Storage(client).list("content", "items/")).toEqual([
      { key: "items/a.webp", bytes: 10, lastModified },
      { key: "items/b.webp", bytes: 20, lastModified },
    ])
    expect(sent.map(({ name }) => name)).toEqual(["ListObjectsV2Command", "ListObjectsV2Command"])
    expect(sent[0]?.input).toMatchObject({ Bucket: "ebo-content", Prefix: "items/" })
    expect(sent[1]?.input).toMatchObject({ Prefix: "items/", ContinuationToken: "第二頁" })
  })

  it.each([
    ["還有下一頁卻沒給接續的位置", { Contents: [], IsTruncated: true }],
    ["物件缺欄位", { Contents: [{ Key: "items/a.webp" }], IsTruncated: false }],
    ["沒說有沒有下一頁", {}],
  ])("列表不完整時丟出錯誤，不回傳一部分：%s", async (_, response) => {
    const { client } = clientReturning(() => response)

    await expect(new R2Storage(client).list("content", "items/")).rejects.toThrow("沒有讀完整")
  })

  it("刪除指定的物件", async () => {
    const { client, sent } = clientReturning(() => ({}))

    await new R2Storage(client).delete("content", "items/a.webp")

    expect(sent).toEqual([
      {
        name: "DeleteObjectCommand",
        input: { Bucket: "ebo-content", Key: "items/a.webp" },
      },
    ])
  })
})
