import { within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { chooseOption } from "../../test/antd"
import { ItemConverter } from "./ItemConverter"
import { itemFromValues, itemToValues } from "./itemFormValues"
import {
  lastItemBody,
  openItemCreate,
  openItemEdit,
  renderItemPage,
  saveItem,
} from "../../test/itemTestPage"
import { itemsOfEveryShape } from "./itemsOfEveryShape"
import { itemDto, items, stats } from "./testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const setNumber = async (dialog: HTMLElement, label: string, value: string) => {
  const input = within(dialog).getByLabelText(label)
  await userEvent.clear(input)
  await userEvent.type(input, value)
}

describe("ItemFormModal keys", () => {
  // 規格 admin-console：鑰匙只有共同欄位，沒有地區與秒數
  it("sends no key field after changing a new item from weapon to key", async () => {
    const calls = renderItemPage()
    const dialog = await openItemCreate()
    await userEvent.type(within(dialog).getByLabelText("id"), "item-9002")
    await userEvent.type(within(dialog).getByLabelText("名稱"), "洞窟鑰匙")
    await setNumber(dialog, "加成 物理攻擊", "9")

    await chooseOption(within(dialog).getByRole("combobox", { name: "分類" }), "鑰匙")

    expect(within(dialog).queryByLabelText("加成 物理攻擊")).not.toBeInTheDocument()
    expect(within(dialog).queryByLabelText("孔數")).not.toBeInTheDocument()
    expect(within(dialog).queryByLabelText("鑰匙地區")).not.toBeInTheDocument()
    expect(within(dialog).queryByLabelText("鑰匙秒數")).not.toBeInTheDocument()
    await saveItem(dialog, calls, "POST")

    const body = lastItemBody(calls, "POST")
    expect(body.category).toBe("Key")
    expect(body).not.toHaveProperty("key")
    expect(body.bonus).toBeUndefined()
    expect(body.requires).toBeUndefined()
  })
})

describe("ItemFormModal stones", () => {
  const stone = itemDto({
    id: "item-568",
    name: "傷害魔石",
    category: "Stone",
    stone: { random: false, fixed: stats({ physicalAttack: 5 }), boxClass: 1 },
  })

  it("sends the fixed stats of a stone that is not random", async () => {
    const calls = renderItemPage([...items, stone])
    const dialog = await openItemEdit("item-568")

    await setNumber(dialog, "固定值 物理攻擊", "6")
    await setNumber(dialog, "寶箱等級", "2")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT").stone).toEqual({
      random: false,
      fixed: stats({ physicalAttack: 6 }),
      boxClass: 2,
    })
  })

  const openKindField = async (dialog: HTMLElement, option: string) =>
    chooseOption(within(dialog).getByRole("combobox", { name: "魔石種類" }), option)

  it("sends the kind chosen for a stone", async () => {
    const calls = renderItemPage([...items, stone])
    const dialog = await openItemEdit("item-568")

    await openKindField(dialog, "物理攻擊")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT").stone).toEqual({
      random: false,
      fixed: stats({ physicalAttack: 5 }),
      kind: "physicalAttack",
      boxClass: 1,
    })
  })

  it("sends no kind after the kind of a stone is cleared", async () => {
    const withKind = { ...stone, stone: { ...stone.stone!, kind: "physicalAttack" } }
    const calls = renderItemPage([...items, withKind])
    const dialog = await openItemEdit("item-568")

    await openKindField(dialog, "無")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT").stone).not.toHaveProperty("kind")
  })

  // 隨機的魔石不能有種類：勾了隨機就不顯示、也不送出
  it("offers and sends no kind for a random stone", async () => {
    const withKind = { ...stone, stone: { ...stone.stone!, kind: "physicalAttack" } }
    const calls = renderItemPage([...items, withKind])
    const dialog = await openItemEdit("item-568")

    await userEvent.click(within(dialog).getByRole("checkbox", { name: "隨機" }))
    expect(within(dialog).queryByRole("combobox", { name: "魔石種類" })).not.toBeInTheDocument()
    await setNumber(dialog, "最大 HP 上限", "1900")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT").stone).not.toHaveProperty("kind")
  })

  it("sends minimum and maximum and no fixed for a random stone", async () => {
    const calls = renderItemPage([...items, stone])
    const dialog = await openItemEdit("item-568")

    await userEvent.click(within(dialog).getByRole("checkbox", { name: "隨機" }))
    expect(within(dialog).queryByLabelText("固定值 物理攻擊")).not.toBeInTheDocument()
    await setNumber(dialog, "最小 HP 上限", "700")
    await setNumber(dialog, "最大 HP 上限", "1900")
    await saveItem(dialog, calls, "PUT")

    const sent = lastItemBody(calls, "PUT").stone
    expect(sent?.fixed).toBeUndefined()
    expect(sent?.minimum).toEqual(stats({ maxHealthPoints: 700 }))
    expect(sent?.maximum).toEqual(stats({ maxHealthPoints: 1900 }))
  })
})

describe("ItemFormModal bound", () => {
  it.each(["魔石", "精鍊石"])("%s has no bound field", async (categoryLabel) => {
    renderItemPage()
    const dialog = await openItemEdit()
    expect(within(dialog).getByRole("checkbox", { name: "綁定" })).toBeInTheDocument()

    await chooseOption(within(dialog).getByRole("combobox", { name: "分類" }), categoryLabel)

    expect(within(dialog).queryByRole("checkbox", { name: "綁定" })).not.toBeInTheDocument()
  })

  it("is sent as not bound after a bound weapon becomes a stone", async () => {
    const calls = renderItemPage([itemDto({ bound: true }), ...items.slice(1)])
    const dialog = await openItemEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "分類" }), "魔石")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT").bound).toBe(false)
  })
})

describe("ItemFormModal refine stones", () => {
  const refineStone = itemDto({
    id: "item-1863",
    name: "白精鍊石",
    category: "RefineStone",
    refine: { level: 1, kind: 1, strength: { minimum: 3, maximum: 4 } },
  })

  it("sends the level, series and only the stats that have a range", async () => {
    const calls = renderItemPage([...items, refineStone])
    const dialog = await openItemEdit("item-1863")
    expect(within(dialog).getByLabelText("精鍊 力量最小")).toHaveValue("3")

    await setNumber(dialog, "精鍊等級", "2")
    await setNumber(dialog, "系列", "8")
    await setNumber(dialog, "精鍊 物理攻擊最小", "2")
    await setNumber(dialog, "精鍊 物理攻擊最大", "3")
    await userEvent.clear(within(dialog).getByLabelText("精鍊 力量最小"))
    await userEvent.clear(within(dialog).getByLabelText("精鍊 力量最大"))
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT").refine).toEqual({
      level: 2,
      kind: 8,
      physicalAttack: { minimum: 2, maximum: 3 },
    })
  })

  it("sends a maximum HP range", async () => {
    const calls = renderItemPage([...items, refineStone])
    const dialog = await openItemEdit("item-1863")

    await setNumber(dialog, "精鍊 HP 上限最小", "25")
    await setNumber(dialog, "精鍊 HP 上限最大", "50")
    await saveItem(dialog, calls, "PUT")

    expect(lastItemBody(calls, "PUT").refine).toEqual({
      level: 1,
      kind: 1,
      maxHealthPoints: { minimum: 25, maximum: 50 },
      strength: { minimum: 3, maximum: 4 },
    })
  })
})

describe("ItemFormModal materials and medals", () => {
  it.each(["素材", "勳章"])("%s has only the common fields and bound", async (categoryLabel) => {
    const calls = renderItemPage()
    const dialog = await openItemEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "分類" }), categoryLabel)

    expect(within(dialog).queryByLabelText("加成 物理攻擊")).not.toBeInTheDocument()
    expect(within(dialog).queryByRole("combobox", { name: "消耗品種類" })).not.toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole("checkbox", { name: "綁定" }))
    await saveItem(dialog, calls, "PUT")

    const body = lastItemBody(calls, "PUT")
    expect(body.bound).toBe(true)
    expect(body.bonus).toBeUndefined()
    expect(body.holes).toBeUndefined()
  })
})

// 每種欄位組合都來回一次；用假資料，不讀正式內容
describe("item round trips", () => {
  it.each(itemsOfEveryShape.map((dto) => [dto.name, dto] as const))(
    "goes through the converter unchanged: %s",
    (_name, dto) => {
      expect(JSON.parse(JSON.stringify(ItemConverter.toDto(ItemConverter.toVo(dto))))).toEqual(dto)
    },
  )

  it.each(itemsOfEveryShape.map((dto) => [dto.name, dto] as const))(
    "goes through the form values unchanged: %s",
    (_name, dto) => {
      const values = itemToValues(ItemConverter.toVo(dto))

      expect(JSON.parse(JSON.stringify(ItemConverter.toDto(itemFromValues(values))))).toEqual(dto)
    },
  )
})
