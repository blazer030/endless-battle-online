import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { readManifest } from "./manifest.ts"
import { MarchLayerNames } from "./marchBackground.ts"
import { AssetError, Categories, type Category } from "./process.ts"

type Identified = { id: string | number; parentId?: string | null }

const readEntries = async (
  contentDirectory: string,
  file: string,
  property: string,
): Promise<Identified[]> => {
  const path = join(contentDirectory, file)
  const parsed = JSON.parse(await readFile(path, "utf8").catch(() => "{}")) as Record<
    string,
    unknown
  >
  const list = parsed[property]
  if (!Array.isArray(list)) throw new AssetError(`${path} 沒有 ${property} 陣列`)
  return list as Identified[]
}

const readList = async (contentDirectory: string, file: string, property: string) =>
  (await readEntries(contentDirectory, file, property)).map((entry) => String(entry.id))

// 每一類應該有圖的鍵，從 backend/content 推出來
export const expectedKeys = async (
  contentDirectory: string,
): Promise<Record<Category, string[]>> => {
  const jobEntries = await readEntries(contentDirectory, "jobs.json", "jobs")
  const jobs = jobEntries.map((entry) => String(entry.id))
  const rooms = await readList(contentDirectory, "inn.json", "rooms")
  const jobsBySex = jobs.flatMap((id) => [`${id}-male`, `${id}-female`])
  const monsters = await readList(contentDirectory, "monsters.json", "monsters")
  const places = await readList(contentDirectory, "world.json", "places")
  return {
    portraits: jobsBySex,
    skills: await readList(contentDirectory, "skills.json", "skills"),
    items: await readList(contentDirectory, "items.json", "items"),
    monsters,
    battlefields: places,
    "room-badges": rooms,
    "room-backgrounds": rooms,
    "job-scenes": jobs,
    "job-backgrounds": jobs,
    // 浮水印章只有一階職業；二階沿 parentId 用一階的章
    "job-seals": jobEntries
      .filter((entry) => entry.parentId == null)
      .map((entry) => String(entry.id)),
    "job-battle-sprites": jobsBySex,
    "monster-battle-sprites": monsters,
    "march-backgrounds": places.flatMap((id) => MarchLayerNames.map((layer) => `${id}-${layer}`)),
  }
}

export const missingReport = async (
  contentDirectory: string,
  manifestPath: string,
  categories: readonly Category[] = Categories,
): Promise<string[]> => {
  const expected = await expectedKeys(contentDirectory)
  const present = Object.keys((await readManifest(manifestPath)).assets)
  return categories.flatMap((category) => {
    const keys = expected[category]
    const prefix = `${category}/`
    const presentKeys = new Set(
      present.filter((name) => name.startsWith(prefix)).map((name) => name.slice(prefix.length)),
    )
    const missing = keys.filter((key) => !presentKeys.has(key))
    // 清單有、內容沒有：多半是匯入時打錯鍵
    const expectedSet = new Set(keys)
    const extra = [...presentKeys].filter((key) => !expectedSet.has(key))
    return [
      `${category}：有圖 ${keys.length - missing.length}／應有 ${keys.length}`,
      ...(missing.length === 0 ? [] : [`  缺：${missing.join("、")}`]),
      ...(extra.length === 0 ? [] : [`  多：${extra.join("、")}`]),
    ]
  })
}
