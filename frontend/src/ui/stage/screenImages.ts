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
// 角色頁沿用標題的登記證、木桌與木條，彈窗用旅館的羊皮紙
const characterArt = import.meta.glob<string>(
  [
    "../../assets/character/*.webp",
    "../../assets/title/card-sealed.webp",
    "../../assets/title/desk.webp",
    "../../assets/title/desk-edge.webp",
    "../../assets/inn/parchment.webp",
  ],
  { eager: true, import: "default" },
)
// 背包頁沿用角色頁的技能圓盤、旅館的羊皮紙（彈窗）與標題的紙紋（容量紙條、排序選單）
const bagArt = import.meta.glob<string>(
  [
    "../../assets/bag/*.webp",
    "../../assets/character/skill-disc-active.webp",
    "../../assets/inn/parchment.webp",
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

// 商店頁：商店街、七家店面與店長、菜單（道具圖示是內容圖，打開時才載）
export const shopImages = (): string[] => [...urlsOf(shopArt), ...urlsOf(sharedArt)]
