import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { InfoItemsVo } from "../../game/infoItems"
import type { InfoMonstersVo } from "../../game/infoMonsters"
import {
  emptyBonus,
  makeInfoItem,
  makeInfoGuide,
  makeInfoItems,
  makeInfoJobs,
  makeInfoMonster,
  makeInfoMonsterStar,
  makeInfoMonsters,
} from "../../test/fixtures"
import { InfoPage } from "./InfoPage"

const address = () => window.location.pathname + window.location.search

const loaded = () => waitFor(() => expect(screen.queryByText("讀取中")).toBeNull())

type Data = {
  items?: InfoItemsVo | Promise<InfoItemsVo>
  monsters?: InfoMonstersVo | Promise<InfoMonstersVo>
}

const openPage = async (
  path: string,
  { items = makeInfoItems(), monsters = makeInfoMonsters() }: Data = {},
) => {
  window.history.replaceState(null, "", path)
  const api = {
    getInfoJobs: vi.fn(async () => makeInfoJobs()),
    getInfoMonsters: vi.fn(async () => monsters),
    getInfoItems: vi.fn(async () => items),
    getInfoGuide: vi.fn(async () => makeInfoGuide()),
  }
  const page = render(<InfoPage api={api} />)
  await loaded()
  return { ...api, page }
}

const press = (name: string | RegExp, area: HTMLElement = document.body) =>
  userEvent.click(within(area).getByRole("button", { name }))

const list = () => document.querySelector("main")!
const detail = () => screen.getByRole("dialog")
const detailName = () => within(detail()).getByRole("heading", { level: 2 }).textContent
const search = () => screen.getByRole("textbox", { name: "道具名稱" })
const listed = () =>
  [...list().querySelectorAll("[data-opener]")].map((row) => row.querySelector("b")?.textContent)
const tab = () =>
  within(screen.getByRole("navigation", { name: "資訊分類", hidden: true }))
    .getAllByRole("button", { hidden: true })
    .find((button) => button.getAttribute("aria-current") === "page")?.textContent
const pressed = (group: string) =>
  within(within(list()).getByRole("group", { name: group, hidden: true }))
    .getAllByRole("button", { hidden: true })
    .filter((button) => button.getAttribute("aria-pressed") === "true")
    .map((button) => button.textContent)
const part = (name: string) => within(detail()).queryByRole("region", { name })
const sources = () => part("取得方式")!
const group = (name: string | RegExp) => within(sources()).getByRole("list", { name })
const rows = (area: HTMLElement) =>
  within(area)
    .getAllByRole("listitem")
    .map((row) => row.textContent)

const material = (id: string, name: string, rest: Parameters<typeof makeInfoItem>[0] = {}) =>
  makeInfoItem({ id, name, category: "Material", ...rest })
const sold = { shop: { level: 1, price: 6 } }
const dropped = {
  monsterDrops: [
    {
      monsterId: "monster-1",
      monsterName: "史萊姆",
      placeName: "中央平原",
      denominator: 3,
      stars: null,
    },
  ],
}

beforeEach(() => window.history.replaceState(null, "", "/info/items"))
afterEach(() => window.history.replaceState(null, "", "/"))

describe("the section", () => {
  // 規格「The tab opens the section」
  it("selecting 道具 shows the item list", async () => {
    const api = await openPage("/info/jobs")
    expect(api.getInfoItems).not.toHaveBeenCalled()

    await press("道具")

    await loaded()
    expect(address()).toBe("/info/items")
    expect(tab()).toBe("道具")
    expect(listed()).toEqual(["鐵劍", "木刀"])
    expect(api.getInfoMonsters).not.toHaveBeenCalled()
  })

  // 規格「Item addresses」的例子表；item-1 是武器、item-2 是材料
  it.each([
    ["/info/items", "/info/items", "武器 2", "全部", null],
    ["/info/items?category=weapon", "/info/items", "武器 2", "全部", null],
    [
      "/info/items?category=material&source=drop",
      "/info/items?category=material&source=drop",
      "材料 1",
      "掉落",
      null,
    ],
    ["/info/items?category=sword&source=gift", "/info/items", "武器 2", "全部", null],
    ["/info/items/item-2", "/info/items/item-2?category=material", "材料 2", "全部", "鐵礦"],
    ["/info/items/item-999?source=shop", "/info/items?source=shop", "武器 1", "商店", null],
  ])("%s shows %s without a new history entry", async (opened, shown, category, source, item) => {
    window.history.replaceState(null, "", opened)
    const entries = window.history.length

    await openPage(opened)

    await waitFor(() => expect(address()).toBe(shown))
    expect(window.history.length).toBe(entries)
    expect(pressed("分類")).toEqual([category])
    expect(pressed("取得方式")).toEqual([source])
    expect(screen.queryByRole("dialog")?.getAttribute("aria-label") ?? null).toBe(item)
  })

  // 規格「The request fails」
  it("a failed request can be retried", async () => {
    const getInfoItems = vi
      .fn<() => Promise<InfoItemsVo>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(makeInfoItems())
    render(
      <InfoPage
        api={{
          getInfoJobs: async () => makeInfoJobs(),
          getInfoMonsters: async () => makeInfoMonsters(),
          getInfoItems,
          getInfoGuide: async () => makeInfoGuide(),
        }}
      />,
    )
    expect(await screen.findByText("讀取失敗")).toBeInTheDocument()

    await press("重試")

    await waitFor(() => expect(listed()).toEqual(["鐵劍", "木刀"]))
    expect(getInfoItems).toHaveBeenCalledTimes(2)
  })
})

describe("the item list", () => {
  // 規格「Categories carry counts」
  it("the counts follow the way of obtaining", async () => {
    await openPage("/info/items", {
      items: [
        makeInfoItem({ id: "a", name: "甲", sources: sold }),
        makeInfoItem({ id: "b", name: "乙" }),
        makeInfoItem({ id: "c", name: "丙" }),
        material("d", "丁", { sources: dropped }),
        material("e", "戊", { sources: dropped }),
      ],
    })
    expect(screen.getByRole("button", { name: "武器 3" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "材料 2" })).toBeInTheDocument()

    await press("商店")

    expect(screen.getByRole("button", { name: "武器 1" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "材料 0" })).toBeInTheDocument()
    expect(listed()).toEqual(["甲"])
    expect(address()).toBe("/info/items?source=shop")
  })

  // 規格「Searching across categories」
  it("a search looks in every category and marks none", async () => {
    await openPage("/info/items")

    await userEvent.type(search(), "鐵")

    expect(listed()).toEqual(["鐵劍", "鐵礦"])
    expect(screen.getByText("2 件")).toBeInTheDocument()
    expect(pressed("分類")).toEqual([])
  })

  // 規格「Selecting a category clears the search」
  it("selecting a category clears the search", async () => {
    await openPage("/info/items")
    expect(screen.queryByText(/^\d+ 件$/)).toBeNull()
    await userEvent.type(search(), "鐵")

    await press("材料 2")

    expect(search()).toHaveValue("")
    expect(listed()).toEqual(["鐵礦", "獸皮"])
    expect(address()).toBe("/info/items?category=material")
  })

  // 規格「Sixty at a time」
  it("shows sixty at a time and starts over with another list", async () => {
    await openPage("/info/items", {
      items: Array.from({ length: 130 }, (_, index) =>
        makeInfoItem({ id: `item-${index}`, name: `劍${index}`, sources: sold }),
      ),
    })
    expect(listed()).toHaveLength(60)

    await press("再顯示 60 件")
    expect(listed()).toHaveLength(120)

    await press("再顯示 10 件")
    expect(listed()).toHaveLength(130)
    expect(screen.queryByRole("button", { name: /^再顯示/ })).toBeNull()

    await press("商店")
    expect(listed()).toHaveLength(60)
  })

  // 規格「Nothing matches」
  it("says so when nothing matches", async () => {
    await openPage("/info/items")

    await press("鑰匙 0")
    await press("勳章所")
    expect(screen.getByRole("status")).toHaveTextContent("沒有符合的道具")

    await userEvent.type(search(), "不存在")
    expect(screen.getByRole("status")).toHaveTextContent("沒有「不存在」")
  })

  // 規格「Ability tags」「A row without abilities」；每一種文字在 infoItemPage 測
  it("a row shows its abilities, or how it is obtained", async () => {
    await openPage("/info/items")
    const row = (name: string) => within(list()).getByRole("button", { name: new RegExp(name) })

    expect(row("鐵劍")).toHaveTextContent("物理攻擊+15")
    expect(row("鐵劍")).not.toHaveTextContent("配方")
    expect(row("木刀")).toHaveTextContent("商店")
    expect(row("木刀").querySelector('[data-asset="items/item-3"]')).not.toBeNull()
  })

  it("closing a detail returns the focus to its row", async () => {
    await openPage("/info/items")
    await press(/鐵劍/)
    expect(address()).toBe("/info/items/item-1?category=weapon")

    await press("關閉")

    expect(address()).toBe("/info/items")
    expect(within(list()).getByRole("button", { name: /鐵劍/ })).toHaveFocus()
  })
})

describe("the item detail window", () => {
  const openItem = (item: Parameters<typeof makeInfoItem>[0], ...others: InfoItemsVo) =>
    openPage("/info/items/item-1", { items: [makeInfoItem(item), ...others] })

  // 規格「Head of the detail」
  it.each([
    [{ name: "木刀", sellPrice: 3 }, "武器\u3000賣出 3 金錢"],
    [{ name: "銅勳章", category: "Medal", sellPrice: null }, "勳章"],
  ] as const)("the head of %j", async (item, line) => {
    await openItem(item)

    expect(detailName()).toBe(item.name)
    expect(
      within(detail()).getByRole("heading", { level: 2 }).nextElementSibling?.textContent,
    ).toBe(line)
    expect(detail().querySelector('[data-asset="items/item-1"]')).not.toBeNull()
  })

  // 規格「Equipment parts」
  it("shows the abilities and the requirement of equipment", async () => {
    await openItem({
      bonus: { ...emptyBonus, attack: 15 },
      holes: 1,
      refineMax: 3,
      requires: { strength: 20, intelligence: 0, agility: 0, spirit: 0 },
    })

    expect(part("能力")).toHaveTextContent("物理攻擊+15魔石孔1精鍊上限+3")
    expect(part("裝備條件")).toHaveTextContent("力量20")
    expect(part("附帶技能")).toBeNull()
  })

  it("shows the skill a weapon carries", async () => {
    await openItem({
      weaponSkill: {
        name: "火球",
        level: 2,
        rate: 10,
        rows: [
          { kind: "Cost", text: "SP 5" },
          { kind: "Effect", text: "造成 120% 魔法傷害" },
        ],
      },
    })

    expect(part("附帶技能")).toHaveTextContent("火球 Lv 2發動率 10%造成 120% 魔法傷害")
    expect(part("能力")).toBeNull()
  })

  // 規格「A material shows only how to get it」
  it("leaves out the parts a material does not have", async () => {
    await openItem({ category: "Material" })

    expect(part("能力")).toBeNull()
    expect(part("裝備條件")).toBeNull()
    expect(part("附帶技能")).toBeNull()
    expect(part("可以做成")).toBeNull()
    expect(sources()).toBeInTheDocument()
  })

  // 規格「Shop and drops」
  it("lists the shop, the monsters and the places in that order", async () => {
    await openItem({
      sources: {
        ...dropped,
        shop: { level: 3, price: 200 },
        placeDrops: [
          { placeName: "中央平原", areaId: "central", areaName: "中央大陸", denominator: 100 },
        ],
      },
    })

    expect(
      within(sources())
        .getAllByRole("list")
        .map((item) => item.getAttribute("aria-label")),
    ).toEqual(["商店", "怪物掉落", "地點掉落"])
    expect(rows(group("商店"))).toEqual(["Lv 3200 金錢"])
    expect(rows(group("怪物掉落"))).toEqual(["史萊姆中央平原33.3%"])
    expect(rows(group("地點掉落"))).toEqual(["中央平原中央大陸1%"])
  })

  // 規格「A monster drop names its stars」
  it("a monster drop that changes with the star is one row per chance", async () => {
    const drop = { monsterId: "monster-1", monsterName: "史萊姆", placeName: "中央平原" }
    await openItem({
      sources: {
        monsterDrops: [
          { ...drop, denominator: 400, stars: [1] },
          { ...drop, denominator: 300, stars: [2] },
        ],
      },
    })

    expect(rows(group("怪物掉落"))).toEqual([
      "史萊姆中央平原\u30001 星0.25%",
      "史萊姆中央平原\u30002 星0.33%",
    ])
  })

  // 規格「Recipes」
  it("a recipe lists its materials", async () => {
    await openPage("/info/items/item-1")

    expect(rows(group("配方\u3000成功率 80%\u30001,000 金錢"))).toEqual([
      "鐵礦目前沒有取得方式× 2",
      "木刀× 1",
    ])
  })

  it("a recipe says how many it makes at a time", async () => {
    await openItem({
      sources: {
        recipes: [
          {
            id: "r",
            resultQuantity: 3,
            successRate: 100,
            cost: 0,
            materials: [],
            requiredMissionTitle: null,
          },
        ],
      },
    })

    expect(group("配方\u3000成功率 100%\u30000 金錢\u3000一次 3 個")).toBeInTheDocument()
  })

  // 規格「A recipe that needs a mission」：那一行在自己的材料下面，不要任務的配方沒有
  it("a recipe names the mission it needs under its materials", async () => {
    const recipe = (id: string, successRate: number, requiredMissionTitle: string | null) => ({
      id,
      resultQuantity: 1,
      successRate,
      cost: 0,
      materials: [{ itemId: "iron", quantity: 1 }],
      requiredMissionTitle,
    })
    await openItem(
      { sources: { recipes: [recipe("a", 80, "鐵匠的請託"), recipe("b", 100, null)] } },
      material("iron", "鐵礦", { sources: sold }),
    )

    const text = sources().textContent
    expect(text.match(/需先完成任務/g)).toHaveLength(1)
    expect(text).toMatch(/成功率 80%.*鐵礦× 1需先完成任務「鐵匠的請託」配方.*成功率 100%/)
  })

  // 規格「Honour exchange and boxes」
  it("lists what an honour exchange costs and the boxes", async () => {
    await openItem(
      {
        sources: {
          honour: [{ quantity: 1, cost: [{ itemId: "medal", quantity: 13 }] }],
          boxes: ["box"],
        },
      },
      makeInfoItem({ id: "medal", name: "銅勳章", category: "Medal" }),
      makeInfoItem({ id: "box", name: "精鍊寶盒", category: "Consumable" }),
    )

    expect(rows(group("勳章所"))).toEqual(["銅勳章× 13"])
    expect(rows(group("寶箱"))).toEqual(["精鍊寶盒"])
  })

  // 規格「No way to obtain」
  it("says so when there is no way to obtain it", async () => {
    await openItem({})

    expect(sources()).toHaveTextContent("目前沒有取得方式")
  })

  it("says so when only unreleased places drop it", async () => {
    await openItem({ sources: { unreleasedDrop: true } })

    expect(rows(group("掉落"))).toEqual(["尚未開放的地區"])
    expect(sources()).not.toHaveTextContent("目前沒有取得方式")
  })

  // 規格「What it is made into」
  it("lists what is made from it", async () => {
    await openPage("/info/items/iron", {
      items: [
        makeInfoItem({ id: "sword", name: "鐵劍" }),
        makeInfoItem({ id: "shield", name: "鐵盾" }),
        material("iron", "鐵礦", { usedIn: ["sword", "shield"] }),
      ],
    })

    expect(rows(part("可以做成")!)).toEqual(["鐵劍", "鐵盾"])
  })
})

describe("the links between details", () => {
  // 規格「A detail opened from a search keeps the list's category」
  it("an item found by searching keeps the category of the list after a reload", async () => {
    const { page, ...api } = await openPage("/info/items")
    await userEvent.type(search(), "鐵礦")
    await press(/鐵礦/)
    expect(address()).toBe("/info/items/item-2?category=weapon")

    page.unmount()
    render(<InfoPage api={api} />)
    await loaded()

    expect(address()).toBe("/info/items/item-2?category=weapon")
    expect(detailName()).toBe("鐵礦")
    expect(listed()).toEqual(["鐵劍", "木刀"])
  })

  // 規格「Following a recipe」
  it("a material replaces the content and ‹ returns", async () => {
    await openPage("/info/items")
    await press(/鐵劍/)
    expect(screen.queryByRole("button", { name: "返回" })).toBeNull()

    await press(/鐵礦/, detail())

    expect(detailName()).toBe("鐵礦")
    expect(address()).toBe("/info/items/item-2?category=weapon")
    expect(listed()).toEqual(["鐵劍", "木刀"])
    expect(detail()).toHaveFocus()

    await press("返回")

    await waitFor(() => expect(detailName()).toBe("鐵劍"))
    expect(address()).toBe("/info/items/item-1?category=weapon")
    expect(listed()).toEqual(["鐵劍", "木刀"])
  })

  // 規格「From an item to a monster and back to the list」
  it("a monster opens over the item list", async () => {
    await openPage("/info/items?category=material")
    await press(/獸皮/)

    await press(/史萊姆/, detail())

    expect(detailName()).toBe("史萊姆")
    expect(address()).toBe("/info/monsters/monster-1?area=central")
    expect(tab()).toBe("道具")
    expect(listed()).toEqual(["鐵礦", "獸皮"])

    await press("關閉")

    expect(screen.queryByRole("dialog")).toBeNull()
    expect(address()).toBe("/info/items?category=material")
    expect(listed()).toEqual(["鐵礦", "獸皮"])
  })

  it("the star level chosen there does not touch the item list", async () => {
    await openPage("/info/items?category=material")
    await press(/獸皮/)
    await press(/史萊姆/, detail())

    await press("3", detail())

    expect(address()).toBe("/info/monsters/monster-1?area=central&stars=3")
    expect(tab()).toBe("道具")
    await press("關閉")
    expect(address()).toBe("/info/items?category=material")
  })

  const withDrops = (...ids: string[]) =>
    makeInfoMonsters({
      monsters: [
        makeInfoMonster({
          stars: [
            makeInfoMonsterStar({
              drops: ids.map((itemId) => ({
                itemId,
                itemName: itemId === "item-4" ? "獸皮" : "禁區之牙",
                denominator: 3,
                minimumMonsterLevel: null,
                maximumMonsterLevel: null,
              })),
            }),
          ],
        }),
      ],
    })

  // 規格「From a monster's drop to the item」
  it("a drop opens the item over the monster list", async () => {
    await openPage("/info/monsters", { monsters: withDrops("item-4") })
    await press(/史萊姆/)

    await userEvent.click(await within(detail()).findByRole("button", { name: /獸皮/ }))

    expect(detailName()).toBe("獸皮")
    expect(address()).toBe("/info/items/item-4?category=material")
    expect(tab()).toBe("怪物")
    expect(screen.getByRole("region", { name: "中央平原", hidden: true })).toBeInTheDocument()
  })

  // 規格「A drop that is not a public item」
  it("a drop that is not in the item data cannot be selected", async () => {
    await openPage("/info/monsters/monster-1", { monsters: withDrops("item-4", "item-9") })

    await within(detail()).findByRole("button", { name: /獸皮/ })

    expect(rows(part("掉落")!)).toEqual(["獸皮33.3%", "禁區之牙33.3%"])
    expect(within(detail()).queryByRole("button", { name: /禁區之牙/ })).toBeNull()
  })

  // 規格「The other section's data fails」
  it("the drops stay plain when the item data cannot be read", async () => {
    const items = Promise.reject<InfoItemsVo>(new Error("offline"))
    const { getInfoItems } = await openPage("/info/monsters/monster-1", {
      monsters: withDrops("item-4"),
      items,
    })
    await items.catch(() => {})

    expect(getInfoItems).toHaveBeenCalledTimes(1)
    expect(rows(part("掉落")!)).toEqual(["獸皮33.3%"])
    expect(within(detail()).queryByRole("button", { name: /獸皮/ })).toBeNull()
  })

  // 規格「To a place」
  it("a place closes the window and shows its area", async () => {
    await openPage("/info/items/item-1", {
      items: [
        makeInfoItem({
          sources: {
            placeDrops: [
              { placeName: "魔法森林", areaId: "magic", areaName: "魔法王國", denominator: 100 },
            ],
          },
        }),
      ],
    })

    await press(/魔法森林/, detail())

    await loaded()
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(address()).toBe("/info/monsters?area=magic")
    expect(tab()).toBe("怪物")
    expect(screen.getByRole("region", { name: "魔法森林" })).toBeInTheDocument()
  })

  it("a place shows its area even when the monster list was being searched", async () => {
    await openPage("/info/monsters", {
      monsters: withDrops("item-1"),
      items: [
        makeInfoItem({
          sources: {
            placeDrops: [
              { placeName: "中央平原", areaId: "central", areaName: "中央大陸", denominator: 9 },
            ],
          },
        }),
      ],
    })
    await userEvent.type(screen.getByRole("textbox", { name: "怪物名稱" }), "史")
    await press(/史萊姆/)
    await userEvent.click(await within(detail()).findByRole("button", { name: /禁區之牙/ }))

    await press(/中央平原/, detail())

    expect(address()).toBe("/info/monsters")
    expect(screen.getByRole("textbox", { name: "怪物名稱" })).toHaveValue("")
  })

  // 規格「Reloading a detail reached through a link」：重新整理就是同一筆瀏覽紀錄重新打開
  it("a reload shows the list the address belongs to", async () => {
    const { page, ...api } = await openPage("/info/items?category=material")
    await press(/獸皮/)
    await press(/史萊姆/, detail())
    expect(tab()).toBe("道具")

    page.unmount()
    render(<InfoPage api={api} />)
    await loaded()

    expect(detailName()).toBe("史萊姆")
    expect(tab()).toBe("怪物")
    expect(address()).toBe("/info/monsters/monster-1?area=central")
  })
})
