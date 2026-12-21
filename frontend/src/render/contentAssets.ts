import manifestJson from "../assets/content-manifest.json"
import battlefieldsPlaceholder from "../assets/placeholders/battlefields.svg"
import itemsPlaceholder from "../assets/placeholders/items.svg"
import jobBackgroundsPlaceholder from "../assets/placeholders/job-backgrounds.svg"
import jobIconsPlaceholder from "../assets/placeholders/job-icons.svg"
import jobScenesPlaceholder from "../assets/placeholders/job-scenes.svg"
import jobSealsPlaceholder from "../assets/placeholders/job-seals.svg"
import monstersPlaceholder from "../assets/placeholders/monsters.svg"
import portraitsPlaceholder from "../assets/placeholders/portraits.svg"
import roomBackgroundsPlaceholder from "../assets/placeholders/room-backgrounds.svg"
import roomBadgesPlaceholder from "../assets/placeholders/room-badges.svg"
import skillsPlaceholder from "../assets/placeholders/skills.svg"

// 內容圖（道具、怪物、技能、職業立繪與圖示、戰鬥背景、旅館房型徽章與背景、職業場景與背景與浮水印章）放在 R2，清單由 tools/assets 的 import 指令維護
export const ContentCategories = [
  "portraits",
  "job-icons",
  "skills",
  "items",
  "monsters",
  "battlefields",
  "room-badges",
  "room-backgrounds",
  "job-scenes",
  "job-backgrounds",
  "job-seals",
] as const

export type ContentCategory = (typeof ContentCategories)[number]

export type ContentAsset = { url: string; placeholder: boolean }

// 執行時用的清單：build 時 vite-plugins/slimContentManifest.ts 只留 file
export type ContentManifest = {
  baseUrl: string
  assets: Record<string, { file: string }>
}

// tools/assets 寫出的原檔格式（validateManifest 檢查用）
export type ContentManifestFile = {
  baseUrl: string
  assets: Record<string, { file: string; original: string; headY?: number }>
}

export const createContentAssets =
  (manifest: ContentManifest, placeholders: Record<ContentCategory, string>) =>
  (category: ContentCategory, key: string): ContentAsset => {
    const entry = manifest.assets[`${category}/${key}`]
    return entry === undefined
      ? { url: placeholders[category], placeholder: true }
      : { url: `${manifest.baseUrl}/${entry.file}`, placeholder: false }
  }

// 依序嘗試載入的網址：R2 的圖載入失敗時退回佔位圖
export const artCandidates = (asset: ContentAsset, placeholder: string): string[] =>
  asset.placeholder ? [asset.url] : [asset.url, placeholder]

// 依序嘗試每個網址，回傳第一個載入成功的結果；全部失敗回傳 null
export const loadFirst = async <T>(
  urls: readonly string[],
  load: (url: string) => Promise<T>,
): Promise<T | null> => {
  for (const url of urls) {
    try {
      return await load(url)
    } catch {
      continue
    }
  }
  return null
}

const isCategory = (text: string): text is ContentCategory =>
  (ContentCategories as readonly string[]).includes(text)

export const validateManifest = (manifest: ContentManifestFile): string[] => {
  const errors: string[] = []
  if (!/^https:\/\/[^/]+(\/.*[^/])?$/.test(manifest.baseUrl))
    errors.push(`baseUrl 要是 https 且結尾沒有斜線：${manifest.baseUrl}`)
  for (const [name, entry] of Object.entries(manifest.assets)) {
    const [category = "", ...rest] = name.split("/")
    const key = rest.join("/")
    if (!isCategory(category)) errors.push(`${name}：不認得的類別`)
    // 鍵限定小寫英數與連字號，放進正規表示式才不需要跳脫
    else if (!/^[a-z0-9-]+$/.test(key)) errors.push(`${name}：鍵只能用小寫英文、數字與連字號`)
    else if (!new RegExp(`^${name}\\.[0-9a-f]{12}\\.webp$`).test(entry.file))
      errors.push(`${name}：file 應為 ${name}.<12 位十六進位>.webp，實際是 ${entry.file}`)
    if (typeof entry.original !== "string") errors.push(`${name}：缺少 original`)
  }
  return errors
}

const placeholders: Record<ContentCategory, string> = {
  portraits: portraitsPlaceholder,
  "job-icons": jobIconsPlaceholder,
  skills: skillsPlaceholder,
  items: itemsPlaceholder,
  monsters: monstersPlaceholder,
  battlefields: battlefieldsPlaceholder,
  "room-badges": roomBadgesPlaceholder,
  "room-backgrounds": roomBackgroundsPlaceholder,
  "job-scenes": jobScenesPlaceholder,
  "job-backgrounds": jobBackgroundsPlaceholder,
  "job-seals": jobSealsPlaceholder,
}

export const contentAsset = createContentAssets(manifestJson as ContentManifest, placeholders)

// placeholder 可換成畫面自己的佔位圖（例如寵物用通用剪影），沒給時用該類的佔位圖
export const contentArtCandidates = (
  category: ContentCategory,
  key: string,
  placeholder: string = placeholders[category],
): string[] => {
  const asset = contentAsset(category, key)
  return artCandidates(
    asset.placeholder ? { url: placeholder, placeholder: true } : asset,
    placeholder,
  )
}

// 清單裡有沒有這張圖；每次查清單，不先存起來
export const hasContentArt = (category: ContentCategory, key: string): boolean =>
  !contentAsset(category, key).placeholder

// 清單裡某類已有圖的鍵（預先載入畫面會用到的內容圖時用）
export const contentArtKeys = (category: ContentCategory): string[] =>
  Object.keys((manifestJson as ContentManifest).assets)
    .filter((name) => name.startsWith(`${category}/`))
    .map((name) => name.slice(category.length + 1))
