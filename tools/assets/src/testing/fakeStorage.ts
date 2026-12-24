import type { Bucket, Storage, StoredObject } from "../storage.ts"

// 假的儲存體：記住放了哪些物件，可以指定某個 bucket 上傳失敗
export class FakeStorage implements Storage {
  readonly objects = new Map<string, { body: Buffer; contentType: string }>()
  readonly puts: string[] = []
  failingBucket: Bucket | null = null
  readonly deletes: string[] = []
  // 沒指定的物件都是同一個舊時間
  readonly modified = new Map<string, Date>()
  // 列到這個前綴、刪到這個物件時失敗
  failingPrefix: string | null = null
  undeletableKey: string | null = null

  async exists(bucket: Bucket, key: string): Promise<boolean> {
    return this.objects.has(`${bucket}:${key}`)
  }

  async get(bucket: Bucket, key: string): Promise<Buffer | null> {
    return this.objects.get(`${bucket}:${key}`)?.body ?? null
  }

  async put(bucket: Bucket, key: string, body: Buffer, contentType: string): Promise<void> {
    if (this.failingBucket === bucket) throw new Error(`上傳到 ${bucket} 失敗`)
    this.puts.push(`${bucket}:${key}`)
    this.objects.set(`${bucket}:${key}`, { body, contentType })
  }

  async list(bucket: Bucket, prefix: string): Promise<StoredObject[]> {
    if (this.failingPrefix === prefix) throw new Error(`列出 ${prefix} 失敗`)
    return [...this.objects]
      .filter(([name]) => name.startsWith(`${bucket}:${prefix}`))
      .map(([name, { body }]) => ({
        key: name.slice(bucket.length + 1),
        bytes: body.length,
        lastModified: this.modified.get(name) ?? new Date("2026-12-01T08:30:00Z"),
      }))
  }

  async delete(bucket: Bucket, key: string): Promise<void> {
    if (this.undeletableKey === key) throw new Error(`刪除 ${key} 被拒絕`)
    this.deletes.push(`${bucket}:${key}`)
    this.objects.delete(`${bucket}:${key}`)
  }
}
