import { expect, test } from "vitest"
import {
  adventureImages,
  bagImages,
  companionsImages,
  forgeImages,
  honourImages,
  innImages,
  missionsImages,
  templeImages,
  shopInteriorImages,
  shopListImages,
  characterImages,
  townImages,
} from "./screenImages"

// 城鎮只預載目前時段的全景（四張都載太浪費）
test("TownImages_OnlyTheCurrentPanorama", () => {
  const panoramas = townImages("dusk").filter((url) => url.includes("panorama-"))

  expect(panoramas).toHaveLength(1)
  expect(panoramas[0]).toContain("panorama-dusk")
  expect(townImages("dusk").some((url) => url.includes("purse"))).toBe(true)
})

// 旅館的房型圖、傭兵所的兩枚勳章是內容圖，也一起預載
test("InnerPageImages_IncludeContentArt", () => {
  expect(innImages().some((url) => url.includes("room-backgrounds/apprentice-loft"))).toBe(true)
  expect(companionsImages().some((url) => url.includes("items/item-1304"))).toBe(true)
  expect(companionsImages().some((url) => url.includes("stall-gate"))).toBe(true)
})

// 勳章所：設計素材（陳列板、吊牌、勳章盒、莉瑟）與五枚勳章
test("HonourImages_IncludeArtAndTheFiveMedals", () => {
  const urls = honourImages()

  for (const name of ["rack-frame", "tag", "medal-case", "clerk", "hall", "parchment"]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
  for (const medal of ["item-1304", "item-1305", "item-1306", "item-1307", "item-2222"]) {
    expect(urls.some((url) => url.includes(`items/${medal}`))).toBe(true)
  }
})

// 任務板：公會內牆、佈告欄木框與軟木、紅圖釘、單子紙、莉瑟
test("MissionsImages_IncludeTheBoardArt", () => {
  const urls = missionsImages()

  for (const name of [
    "guild-wall",
    "board-frame",
    "cork",
    "pin-red",
    "parchment",
    "clerk",
    "seal",
  ]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
})

// 角色頁：裝備間、手帳、索引籤、技能圓框與菱形，加上沿用的登記證、木桌、紅印章與彈窗紙（證書紙、正式紙）
test("CharacterImages_IncludeTheRoomArt", () => {
  const urls = characterImages()

  for (const name of [
    "room",
    "journal",
    "tab",
    "skill-disc-active",
    "level-pip-lit",
    "card-sealed",
    "desk-edge",
    "seal",
    "parchment-certificate",
    "parchment-formal",
  ]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
})

test("BagImages_IncludeTheBagArtAndSharedPieces", () => {
  const urls = bagImages()

  for (const name of [
    "armory",
    "tray-wood",
    "tag",
    "icon-weapon",
    "icon-key",
    "socket-empty",
    "gem-white",
    "seal",
    "skill-disc-active",
    "parchment-formal",
    "book-page",
  ]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
})

// 商店：城鎮只預載店列表（商店街、七家店面與店長），菜單等店裡的圖打開商店街才載
test("ShopListImages_OnlyWhatTheListShows", () => {
  const urls = shopListImages()

  for (const name of ["street", "shop-1", "shop-7", "keeper-1", "keeper-7"]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
  for (const name of ["menu-cover", "menu-inside", "strap", "item-frame"]) {
    expect(urls.some((url) => url.includes(name))).toBe(false)
  }
})

test("ShopInteriorImages_IncludeTheMenuAndCounter", () => {
  const urls = shopInteriorImages()

  for (const name of [
    "menu-cover",
    "menu-inside",
    "strap",
    "item-frame",
    "bookmark-warrior",
    "book-page",
    "tray-wood",
    "counter-edge",
    "icon-weapon",
    "bubble",
    "seal",
  ]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
  expect(urls.some((url) => url.includes("keeper-1"))).toBe(false)
})

// 鐵舖：工坊、鐵匠、三本帳簿封面，與沿用的帳簿內側、紙頁、櫃檯、木條
test("ForgeImages_IncludeTheWorkshopSmithAndLedgers", () => {
  const urls = forgeImages()

  for (const name of [
    "workshop",
    "smith",
    "ledger-refine",
    "ledger-socket",
    "ledger-synthesis",
    "menu-inside",
    "book-page",
    "tray-wood",
    "counter-edge",
    "bubble",
  ]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
})

test("AdventureImages_IncludeTheFiguresAndTheMap", () => {
  const urls = adventureImages()

  for (const name of ["adventure/hero", "adventure/monster", "adventure/world-map"]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
})

// 神殿：聖堂內景、祭司、星紋紙、朱印、羽毛筆；彈窗的正式紙與證書紙、對話框沿用旅館與標題
test("TempleImages_IncludeTheOathArt", () => {
  const urls = templeImages()

  for (const name of [
    "interior",
    "priest",
    "oath-paper",
    "stamp",
    "quill",
    "parchment-formal",
    "parchment-certificate",
    "bubble",
  ]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
})
