import { readManifest, writeManifest, type ManifestEntry } from "./manifest.ts"
import { AssetError, type SpriteCategory } from "./process.ts"
import { remeasureSheet, type SpriteData } from "./spriteSheet.ts"
import type { Storage } from "./storage.ts"

export type RemeasureRequest = {
  category: SpriteCategory
  // 沒給時處理整個類別
  key?: string
  storage: Storage
  manifestPath: string
  dryRun: boolean
}

export type Remeasured = { name: string; sprite: SpriteData }

const remeasureOne = async (
  name: string,
  entry: ManifestEntry | undefined,
  storage: Storage,
): Promise<Remeasured & { entry: ManifestEntry }> => {
  if (entry?.sprite === undefined) throw new AssetError(`清單裡沒有 ${name}`)
  try {
    const original = await storage.get("originals", entry.original)
    if (original === null) throw new AssetError(`讀不到原檔 ${entry.original}`)
    const sprite = await remeasureSheet(original, entry.sprite)
    return { name, sprite, entry: { ...entry, sprite } }
  } catch (error) {
    // 整批裡是哪一筆出錯要看得出來
    const reason = error instanceof Error ? error.message : String(error)
    throw new AssetError(`${name} 重量失敗：${reason}`)
  }
}

// 從 originals 讀回排好版的原檔重量，只改清單的 sprite，不上傳；全部量完才寫，任何一筆失敗清單都不變
export const remeasureAssets = async (request: RemeasureRequest): Promise<Remeasured[]> => {
  const manifest = await readManifest(request.manifestPath)
  const prefix = `${request.category}/`
  const names =
    request.key === undefined
      ? Object.keys(manifest.assets).filter((name) => name.startsWith(prefix))
      : [`${prefix}${request.key}`]
  const measured = []
  for (const name of names)
    measured.push(await remeasureOne(name, manifest.assets[name], request.storage))
  if (!request.dryRun) {
    for (const { name, entry } of measured) manifest.assets[name] = entry
    await writeManifest(request.manifestPath, manifest)
  }
  return measured
}
