import { HonourMedalKeys } from "../../game/companions"
import { MedalKeys } from "../../game/honour"
import type { TimeOfDay } from "../../game/timeOfDay"
import { contentArtCandidates, contentArtKeys } from "../../render/contentAssets"

// 各畫面用到的設計素材（含 CSS 背景）與內容圖網址，給 preloadImages 預先載入
const urlsOf = (modules: Record<string, string>) => Object.values(modules)

const townArt = import.meta.glob<string>("../../assets/town/*.webp", {
  eager: true,
  import: "default",
})
const shopArt = import.meta.glob<string>("../../assets/shop/*.webp", {
  eager: true,
  import: "default",
})
const forgeArt = import.meta.glob<string>("../../assets/forge/*.webp", {
  eager: true,
  import: "default",
})
const innArt = import.meta.glob<string>("../../assets/inn/*.webp", {
  eager: true,
  import: "default",
})
const companionsArt = import.meta.glob<string>("../../assets/companions/*.webp", {
  eager: true,
  import: "default",
})
const honourArt = import.meta.glob<string>("../../assets/honour/*.webp", {
  eager: true,
  import: "default",
})
const missionsArt = import.meta.glob<string>(
  ["../../assets/missions/*.webp", "../../assets/title/desk-edge.webp"],
  { eager: true, import: "default" },
)
// 勳章所沿用標題的榮譽廳、莉瑟、僱用中紙條，以及同伴的分區銘牌
const honourSharedArt = import.meta.glob<string>(
  [
    "../../assets/title/hall.webp",
    "../../assets/title/clerk.webp",
    "../../assets/title/book-page.webp",
    "../../assets/companions/name-plate.webp",
  ],
  { eager: true, import: "default" },
)
// 角色頁沿用標題的登記證、木桌與木條；彈窗用證書紙（升級、習得、轉職成功）與正式紙（失敗、登出確認）
const characterArt = import.meta.glob<string>(
  [
    "../../assets/character/*.webp",
    "../../assets/title/card-sealed.webp",
    "../../assets/title/desk.webp",
    "../../assets/title/desk-edge.webp",
    "../../assets/inn/parchment-certificate.webp",
    "../../assets/inn/parchment-formal.webp",
  ],
  { eager: true, import: "default" },
)
// 背包頁沿用角色頁的技能圓盤、正式紙（彈窗）與標題的紙紋（容量紙條、排序選單）
const bagArt = import.meta.glob<string>(
  [
    "../../assets/bag/*.webp",
    "../../assets/character/skill-disc-active.webp",
    "../../assets/inn/parchment-formal.webp",
    "../../assets/title/book-page.webp",
  ],
  { eager: true, import: "default" },
)
// 紅印章、對話框：旅館與同伴共用（錢袋在城鎮資料夾，進城時已載）
const sharedArt = import.meta.glob<string>(
  ["../../assets/title/seal.webp", "../../assets/title/bubble.webp"],
  { eager: true, import: "default" },
)

const firstArt = (category: Parameters<typeof contentArtKeys>[0], keys: readonly string[]) =>
  keys.flatMap((key) => contentArtCandidates(category, key).slice(0, 1))

// 城鎮：只載目前時段的全景，其他三張用不到
export const townImages = (time: TimeOfDay): string[] =>
  Object.entries(townArt)
    .filter(([path]) => !path.includes("/panorama-") || path.endsWith(`/panorama-${time}.webp`))
    .map(([, url]) => url)

export const innImages = (): string[] => [
  ...urlsOf(innArt),
  ...urlsOf(sharedArt),
  ...firstArt("room-backgrounds", contentArtKeys("room-backgrounds")),
  ...firstArt("room-badges", contentArtKeys("room-badges")),
]

// 勳章所兌換的兩枚勳章畫在傭兵所的名冊便條上
export const companionsImages = (): string[] => [
  ...urlsOf(companionsArt),
  ...urlsOf(innArt).filter((url) => /(parchment|pin|close|counter-|door-plate)/.test(url)),
  ...urlsOf(sharedArt),
  ...firstArt("items", HonourMedalKeys),
]

// 勳章所：櫃檯、陳列板、羊皮紙與五枚勳章（道具佔位圖是很小的 SVG，不預載）
export const honourImages = (): string[] => [
  ...urlsOf(honourArt),
  ...urlsOf(honourSharedArt),
  ...urlsOf(innArt).filter((url) => /(parchment|pin|close|counter-)/.test(url)),
  ...urlsOf(sharedArt),
  ...firstArt("items", MedalKeys),
]

// 任務板：公會內牆、佈告欄、紅圖釘；單子紙、黃銅圖釘、關閉、櫃檯沿用旅館，木條、重置紙條、莉瑟沿用標題
export const missionsImages = (): string[] => [
  ...urlsOf(missionsArt),
  ...urlsOf(innArt).filter((url) => /(parchment|pin|close|counter-wood)/.test(url)),
  ...urlsOf(honourSharedArt).filter((url) => /(clerk|book-page)/.test(url)),
  ...urlsOf(sharedArt),
]

// 角色頁（立繪、職業圖示是內容圖，打開時才載）
export const characterImages = (): string[] => [...urlsOf(characterArt), ...urlsOf(sharedArt)]

// 背包頁（道具、技能圖示是內容圖，打開時才載）
export const bagImages = (): string[] => [...urlsOf(bagArt), ...urlsOf(sharedArt)]

// 店列表看得到的：商店街、七家店面與店長
const isShopListArt = (path: string) => /\/(street|shop-\d|keeper-\d)\.webp$/.test(path)
// 店裡沿用的：書籤與翻開的紙頁（標題）、櫃檯木台與分類圖示（背包）、櫃檯後緣與關閉鈕（旅館）
const shopInteriorSharedArt = import.meta.glob<string>(
  [
    "../../assets/title/bookmark-*.webp",
    "../../assets/title/book-page.webp",
    "../../assets/bag/tray-wood.webp",
    "../../assets/bag/icon-*.webp",
    "../../assets/inn/counter-edge.webp",
    "../../assets/inn/close.webp",
  ],
  { eager: true, import: "default" },
)

// 商店：城鎮只預載店列表（道具圖示是內容圖，翻開時才載）
export const shopListImages = (): string[] =>
  Object.entries(shopArt)
    .filter(([path]) => isShopListArt(path))
    .map(([, url]) => url)

// 打開商店街時才載店裡的：菜單封面與內頁、皮扣帶、商品框，與沿用的櫃檯、書籤
export const shopInteriorImages = (): string[] => [
  ...Object.entries(shopArt)
    .filter(([path]) => !isShopListArt(path))
    .map(([, url]) => url),
  ...urlsOf(shopInteriorSharedArt),
  ...urlsOf(sharedArt),
]

// 鐵舖：工坊、鐵匠、三本帳簿封面；櫃檯、木條沿用背包與旅館，翻開的內側、紙頁、書籤沿用商店與標題
// （道具、魔石、精鍊石是內容圖，翻開時才載）
const forgeSharedArt = import.meta.glob<string>(
  [
    "../../assets/shop/menu-inside.webp",
    "../../assets/title/bookmark-*.webp",
    "../../assets/title/book-page.webp",
    "../../assets/bag/tray-wood.webp",
    "../../assets/bag/icon-*.webp",
    "../../assets/inn/counter-edge.webp",
    "../../assets/inn/close.webp",
  ],
  { eager: true, import: "default" },
)

export const forgeImages = (): string[] => [
  ...urlsOf(forgeArt),
  ...urlsOf(forgeSharedArt),
  ...urlsOf(sharedArt),
]

// 冒險頁：主角與怪物示意圖、地圖、木桌、地圖分頁、小地區卡、緞帶、齒輪、關閉；
// 沿用的羊皮紙（設定與技能欄位）、字條（離線摘要）、印章底盤、資訊框、寵物剪影
// （戰鬥背景是內容圖，舞台顯示時才載）
const adventureArt = import.meta.glob<string>("../../assets/adventure/*.webp", {
  eager: true,
  import: "default",
})
const adventureSharedArt = import.meta.glob<string>(
  [
    "../../assets/character/sheet-top.webp",
    "../../assets/character/sheet.webp",
    "../../assets/character/skill-disc-active.webp",
    "../../assets/character/skill-disc-passive.webp",
    "../../assets/character/info-frame.webp",
    "../../assets/title/note.webp",
    "../../assets/companions/pet-silhouette.webp",
  ],
  { eager: true, import: "default" },
)

export const adventureImages = (): string[] => [
  ...urlsOf(adventureArt),
  ...urlsOf(adventureSharedArt),
  ...urlsOf(sharedArt),
]

// 神殿：聖堂內景、祭司、星紋紙、朱印、羽毛筆；確認與完成彈窗的正式紙、證書紙沿用旅館
const templeArt = import.meta.glob<string>(
  [
    "../../assets/temple/*.webp",
    "../../assets/inn/parchment-formal.webp",
    "../../assets/inn/parchment-certificate.webp",
  ],
  { eager: true, import: "default" },
)

export const templeImages = (): string[] => [...urlsOf(templeArt), ...urlsOf(sharedArt)]
