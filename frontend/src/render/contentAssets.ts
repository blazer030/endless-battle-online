import genericJobSheet from "../assets/adventure/generic-job-battle-sprite.json"
import genericJobArt from "../assets/adventure/generic-job-battle-sprite.webp"
import genericMonsterSheet from "../assets/adventure/generic-monster-battle-sprite.json"
import genericMonsterArt from "../assets/adventure/generic-monster-battle-sprite.webp"
import manifestJson from "../assets/content-manifest.json"
import battlefieldsPlaceholder from "../assets/placeholders/battlefields.svg"
import itemsPlaceholder from "../assets/placeholders/items.svg"
import jobBackgroundsPlaceholder from "../assets/placeholders/job-backgrounds.svg"
import jobScenesPlaceholder from "../assets/placeholders/job-scenes.svg"
import jobSealsPlaceholder from "../assets/placeholders/job-seals.svg"
import monstersPlaceholder from "../assets/placeholders/monsters.svg"
import portraitsPlaceholder from "../assets/placeholders/portraits.svg"
import roomBackgroundsPlaceholder from "../assets/placeholders/room-backgrounds.svg"
import roomBadgesPlaceholder from "../assets/placeholders/room-badges.svg"
import skillsPlaceholder from "../assets/placeholders/skills.svg"
import type { SpriteSheet } from "../game/battleSprites"

// 內容圖（道具、怪物、技能、職業立繪、戰鬥背景、旅館房型徽章與背景、職業場景與背景與浮水印章、職業與怪物的多格戰鬥圖、行進背景）放在 R2，清單由 tools/assets 的 import 指令維護
export const ContentCategories = [
  "portraits",
  "skills",
  "items",
  "monsters",
  "battlefields",
  "room-badges",
  "room-backgrounds",
  "job-scenes",
  "job-backgrounds",
  "job-seals",
  "job-battle-sprites",
  "monster-battle-sprites",
  "march-backgrounds",
] as const

export type ContentCategory = (typeof ContentCategories)[number]

// 多格戰鬥圖有格子資料，從 battleSprite 取；行進背景三層一組、沒有佔位圖，從 marchLayers 取；
// 其他類別是單張圖，從 contentAsset 取
export type BattleSpriteCategory = "job-battle-sprites" | "monster-battle-sprites"
export type ContentImageCategory = Exclude<
  ContentCategory,
  BattleSpriteCategory | "march-backgrounds"
>

export type ContentAsset = { url: string; placeholder: boolean }

// 清單裡的格子資料：不會飄的沒有 hover
export type ManifestSprite = Omit<SpriteSheet, "hover"> & { readonly hover?: number }

// 執行時用的清單：build 時 vite-plugins/slimContentManifest.ts 只留 file 與 sprite
export type ContentManifest = {
  baseUrl: string
  assets: Record<string, { file: string; sprite?: ManifestSprite }>
}

// tools/assets 寫出的原檔格式（validateManifest 檢查用）
export type ContentManifestFile = {
  baseUrl: string
  assets: Record<
    string,
    { file: string; original: string; headY?: number; sprite?: ManifestSprite }
  >
}

// 清單裡那張圖的網址，沒有就是 null
export const contentUrlIn = (
  manifest: ContentManifest,
  category: ContentCategory,
  key: string,
): string | null => {
  const entry = manifest.assets[`${category}/${key}`]
  return entry === undefined ? null : `${manifest.baseUrl}/${entry.file}`
}

export const createContentAssets =
  (manifest: ContentManifest, placeholders: Record<ContentImageCategory, string>) =>
  (category: ContentImageCategory, key: string): ContentAsset => {
    const url = contentUrlIn(manifest, category, key)
    return url === null
      ? { url: placeholders[category], placeholder: true }
      : { url, placeholder: false }
  }

export type BattleSprite = SpriteSheet & { readonly url: string; readonly generic: boolean }

type GenericSprites = Record<BattleSpriteCategory, { url: string; sprite: ManifestSprite }>

const toGeneric = ({ url, sprite }: GenericSprites[BattleSpriteCategory]): BattleSprite => ({
  hover: 0,
  ...sprite,
  url,
  generic: true,
})

export const createBattleSprites =
  (manifest: ContentManifest, generics: GenericSprites) =>
  (category: BattleSpriteCategory, key: string): BattleSprite => {
    const entry = manifest.assets[`${category}/${key}`]
    return entry?.sprite === undefined
      ? toGeneric(generics[category])
      : {
          hover: 0,
          ...entry.sprite,
          url: `${manifest.baseUrl}/${entry.file}`,
          generic: false,
        }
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

const isPositiveInteger = (value: unknown) => Number.isInteger(value) && Number(value) > 0

// 職業 12 格排 6 欄，怪物 5 格一排
const spriteLayouts: Record<BattleSpriteCategory, { columns: number; frames: number }> = {
  "job-battle-sprites": { columns: 6, frames: 12 },
  "monster-battle-sprites": { columns: 5, frames: 5 },
}

const isSpriteCategory = (category: ContentCategory): category is BattleSpriteCategory =>
  category in spriteLayouts

const isPositiveNumber = (value: unknown) => typeof value === "number" && value > 0

// 每格一組左伸與右伸，至少一格跨過中線右邊
const isCompleteReach = (frameReach: unknown, frames: number) =>
  Array.isArray(frameReach) &&
  frameReach.length === frames &&
  frameReach.every(
    (pair) =>
      Array.isArray(pair) && pair.length === 2 && pair.every((value) => typeof value === "number"),
  ) &&
  frameReach.some(([, right]) => right > 0)

const isCompleteSprite = (category: BattleSpriteCategory, sprite: ManifestSprite | undefined) => {
  if (sprite === undefined) return false
  const { cellWidth, cellHeight, columns, frames, anchorY, hover, idleHeight, frameReach } = sprite
  const layout = spriteLayouts[category]
  return (
    isPositiveInteger(cellWidth) &&
    isPositiveInteger(cellHeight) &&
    columns === layout.columns &&
    frames === layout.frames &&
    isPositiveNumber(anchorY) &&
    anchorY <= 1 &&
    (hover === undefined || (typeof hover === "number" && hover >= 0)) &&
    isPositiveNumber(idleHeight) &&
    isCompleteReach(frameReach, frames) &&
    // 換成 frameReach 前的舊欄位，不該再出現
    !("rightReach" in sprite)
  )
}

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
    if (isCategory(category)) {
      if (isSpriteCategory(category)) {
        if (!isCompleteSprite(category, entry.sprite)) errors.push(`${name}：sprite 不完整`)
      } else if (entry.sprite !== undefined) errors.push(`${name}：這個類別不能有 sprite`)
    }
    if (typeof entry.original !== "string") errors.push(`${name}：缺少 original`)
  }
  return errors
}

const placeholders: Record<ContentImageCategory, string> = {
  portraits: portraitsPlaceholder,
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

// JSON 匯入的型別分不出成對的數字，清單與下面兩張通用圖都要轉型；
// 內容由 contentAssets.test.ts 用 validateManifest 的同一套規則檢查
export const contentManifest = manifestJson as unknown as ContentManifest

export const contentAsset = createContentAssets(contentManifest, placeholders)

const genericSprites: GenericSprites = {
  "job-battle-sprites": {
    url: genericJobArt,
    sprite: genericJobSheet as unknown as ManifestSprite,
  },
  "monster-battle-sprites": {
    url: genericMonsterArt,
    sprite: genericMonsterSheet as unknown as ManifestSprite,
  },
}

export const battleSprite = createBattleSprites(contentManifest, genericSprites)

// 戰鬥圖載入失敗時用的通用戰鬥圖
export const genericBattleSprite = (category: BattleSpriteCategory): BattleSprite =>
  toGeneric(genericSprites[category])

// placeholder 可換成畫面自己的佔位圖（例如寵物用通用剪影），沒給時用該類的佔位圖
export const contentArtCandidates = (
  category: ContentImageCategory,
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
export const hasContentArt = (category: ContentImageCategory, key: string): boolean =>
  !contentAsset(category, key).placeholder

// 清單裡某類已有圖的鍵（預先載入畫面會用到的內容圖時用）
export const contentArtKeys = (category: ContentImageCategory): string[] =>
  Object.keys(contentManifest.assets)
    .filter((name) => name.startsWith(`${category}/`))
    .map((name) => name.slice(category.length + 1))
