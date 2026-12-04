import { describe, expect, it } from "vitest"
import { makeCharacter, makePlace, makeWorld } from "../test/fixtures"
import {
  areaPassLine,
  initialArea,
  initialSubPlace,
  placePanel,
  locationTitle,
  moveReasonText,
  passStatus,
  placeAccess,
  recommendationLabel,
  moveFailureText,
} from "./world"

describe("recommendationLabel", () => {
  it.each([
    ["Recommended", { text: "推薦", tone: "recommended" }],
    ["TooHard", { text: "偏難", tone: "too-hard" }],
    ["TooEasy", { text: "偏易", tone: "too-easy" }],
  ] as const)("labels %s", (recommendation, label) => {
    expect(recommendationLabel(recommendation)).toEqual(label)
  })

  it("has no label for None", () => {
    expect(recommendationLabel("None")).toBeNull()
  })
})

describe("moveReasonText", () => {
  it.each([
    ["RESTRICTED", "需用鑰匙開啟地區"],
    ["SUB_PLACE_REQUIRED", "請選擇子地區"],
    ["SUB_PLACE_NOT_ALLOWED", "此地區沒有子地區"],
    ["SUB_PLACE_OUT_OF_RANGE", "子地區不存在"],
    ["SAME_PLACE", "你已經在這裡"],
    ["UNKNOWN_PLACE", "地區不存在"],
  ])("translates %s", (code, text) => {
    expect(moveReasonText(code)).toBe(text)
  })

  it("falls back to the shared error text when it is unknown", () => {
    expect(moveReasonText("CHARACTER_NOT_FOUND")).toBe("尚未建立角色")
    expect(moveReasonText("SOMETHING_NEW")).toBe("發生錯誤，請稍後再試")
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

describe("placeAccess", () => {
  const now = new Date(2026, 9, 21, 8, 0)
  const forbidden = makePlace({ id: 17, name: "廢棄洞窟", restricted: true })

  it("leaves ordinary places open without a mark", () => {
    expect(placeAccess(makePlace({ id: 1, name: "中央平原" }), now)).toEqual({
      open: true,
      label: null,
    })
  })

  it("shows until when an unexpired pass lasts", () => {
    const passExpiresAt = new Date(2026, 9, 21, 9, 5)
    expect(placeAccess({ ...forbidden, passExpiresAt, keys: 1 }, now)).toEqual({
      open: true,
      label: "通行至 09:05",
    })
  })

  it("opens with a held key once the pass has expired", () => {
    const passExpiresAt = new Date(now)
    expect(placeAccess({ ...forbidden, passExpiresAt, keys: 2 }, now)).toEqual({
      open: true,
      label: "需要鑰匙（持有 2）",
    })
  })

  it("stays shut without a pass or a key", () => {
    expect(placeAccess(forbidden, now)).toEqual({ open: false, label: "需要鑰匙" })
  })
})

describe("passStatus", () => {
  const now = new Date("2026-10-21T00:00:00Z")

  it("has nothing to say without a pass", () => {
    expect(passStatus(null, now)).toBeNull()
  })

  it("counts the remaining minutes up", () => {
    expect(passStatus(new Date("2026-10-21T00:30:00Z"), now)).toBe("禁區通行剩 30 分")
    expect(passStatus(new Date("2026-10-21T00:00:30Z"), now)).toBe("禁區通行剩 1 分")
  })

  it("tells the player to come back with a key once it expires", () => {
    expect(passStatus(new Date("2026-10-21T00:00:00Z"), now)).toBe(
      "禁區通行時間已結束，請到地圖用鑰匙再次進入",
    )
  })
})

describe("areaPassLine", () => {
  const now = new Date("2026-12-05T08:00:00Z")
  const here = makeCharacter({ placeId: 17, subPlace: 2 })
  const passFor = (expiresAt: Date | null, subPlace: number | null = 2) => ({
    expiresAt,
    placeId: 17,
    subPlace,
  })

  it("counts the remaining minutes up while the pass is valid", () => {
    const expiresAt = new Date(now.getTime() + (24 * 60 + 10) * 1000)

    expect(areaPassLine(passFor(expiresAt), here, now)).toEqual({
      text: "禁區通行剩 25 分",
      expired: false,
    })
  })

  it("says the pass has expired", () => {
    expect(areaPassLine(passFor(now), here, now)).toEqual({
      text: "通行證已到期",
      expired: true,
    })
  })

  // 移動前送出的輪詢可能在移動後才回來：只認目前位置的通行證
  it("has no line without a pass or for another location", () => {
    const later = new Date(now.getTime() + 60_000)

    expect(areaPassLine(null, here, now)).toBeNull()
    expect(areaPassLine(passFor(null), here, now)).toBeNull()
    expect(areaPassLine(passFor(later, 1), here, now)).toBeNull()
    expect(areaPassLine({ ...passFor(later), placeId: 3 }, here, now)).toBeNull()
  })
})

describe("placePanel", () => {
  const now = new Date(2026, 11, 5, 15, 0)
  const later = new Date(2026, 11, 5, 15, 40)
  const outside = makeCharacter({ placeId: 1, subPlace: 1 })
  const inside = makeCharacter({ placeId: 17, subPlace: 2 })
  const restricted = (keys: number, passExpiresAt: Date | null) =>
    makePlace({ id: 17, name: "禁區", restricted: true, keys, passExpiresAt })

  it.each([
    ["a valid pass", restricted(0, later), outside, "通行至 15:40・免費進出", "open", true, "前往"],
    [
      "keys without a pass",
      restricted(2, null),
      outside,
      "鑰匙 2 把・進入用掉 1 把",
      "keys",
      true,
      "前往",
    ],
    [
      "an expired pass inside",
      restricted(2, now),
      inside,
      "通行證已到期・鑰匙 2 把",
      "keys",
      true,
      "前往",
    ],
    ["no pass and no key", restricted(0, null), outside, "沒有禁區鑰匙", "locked", false, "鎖住了"],
  ] as const)("shows the pass row for %s", (_, place, character, text, tone, goEnabled, goText) => {
    const panel = placePanel(place, 2, character, now)

    expect(panel.passRow).toEqual({ text, tone })
    expect(panel.go).toMatchObject({ enabled: goEnabled, text: goText })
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
  const now = new Date(2026, 11, 5, 15, 0)
  const character = makeCharacter({ placeId: 1, subPlace: 1 })
  const plain = makePlace({ id: 1, name: "中央平原" })

  it("marks the sub place the character is in and disables going there", () => {
    const panel = placePanel(plain, 1, character, now)

    expect(panel.subPlaces.slice(0, 2)).toEqual([
      { index: 1, name: "香茅綠地", selected: true, here: true },
      { index: 2, name: "綠風草地", selected: false, here: false },
    ])
    expect(panel.go).toEqual({ enabled: false, text: "前往", note: "目前在這裡" })
    expect(placePanel(plain, 2, character, now).go).toEqual({
      enabled: true,
      text: "前往",
      note: null,
    })
  })

  it("lets the character re-enter its own sub place once the pass has expired", () => {
    const inside = makeCharacter({ placeId: 17, subPlace: 2 })
    const place = makePlace({ id: 17, name: "禁區", restricted: true, keys: 2, passExpiresAt: now })

    expect(placePanel(place, 2, inside, now).go).toEqual({
      enabled: true,
      text: "前往",
      note: null,
    })
  })

  it("disables going to a place without sub places the character is in", () => {
    const temple = makePlace({ id: 20, name: "黑曜神廟" })
    const there = makeCharacter({ placeId: 20, subPlace: null })

    expect(placePanel(temple, null, there, now).go.note).toBe("目前在這裡")
  })
})

describe("placePanel monsters", () => {
  const now = new Date(2026, 11, 5, 15, 0)
  const character = makeCharacter({ placeId: 5, subPlace: null })
  const slime = { monsterId: "monster-1", name: "史萊姆", level: 1, frequency: "Common" as const }
  const rabbit = { monsterId: "monster-9", name: "飛兔", level: 4, frequency: "Rare" as const }

  it("lists the monsters of the selected sub place under its name", () => {
    const place = makePlace({
      id: 1,
      name: "中央平原",
      subPlaces: [
        { index: 1, name: "香茅綠地", monsters: [slime] },
        { index: 2, name: "綠風草地", monsters: [rabbit] },
      ],
    })

    expect(placePanel(place, 2, character, now)).toMatchObject({
      monstersTitle: "綠風草地・出現的怪物",
      monsters: [{ name: "飛兔", level: 4, frequency: "稀有", rare: true }],
    })
    expect(placePanel(place, 1, character, now).monsters).toEqual([
      { name: "史萊姆", level: 1, frequency: "常見", rare: false },
    ])
  })

  it("lists the place's own monsters when it has no sub places", () => {
    const temple = makePlace({ id: 20, name: "黑曜神廟", monsters: [rabbit] })

    expect(placePanel(temple, null, character, now)).toMatchObject({
      monstersTitle: "出現的怪物",
      monsters: [{ name: "飛兔", level: 4, frequency: "稀有", rare: true }],
    })
  })
})

describe("initialArea", () => {
  it("opens on the continent of the current place", () => {
    expect(initialArea(makeWorld(), makeCharacter({ placeId: 2 }))).toBe("magic")
    expect(initialArea(makeWorld(), makeCharacter({ placeId: 1 }))).toBe("central")
  })
})

// 失敗彈窗的字：取第一個認得的原因，沒有就是連線失敗
describe("moveFailureText", () => {
  it("moveFailureText_UsesTheFirstKnownReasonOrConnectionFailed", () => {
    expect(moveFailureText(["RESTRICTED"])).toBe("需用鑰匙開啟地區")
    expect(moveFailureText(["SOMETHING_NEW", "SAME_PLACE"])).toBe("你已經在這裡")
    expect(moveFailureText(["SOMETHING_NEW"])).toBe("連線失敗")
    expect(moveFailureText([])).toBe("連線失敗")
    expect(moveFailureText(null)).toBe("連線失敗")
  })
})
