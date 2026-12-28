import { describe, expect, it } from "vitest"
import { makeCharacter, makePlace, makeWorld } from "../test/fixtures"
import {
  initialArea,
  initialSubPlace,
  placePanel,
  locationTitle,
  liberationRows,
  recommendedText,
  mapFailureText,
} from "./world"

describe("mapFailureText reasons", () => {
  it.each([
    ["SUB_PLACE_REQUIRED", "請選擇子地區"],
    ["SUB_PLACE_NOT_ALLOWED", "此地區沒有子地區"],
    ["SUB_PLACE_OUT_OF_RANGE", "子地區不存在"],
    ["SAME_PLACE", "你已經在這裡"],
    ["UNKNOWN_PLACE", "地區不存在"],
  ])("translates %s", (code, text) => {
    expect(mapFailureText([code])).toBe(text)
  })

  it("falls back to the shared error text when it is known", () => {
    expect(mapFailureText(["CHARACTER_NOT_FOUND"])).toBe("尚未建立角色")
  })
})

describe("locationTitle", () => {
  it("joins the place and sub-place names", () => {
    const character = makeCharacter({ placeName: "試鍊洞窟", subPlaceName: "燈影隧道" })
    expect(locationTitle(character)).toBe("試鍊洞窟・燈影隧道")
  })

  it("shows only the place name when there is no sub-place", () => {
    const character = makeCharacter({
      placeId: 20,
      placeName: "黑曜神廟",
      subPlace: null,
      subPlaceName: null,
    })
    expect(locationTitle(character)).toBe("黑曜神廟")
  })
})

describe("initialSubPlace", () => {
  const character = makeCharacter({ placeId: 1, subPlace: 3 })

  it("selects the character's own sub place in the current place and the first elsewhere", () => {
    expect(initialSubPlace(makePlace({ id: 1, name: "中央平原" }), character)).toBe(3)
    expect(initialSubPlace(makePlace({ id: 2, name: "地底" }), character)).toBe(1)
    expect(initialSubPlace(makePlace({ id: 20, name: "黑曜神廟" }), character)).toBeNull()
  })
})

describe("placePanel for the current place", () => {
  const character = makeCharacter({ placeId: 1, subPlace: 1 })
  const plain = makePlace({ id: 1, name: "中央平原" })

  it("marks the sub place the character is in and disables going there", () => {
    const panel = placePanel(plain, 1, character)

    expect(panel.subPlaces.slice(0, 2)).toEqual([
      { index: 1, name: "香茅綠地", selected: true, here: true },
      { index: 2, name: "綠風草地", selected: false, here: false },
    ])
    expect(panel.go).toEqual({ enabled: false, text: "目前在這裡" })
    expect(placePanel(plain, 2, character).go).toEqual({ enabled: true, text: "前往" })
  })

  it("disables going to a place without sub places the character is in", () => {
    const temple = makePlace({ id: 20, name: "黑曜神廟" })
    const there = makeCharacter({ placeId: 20, subPlace: null })

    expect(placePanel(temple, null, there).go.text).toBe("目前在這裡")
  })
})

describe("placePanel monsters", () => {
  const character = makeCharacter({ placeId: 5, subPlace: null })
  const slime = {
    monsterId: "monster-1",
    name: "史萊姆",
    minimumLevel: 1,
    maximumLevel: 1,
    frequency: "Common" as const,
  }
  const rabbit = {
    monsterId: "monster-9",
    name: "飛兔",
    minimumLevel: 4,
    maximumLevel: 6,
    frequency: "Rare" as const,
  }

  it("lists the monsters of the selected sub place with their level ranges", () => {
    const place = makePlace({
      id: 1,
      name: "中央平原",
      subPlaces: [
        { index: 1, name: "香茅綠地", monsters: [slime] },
        { index: 2, name: "綠風草地", monsters: [rabbit] },
      ],
    })

    expect(placePanel(place, 2, character)).toMatchObject({
      monsters: [{ name: "飛兔", level: "Lv 4–6", rare: true }],
    })
    expect(placePanel(place, 1, character).monsters).toEqual([
      { monsterId: slime.monsterId, name: "史萊姆", level: "Lv 1", rare: false },
    ])
  })

  it("lists the place's own monsters when it has no sub places", () => {
    const temple = makePlace({ id: 20, name: "黑曜神廟", monsters: [rabbit] })

    expect(placePanel(temple, null, character)).toMatchObject({
      monsters: [{ name: "飛兔", level: "Lv 4–6", rare: true }],
    })
  })
})

it("writes the recommended levels as a range", () => {
  expect(recommendedText({ minimum: 21, maximum: 25 })).toBe("21–25")
})

describe("liberationRows", () => {
  it("lists the kills with their pictures and notes, then the deliveries", () => {
    const rows = liberationRows({
      kills: [
        {
          monsterId: "monster-30",
          monsterName: "黑沼法師",
          count: 1200,
          minimumMonsterLevel: 46,
          placeName: "黑暗沼澤",
          progress: 300,
        },
      ],
      deliver: [{ itemId: "item-7", itemName: "藥草", quantity: 5, owned: 7 }],
    })

    expect(rows).toEqual([
      {
        picture: { kind: "monster", id: "monster-30" },
        text: "擊敗 黑沼法師",
        note: "Lv 46 以上　黑暗沼澤",
        amount: "300 / 1,200",
        ratio: 0.25,
        met: false,
      },
      {
        picture: { kind: "item", id: "item-7" },
        text: "交付 藥草",
        note: null,
        amount: "5 / 5",
        ratio: 1,
        met: true,
      },
    ])
  })
})

describe("initialArea", () => {
  it("opens on the continent of the current place", () => {
    expect(initialArea(makeWorld(), makeCharacter({ placeId: 2 }))).toBe("magic")
    expect(initialArea(makeWorld(), makeCharacter({ placeId: 1 }))).toBe("central")
  })
})

// 失敗彈窗的字：取第一個認得的原因，沒有就是連線失敗
describe("mapFailureText", () => {
  it("mapFailureText_UsesTheFirstKnownReasonOrConnectionFailed", () => {
    expect(mapFailureText(["SUB_PLACE_REQUIRED"])).toBe("請選擇子地區")
    expect(mapFailureText(["SOMETHING_NEW", "SAME_PLACE"])).toBe("你已經在這裡")
    expect(mapFailureText(["SOMETHING_NEW"])).toBe("連線失敗")
    expect(mapFailureText([])).toBe("連線失敗")
    expect(mapFailureText(null)).toBe("連線失敗")
  })
})
