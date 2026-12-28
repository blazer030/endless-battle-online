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
  shopImages,
  shopInsideImages,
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
  for (const name of ["lobby", "innkeeper", "room-backgrounds/apprentice-loft"])
    expect(innImages().some((url) => url.includes(name))).toBe(true)
  expect(innImages().some((url) => url.includes("parchment"))).toBe(false)
  expect(companionsImages().some((url) => url.includes("items/item-1304"))).toBe(true)
  expect(companionsImages().some((url) => url.includes("stall-gate"))).toBe(true)
})

// 勳章所：設計素材（陳列板、吊牌、勳章盒、莉瑟）與五枚勳章
test("HonourImages_IncludeArtAndTheFiveMedals", () => {
  const urls = honourImages()

  for (const name of ["honour/hall", "clerk"]) {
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

test("CharacterImages_AreTheBackgroundOfTheJob", () => {
  const urls = characterImages("job-6")

  expect(urls).toHaveLength(1)
  expect(urls[0]).toContain("job-backgrounds/job-6")
})

// 背包：房間、分類圖示與空孔；舊版的彈窗紙不用了
test("BagImages_OnlyWhatTheScreenShows", () => {
  const urls = bagImages()

  for (const name of ["armory", "icon-weapon", "icon-key", "socket-empty"]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
  expect(urls.some((url) => /parchment|book-page|seal/.test(url))).toBe(false)
})

// 商店：街景、七張店卡與店長；店內的大圖另外載
test("ShopImages_IncludeTheStreetCardsAndKeepersButNotTheInsides", () => {
  const urls = shopImages()

  for (const name of ["street", "shop-1-card", "shop-7-card", "keeper-1", "keeper-7"]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
  expect(urls.some((url) => /shop-\d\./.test(url))).toBe(false)
})

test("ShopInsideImages_AreTheSevenInsides", () => {
  const urls = shopInsideImages()

  expect(urls).toHaveLength(7)
  expect(urls.every((url) => /shop-\d\./.test(url))).toBe(true)
})

test("ForgeImages_IncludeTheWorkshopAndTheSmith", () => {
  const urls = forgeImages()

  expect(urls).toHaveLength(2)
  for (const name of ["workshop", "smith"])
    expect(urls.some((url) => url.includes(name))).toBe(true)
})

test("AdventureImages_IncludeTheFiguresAndTheMap", () => {
  const urls = adventureImages()

  for (const name of [
    "generic-job-battle-sprite",
    "generic-monster-battle-sprite",
    "adventure/world-map",
  ]) {
    expect(urls.some((url) => url.includes(name))).toBe(true)
  }
})

// 神殿：背景與瑟蕾娜
test("TempleImages_AreTheHallAndThePriestess", () => {
  const urls = templeImages()

  expect(urls).toHaveLength(2)
  for (const name of ["hall", "priest"]) expect(urls.some((url) => url.includes(name))).toBe(true)
})
