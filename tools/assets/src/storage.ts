export type Bucket = "content" | "originals"

export type StoredObject = { key: string; bytes: number; lastModified: Date }

export interface Storage {
  exists(bucket: Bucket, key: string): Promise<boolean>
  // 不存在時回傳 null
  get(bucket: Bucket, key: string): Promise<Buffer | null>
  put(bucket: Bucket, key: string, body: Buffer, contentType: string): Promise<void>
  // 前綴底下的全部物件；讀不完整就丟出錯誤，不回傳一部分
  list(bucket: Bucket, prefix: string): Promise<StoredObject[]>
  delete(bucket: Bucket, key: string): Promise<void>
}
