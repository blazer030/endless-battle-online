import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { chooseOption, findOption, visibleOptions } from "../../test/antd"
import { ContentParseError } from "../shared/parse"
import { ItemConverter } from "./ItemConverter"
import {
  lastItemBody,
  openItemCreate,
  openItemEdit,
  renderItemPage,
  saveItem,
} from "../../test/itemTestPage"
import { itemDto, items, stats } from "./testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const setNumber = async (dialog: HTMLElement, label: string, value: string) => {
  const input = within(dialog).getByLabelText(label)
  await userEvent.clear(input)
  await userEvent.type(input, value)
}

describe("ItemConverter", () => {
  it("reports the path of a missing field", () => {
    const dto = itemDto({ bonus: { physicalAttack: 1 } as never })

    expect(() => ItemConverter.toVo(dto, "items[0]")).toThrow(ContentParseError)
    expect(() => ItemConverter.toVo(dto, "items[0]")).toThrow("items[0].bonus.strength")
  })

  it("sends only the fields of the category", () => {
    const vo = ItemConverter.toVo(
      itemDto({
        category: "Body",
        bonus: stats({ physicalArmor: 5 }),
        weaponSkill: { skillId: "skill-1", level: 1, activationRate: 5 },
        elixir: { kind: "Attack", multiplier: 1.05, seconds: 60 },
        holes: 1,
      }),
    )

    expect(ItemConverter.toDto(vo)).toEqual(
      itemDto({ category: "Body", bonus: stats({ physicalArmor: 5 }), holes: 1 }),
    )
  })
})

describe("ItemListPage", () => {
  it("combines the category filter, the shop level filter and the search box", async () => {
    renderItemPage()
    await screen.findByRole("row", { name: /^item-2 / })

    await chooseOption(screen.getByRole("combobox", { name: "分類" }), "武器")
    expect(screen.queryByRole("row", { name: /^item-10 / })).not.toBeInTheDocument()
    expect(screen.getByRole("row", { name: /^item-3 / })).toBeInTheDocument()

    await chooseOption(screen.getByRole("combobox", { name: "商店等級" }), "2")
    expect(screen.queryByRole("row", { name: /^item-2 / })).not.toBeInTheDocument()
    expect(screen.getByRole("row", { name: /^item-3 / })).toBeInTheDocument()

    await userEvent.type(screen.getByPlaceholderText("搜尋 id 或名稱"), "木刀")
    expect(screen.queryByRole("row", { name: /^item-3 / })).not.toBeInTheDocument()
  })

  it("shows the category name", async () => {
    renderItemPage()

    const row = await screen.findByRole("row", { name: /^item-223 / })

    expect(within(row).getByText("消耗品")).toBeInTheDocument()
  })
})

describe("ItemFormModal equipment", () => {
  it("creates a new item from a copy with the other fields kept", async () => {
    const calls = renderItemPage()
    const dialog = await openItemCreate()

    await chooseOption(within(dialog).getByRole("combobox", { name: "複製自" }), "item-2 木刀")
    expect(within(dialog).getByLabelText("id")).toHaveValue("")
    await userEvent.type(within(dialog).getByLabelText("id"), "item-9001")
    await saveItem(dialog, calls, "POST")

    expect(lastItemBody(calls, "POST")).toEqual({ ...items[0], id: "item-9001" })
  })

  // 規格「Job form edits the damage settings」：道具加成叫物理攻擊、魔法攻擊、物理護甲、魔法護甲，另有穿甲
  it("labels the battle bonuses with the new names and edits the penetration", async () => {
    const calls = renderItemPage()
    const dialog = await openItemEdit()

    for (const label of ["物理攻擊", "魔法攻擊", "物理護甲", "魔法護甲", "穿甲"]) {
      expect(within(dialog).getByLabelText(`加成 ${label}`)).toBeInTheDocument()
    }
    await setNumber(dialog, "加成 穿甲", "5")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT").bonus).toEqual(
      stats({ physicalAttack: 15, armorPenetration: 5 }),
    )
  })

  // 規格「Give an item a rating bonus」
  it("gives an accessory a rating bonus and keeps the other bonuses", async () => {
    const calls = renderItemPage()
    const dialog = await openItemEdit("item-1500")

    await setNumber(dialog, "加成 異常狀態抵抗", "25")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT").bonus).toEqual(stats({ agility: 2, statusResistance: 25 }))
  })

  it("edits a stat bonus and leaves the other stats unchanged", async () => {
    const calls = renderItemPage()
    const dialog = await openItemEdit()

    await setNumber(dialog, "加成 物理攻擊", "20")
    await setNumber(dialog, "需求 力量", "12")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT")).toEqual({
      ...items[0],
      bonus: stats({ physicalAttack: 20 }),
      requires: { strength: 12, intelligence: 0, agility: 0, spirit: 0 },
    })
  })

  // 規格「Stat inputs list four stats」
  it("lists only the four stats in bonus and requirement inputs", async () => {
    renderItemPage()
    const dialog = await openItemEdit()

    for (const group of ["加成", "需求"]) {
      for (const label of ["力量", "智力", "敏捷", "精神"]) {
        expect(within(dialog).getByLabelText(`${group} ${label}`)).toBeInTheDocument()
      }
      for (const label of ["生命", "體質", "魅力", "信仰"]) {
        expect(within(dialog).queryByLabelText(`${group} ${label}`)).not.toBeInTheDocument()
      }
    }
  })

  // 規格 admin-console「A weapon form has no element field」
  it("has a weapon skill field and no element field on a weapon", async () => {
    renderItemPage()
    const dialog = await openItemEdit()

    expect(within(dialog).getByRole("combobox", { name: "武器技能" })).toBeInTheDocument()
    expect(within(dialog).queryByRole("combobox", { name: "屬性" })).not.toBeInTheDocument()
  })

  it("has no element or weapon skill fields on body armor", async () => {
    renderItemPage()
    const dialog = await openItemEdit("item-10")

    expect(within(dialog).getByLabelText("孔數")).toBeInTheDocument()
    expect(within(dialog).queryByRole("combobox", { name: "屬性" })).not.toBeInTheDocument()
    expect(within(dialog).queryByRole("combobox", { name: "武器技能" })).not.toBeInTheDocument()
  })

  it("has no holes or refine maximum on an accessory", async () => {
    renderItemPage()
    const dialog = await openItemEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "分類" }), "飾品")

    expect(within(dialog).queryByLabelText("孔數")).not.toBeInTheDocument()
    expect(within(dialog).queryByLabelText("精鍊上限")).not.toBeInTheDocument()
    expect(within(dialog).getByLabelText("加成 物理攻擊")).toBeInTheDocument()
  })

  it("sends the chosen weapon skill with its level and activation rate", async () => {
    const calls = renderItemPage()
    const dialog = await openItemEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "武器技能" }), "爆氣")
    await setNumber(dialog, "武器技能等級", "2")
    await setNumber(dialog, "武器技能發動率", "12")
    await saveItem(dialog, calls, "PUT")

    // 規格 admin-console「A saved weapon has no element」
    expect(lastItemBody(calls, "PUT")).toEqual({
      ...items[0],
      weaponSkill: { skillId: "skill-1", level: 2, activationRate: 12 },
    })
    expect(lastItemBody(calls, "PUT")).not.toHaveProperty("element")
  })

  it("removes the weapon skill when none is chosen", async () => {
    const list = [itemDto({ weaponSkill: { skillId: "skill-1", level: 2, activationRate: 12 } })]
    const calls = renderItemPage(list)
    const dialog = await openItemEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "武器技能" }), "無")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT").weaponSkill).toBeUndefined()
  })

  it("does not let the weapon skill level go above the skill's maximum", async () => {
    const calls = renderItemPage()
    const dialog = await openItemEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "武器技能" }), "水彈")
    await setNumber(dialog, "武器技能等級", "4")
    await setNumber(dialog, "武器技能發動率", "12")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    expect(await within(dialog).findByText("水彈的等級上限是 3")).toBeInTheDocument()
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
  })
})

describe("ItemFormModal choices", () => {
  it("shows the path and blocks saving when the skill choices have a problem", async () => {
    renderItemPage(items, { "GET /admin/content/skills": [{ id: "skill-1" }] })
    const dialog = await openItemEdit()

    expect(await within(dialog).findByText(/skills\[0\]/)).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: "儲存" })).toBeDisabled()
  })

  it("shows the path and blocks saving when the place choices have a problem", async () => {
    renderItemPage(items, { "GET /admin/content/places": [{ id: 1 }] })
    const dialog = await openItemEdit()

    expect(await within(dialog).findByText(/places\[0\]/)).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: "儲存" })).toBeDisabled()
  })
})

describe("ItemFormModal copying", () => {
  const shield = itemDto({
    id: "item-4",
    name: "木盾",
    bonus: stats({ physicalArmor: 2 }),
    holes: 1,
  })

  it("does not keep values of the first record after copying a second one", async () => {
    const calls = renderItemPage([...items, shield])
    const dialog = await openItemCreate()
    const copyFrom = within(dialog).getByRole("combobox", { name: "複製自" })

    await chooseOption(copyFrom, "item-2 木刀")
    await chooseOption(copyFrom, "item-4 木盾")
    await userEvent.type(within(dialog).getByLabelText("id"), "item-9001")
    await saveItem(dialog, calls, "POST")

    expect(lastItemBody(calls, "POST")).toEqual({ ...shield, id: "item-9001" })
  })

  it("goes back to a blank form when the copy is cleared", async () => {
    renderItemPage()
    const dialog = await openItemCreate()
    const copyFrom = within(dialog).getByRole("combobox", { name: "複製自" })
    await chooseOption(copyFrom, "item-2 木刀")
    expect(within(dialog).getByLabelText("名稱")).toHaveValue("木刀")

    const clear = copyFrom.closest(".ant-select")?.querySelector(".ant-select-clear")
    await userEvent.click(clear as Element)

    expect(within(dialog).getByLabelText("名稱")).toHaveValue("")
    expect(within(dialog).getByLabelText("加成 物理攻擊")).toHaveValue("")
  })
})

describe("ItemFormModal bonus", () => {
  it("edits the maximum HP bonus of equipment", async () => {
    const calls = renderItemPage()
    const dialog = await openItemEdit()

    await setNumber(dialog, "加成 HP 上限", "100")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT").bonus).toEqual(
      stats({ physicalAttack: 15, maxHealthPoints: 100 }),
    )
  })
})

describe("ItemFormModal consumables", () => {
  it("shows only restored HP and SP for a supply", async () => {
    const calls = renderItemPage()
    const dialog = await openItemEdit("item-223")

    expect(within(dialog).queryByLabelText("加成 物理攻擊")).not.toBeInTheDocument()
    expect(within(dialog).queryByLabelText("數值")).not.toBeInTheDocument()
    await setNumber(dialog, "回復 SP", "20")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT")).toEqual({ ...items[3], supplySkillPoints: 20 })
  })

  it.each([
    [
      "能力藥水",
      "加成 物理攻擊",
      { consumableKind: "StatPotion", bonus: stats({ physicalAttack: 7 }) },
      "7",
    ],
    ["經驗膠囊", "數值", { consumableKind: "ExperienceCapsule", amount: 7 }, "7"],
  ])(
    "shows the fields of %s and sends only those",
    async (kindLabel, fieldLabel, expected, value) => {
      const calls = renderItemPage()
      const dialog = await openItemEdit("item-223")

      await chooseOption(within(dialog).getByRole("combobox", { name: "消耗品種類" }), kindLabel)
      expect(within(dialog).queryByLabelText("回復 HP")).not.toBeInTheDocument()
      await setNumber(dialog, fieldLabel, value)
      await saveItem(dialog, calls, "PUT")

      expect(lastItemBody(calls, "PUT")).toEqual(
        itemDto({
          id: "item-223",
          name: "回復劑",
          category: "Consumable",
          ...(expected as object),
        }),
      )
    },
  )

  // 心得書功能移除，種類 ProficiencyBook 整個拿掉
  it("does not offer the removed proficiency book kind", async () => {
    renderItemPage()
    const dialog = await openItemEdit("item-223")

    await userEvent.click(within(dialog).getByRole("combobox", { name: "消耗品種類" }))
    await findOption("經驗膠囊")

    expect(visibleOptions()).not.toContain("熟練手冊")
  })

  it("edits an elixir's kind, multiplier and duration", async () => {
    const calls = renderItemPage()
    const dialog = await openItemEdit("item-223")

    await chooseOption(within(dialog).getByRole("combobox", { name: "消耗品種類" }), "密藥")
    await chooseOption(within(dialog).getByRole("combobox", { name: "密藥種類" }), "物理傷害")
    await setNumber(dialog, "倍率", "1.5")
    await setNumber(dialog, "秒數", "7200")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT")).toEqual(
      itemDto({
        id: "item-223",
        name: "回復劑",
        category: "Consumable",
        consumableKind: "Elixir",
        elixir: { kind: "Attack", multiplier: 1.5, seconds: 7200 },
      }),
    )
  })
})

// 規格 admin-console「The item form edits the egg place」
describe("ItemFormModal region eggs", () => {
  const egg = itemDto({
    id: "region-egg-1",
    name: "中央平原的蛋",
    category: "Consumable",
    consumableKind: "PetEgg",
    amount: 1,
    shopSellable: false,
    eggPlaceId: 1,
  })
  const shownValue = (dialog: HTMLElement, label: string) =>
    within(dialog).getByRole("combobox", { name: label }).closest(".ant-select")?.textContent

  it("shows the egg place and offers no capture kind", async () => {
    const calls = renderItemPage([...items, egg], {
      "PUT /admin/content/items/region-egg-1": { exists: true, valid: true, error: null },
    })
    const dialog = await openItemEdit("region-egg-1")

    expect(shownValue(dialog, "蛋的地點")).toBe("中央平原")
    expect(within(dialog).getByText("能力倍率")).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole("combobox", { name: "消耗品種類" }))
    expect(visibleOptions()).toContain("寵物蛋")
    expect(visibleOptions()).not.toContain("捕捉道具")

    await chooseOption(within(dialog).getByRole("combobox", { name: "蛋的地點" }), "灼熱荒漠")
    await saveItem(dialog, calls, "PUT")
    expect(lastItemBody(calls, "PUT").eggPlaceId).toBe(2)
  })

  it("requires the egg place", async () => {
    const calls = renderItemPage()
    const dialog = await openItemCreate()
    await userEvent.type(within(dialog).getByLabelText("id"), "region-egg-9")
    await userEvent.type(within(dialog).getByLabelText("名稱"), "新的蛋")
    await chooseOption(within(dialog).getByRole("combobox", { name: "分類" }), "消耗品")
    await chooseOption(within(dialog).getByRole("combobox", { name: "消耗品種類" }), "寵物蛋")
    await setNumber(dialog, "數值", "1")

    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    expect(await within(dialog).findByText("請選擇蛋的地點")).toBeInTheDocument()
    expect(lastItemBody(calls, "POST")).toBeUndefined()
  })

  it("has no egg place for other consumables", async () => {
    renderItemPage()
    const dialog = await openItemEdit("item-223")

    expect(within(dialog).queryByRole("combobox", { name: "蛋的地點" })).not.toBeInTheDocument()
  })

  it("sends the egg place only for an egg", () => {
    const supply = ItemConverter.toVo(
      itemDto({
        category: "Consumable",
        consumableKind: "Supply",
        supplyHitPoints: 5,
        eggPlaceId: 3,
      }),
    )

    expect(ItemConverter.toDto(ItemConverter.toVo(egg)).eggPlaceId).toBe(1)
    expect(ItemConverter.toDto(supply).eggPlaceId).toBeUndefined()
  })
})
