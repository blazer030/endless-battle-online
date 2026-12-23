export type Bucket = "content" | "originals"

export interface Storage {
  exists(bucket: Bucket, key: string): Promise<boolean>
  // 不存在時回傳 null
  get(bucket: Bucket, key: string): Promise<Buffer | null>
  put(bucket: Bucket, key: string, body: Buffer, contentType: string): Promise<void>
}
