import { readManifest, type Manifest } from "./manifest.ts"
import { AssetError, Categories, type Category } from "./process.ts"
import type { Storage, StoredObject } from "./storage.ts"

// 匯入先上傳、後寫清單，這段時間內上傳的可能只是還沒寫進清單
export const RecentUploadMilliseconds = 60 * 60 * 1_000

// 清單沒有指到的內容圖
export const unreferencedObjects = (
  objects: readonly StoredObject[],
  manifest: Manifest,
): StoredObject[] => {
  const referenced = new Set(Object.values(manifest.assets).map(({ file }) => file))
  return objects.filter(({ key }) => !referenced.has(key))
}

// 有一筆缺檔名就不能比對：它指到的圖會被當成沒人用
const readCompleteManifest = async (path: string): Promise<Manifest> => {
  const manifest = await readManifest(path)
  for (const [name, { file }] of Object.entries(manifest.assets))
    if (typeof file !== "string" || file.trim() === "")
      throw new AssetError(`清單的 ${name} 沒有 file`)
  return manifest
}

const hasImageOf = (manifest: Manifest, category: Category): boolean =>
  Object.keys(manifest.assets).some((name) => name.startsWith(`${category}/`))

// 任何一類列不完整就整個失敗
export const listUnreferenced = async (
  storage: Storage,
  manifestPath: string,
  only: Category | undefined,
  now: Date,
): Promise<{ objects: StoredObject[]; recentCount: number }> => {
  const before = await readCompleteManifest(manifestPath)
  const categories =
    only === undefined ? Categories.filter((category) => hasImageOf(before, category)) : [only]
  if (categories.length === 0) throw new AssetError("清單裡沒有任何圖")
  const objects: StoredObject[] = []
  for (const category of categories)
    objects.push(...(await storage.list("content", `${category}/`)))
  // 列完再讀一次清單：列表途中別人剛匯入的圖才不會被當成沒人用
  const after = await readCompleteManifest(manifestPath)
  // 清單裡一張都沒有的類別，列到的全部都會變成候選，多半是清單不對；途中被換掉也算
  const emptied = categories.filter((category) => !hasImageOf(after, category))
  if (emptied.length > 0) throw new AssetError(`清單裡沒有 ${emptied.join("、")} 的圖`)
  const unreferenced = unreferencedObjects(objects, after)
  const old = unreferenced.filter(
    ({ lastModified }) => now.getTime() - lastModified.getTime() >= RecentUploadMilliseconds,
  )
  return { objects: old, recentCount: unreferenced.length - old.length }
}

// 一個一個刪，失敗就停下
export const deleteObjects = async (
  storage: Storage,
  objects: readonly StoredObject[],
): Promise<void> => {
  for (const [index, { key }] of objects.entries())
    try {
      await storage.delete("content", key)
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      throw new AssetError(
        `已刪除 ${index} 個，刪 ${key} 時失敗：${reason}（bucket 有鎖定規則時 R2 不讓刪）`,
      )
    }
}
