import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
  type GetObjectCommandOutput,
  type ListObjectsV2CommandOutput,
} from "@aws-sdk/client-s3"
import type { Credentials } from "./credentials.ts"
import { AssetError } from "./process.ts"
import type { Bucket, Storage, StoredObject } from "./storage.ts"

export type CommandSender = {
  send: (
    command:
      | DeleteObjectCommand
      | GetObjectCommand
      | HeadObjectCommand
      | ListObjectsV2Command
      | PutObjectCommand,
  ) => Promise<unknown>
}

const BucketNames: Record<Bucket, string> = { content: "ebo-content", originals: "ebo-originals" }

// 內容圖檔名帶雜湊、內容永不變，可以讓瀏覽器與 CDN 長期快取
const ContentCacheControl = "public, max-age=31536000, immutable"

const isNotFound = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  ((error as { name?: unknown }).name === "NotFound" ||
    (error as { $metadata?: { httpStatusCode?: unknown } }).$metadata?.httpStatusCode === 404)

const incompleteList = (prefix: string) => new AssetError(`R2 的 ${prefix} 列表沒有讀完整`)

export class R2Storage implements Storage {
  private readonly client: CommandSender

  constructor(client: CommandSender) {
    this.client = client
  }

  async exists(bucket: Bucket, key: string): Promise<boolean> {
    try {
      await this.client.send(new HeadObjectCommand({ Bucket: BucketNames[bucket], Key: key }))
      return true
    } catch (error) {
      if (isNotFound(error)) return false
      throw error
    }
  }

  async get(bucket: Bucket, key: string): Promise<Buffer | null> {
    try {
      const { Body } = (await this.client.send(
        new GetObjectCommand({ Bucket: BucketNames[bucket], Key: key }),
      )) as GetObjectCommandOutput
      return Body === undefined ? null : Buffer.from(await Body.transformToByteArray())
    } catch (error) {
      if (isNotFound(error)) return null
      throw error
    }
  }

  async put(bucket: Bucket, key: string, body: Buffer, contentType: string): Promise<void> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: BucketNames[bucket],
        Key: key,
        Body: body,
        ContentType: contentType,
        ...(bucket === "content" ? { CacheControl: ContentCacheControl } : {}),
      }),
    )
  }

  async list(bucket: Bucket, prefix: string): Promise<StoredObject[]> {
    const objects: StoredObject[] = []
    let continuationToken: string | undefined
    do {
      const page = (await this.client.send(
        new ListObjectsV2Command({
          Bucket: BucketNames[bucket],
          Prefix: prefix,
          ...(continuationToken === undefined ? {} : { ContinuationToken: continuationToken }),
        }),
      )) as ListObjectsV2CommandOutput
      for (const { Key, Size, LastModified } of page.Contents ?? []) {
        if (Key === undefined || Size === undefined || LastModified === undefined)
          throw incompleteList(prefix)
        objects.push({ key: Key, bytes: Size, lastModified: LastModified })
      }
      if (page.IsTruncated === undefined) throw incompleteList(prefix)
      continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined
      if (page.IsTruncated && continuationToken === undefined) throw incompleteList(prefix)
    } while (continuationToken !== undefined)
    return objects
  }

  async delete(bucket: Bucket, key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: BucketNames[bucket], Key: key }))
  }
}

export const createR2Storage = (credentials: Credentials): R2Storage =>
  new R2Storage(
    new S3Client({
      region: "auto",
      endpoint: credentials.endpoint,
      credentials: {
        accessKeyId: credentials.accessKeyId,
        secretAccessKey: credentials.secretAccessKey,
      },
    }),
  )
