import { describe, expect, it } from "vitest"
import { makeCharacter } from "../test/fixtures"
import {
  choosePotion,
  potionList,
  potionRow,
  settingsChanged,
  settingsDraft,
  thresholdText,
  type AdventurePotion,
} from "./adventureSettings"

const potion = (overrides: Partial<AdventurePotion> = {}): AdventurePotion => ({
  itemId: "small",
  name: "50HP回復劑",
  healthPoints: 50,
  manaPoints: 0,
  quantity: 12,
  ...overrides,
})
const small = potion()
const middle = potion({ itemId: "middle", name: "300HP回復劑", healthPoints: 300, quantity: 23 })
const large = potion({ itemId: "large", name: "1500HP回復劑", healthPoints: 1500, quantity: 5 })
const potions = { healthPotions: [small, middle, large], manaPotions: [] }
const settings = { ...makeCharacter().settings, healthPotionItemId: "middle" }

describe("thresholdText", () => {
  it.each([
    ["potionHealthPointsPercent", 0, "不用"],
    ["potionManaPointsPercent", 0, "不用"],
    ["restHealthPointsPercent", 0, "略過"],
    ["restManaPointsPercent", 0, "略過"],
    ["escapeHealthPointsPercent", 0, "不逃"],
    ["potionHealthPointsPercent", 100, "100%"],
    ["restManaPointsPercent", 35, "35%"],
  ] as const)("%s at %i reads %s", (key, value, text) => {
    expect(thresholdText(key, value)).toBe(text)
  })
})

describe("settingsDraft", () => {
  it("shows and sends a stored rest threshold of −1 as 0", () => {
    const stored = { ...settings, restHealthPointsPercent: -1, restManaPointsPercent: -1 }

    expect(settingsDraft(stored)).toEqual({
      ...settings,
      restHealthPointsPercent: 0,
      restManaPointsPercent: 0,
    })
    expect(settingsChanged(stored, settingsDraft(stored))).toBe(false)
  })
})

describe("settingsChanged", () => {
  it("notices a threshold and a potion, and notices when they are put back", () => {
    expect(settingsChanged(settings, { ...settings, escapeHealthPointsPercent: 95 })).toBe(true)
    const chosen = choosePotion(settings, "health", "large")
    expect(settingsChanged(settings, chosen)).toBe(true)
    expect(settingsChanged(settings, choosePotion(chosen, "health", "middle"))).toBe(false)
  })
})

describe("potionRow", () => {
  it("shows the chosen potion", () => {
    expect(potionRow(settings, potions, "health")).toEqual({
      title: "HP 藥水",
      itemId: "middle",
      name: "300HP回復劑",
      quantity: "×23",
      pressable: true,
    })
  })

  it.each([
    ["nothing chosen, some in the bag", null, potions, true],
    ["nothing in the bag", null, { healthPotions: [], manaPotions: [] }, false],
  ])("reads 沒有藥水 with %s", (_, healthPotionItemId, list, pressable) => {
    expect(potionRow({ ...settings, healthPotionItemId }, list, "health")).toMatchObject({
      itemId: null,
      name: "沒有藥水",
      quantity: null,
      pressable,
    })
  })
})

describe("potionList", () => {
  it("puts the chosen one first and keeps the others in order", () => {
    expect(potionList(settings, potions, "health")).toEqual([
      expect.objectContaining({ itemId: "middle", chosen: true, quantity: "×23" }),
      expect.objectContaining({ itemId: "small", chosen: false, quantity: "×12" }),
      expect.objectContaining({ itemId: "large", chosen: false, quantity: "×5" }),
    ])
  })

  it("lists what a potion restores", () => {
    const both = potion({ itemId: "both", healthPoints: 1500, manaPoints: 200 })
    const list = {
      healthPotions: [],
      manaPotions: [both, potion({ manaPoints: 5, healthPoints: 0 })],
    }

    expect(potionList(settings, list, "mana").map(({ restores }) => restores)).toEqual([
      [
        { name: "HP", value: "+1,500" },
        { name: "SP", value: "+200" },
      ],
      [{ name: "SP", value: "+5" }],
    ])
  })
})
