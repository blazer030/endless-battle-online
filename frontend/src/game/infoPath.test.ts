import { describe, expect, test } from "vitest"
import {
  infoPath,
  isInfoPath,
  parseInfoPath,
  withoutDetail,
  type InfoRoute,
  type ItemRoute,
  type MonsterRoute,
} from "./infoPath"

const list: InfoRoute = { section: "jobs", view: "list", jobId: null }
const monsters = (overrides: Partial<MonsterRoute> = {}): MonsterRoute => ({
  section: "monsters",
  area: null,
  stars: 1,
  monsterId: null,
  ...overrides,
})
const items = (overrides: Partial<ItemRoute> = {}): ItemRoute => ({
  section: "items",
  category: null,
  source: null,
  itemId: null,
  ...overrides,
})

describe("the address of the information page", () => {
  // 規格「Paths that name nothing」的例子表
  test.each<[string, string, InfoRoute]>([
    ["/info", "", list],
    ["/info/", "", list],
    ["/info/nothing", "", list],
    ["/info/jobs", "", list],
    ["/info/jobs", "?view=growth", { section: "jobs", view: "growth", jobId: null }],
    ["/info/jobs", "?view=other", list],
    ["/info/jobs/job-10", "", { section: "jobs", view: "list", jobId: "job-10" }],
    ["/info/jobs/job-10", "?view=growth", { section: "jobs", view: "growth", jobId: "job-10" }],
    ["/info/jobs/job-10/more", "", list],
    ["/info/monsters", "", monsters()],
    ["/info/monsters", "?view=growth", monsters()],
    ["/info/monsters", "?area=magic&stars=5", monsters({ area: "magic", stars: 5 })],
    ["/info/monsters", "?area=&stars=9", monsters()],
    ["/info/monsters", "?stars=1.5", monsters()],
    ["/info/monsters/monster-1", "?stars=3", monsters({ stars: 3, monsterId: "monster-1" })],
    ["/info/monsters/monster-1/more", "", list],
    // 規格「Item addresses」；要對過資料的部分在 infoItemPage 測
    ["/info/items", "", items()],
    ["/info/items", "?category=weapon", items({ category: "Weapon" })],
    [
      "/info/items",
      "?category=material&source=drop",
      items({ category: "Material", source: "drop" }),
    ],
    ["/info/items", "?category=refine-stone", items({ category: "RefineStone" })],
    ["/info/items", "?category=sword&source=gift", items()],
    ["/info/items/item-2", "?source=shop", items({ source: "shop", itemId: "item-2" })],
    // 規格「Guide addresses」
    ["/info/guide", "", { section: "guide", topic: "battle" }],
    ["/info/guide/pets", "", { section: "guide", topic: "pets" }],
    ["/info/guide/cooking", "", { section: "guide", topic: "battle" }],
  ])("%s%s names a view", (pathname, search, route) => {
    expect(parseInfoPath(pathname, search)).toEqual(route)
  })

  test.each<[InfoRoute, string]>([
    [list, "/info/jobs"],
    [{ section: "jobs", view: "growth", jobId: null }, "/info/jobs?view=growth"],
    [{ section: "jobs", view: "list", jobId: "job-10" }, "/info/jobs/job-10"],
    [{ section: "jobs", view: "growth", jobId: "job-10" }, "/info/jobs/job-10?view=growth"],
    [monsters(), "/info/monsters"],
    [monsters({ area: "magic", stars: 5 }), "/info/monsters?area=magic&stars=5"],
    [monsters({ stars: 3, monsterId: "monster-1" }), "/info/monsters/monster-1?stars=3"],
    [items(), "/info/items"],
    [items({ category: "Weapon" }), "/info/items"],
    [
      items({ category: "RefineStone", source: "honour" }),
      "/info/items?category=refine-stone&source=honour",
    ],
    [items({ category: "Material", itemId: "item-2" }), "/info/items/item-2?category=material"],
    // 明細開著時預設的分類也寫，重新整理後底下的清單才不會換
    [items({ category: "Weapon", itemId: "item-2" }), "/info/items/item-2?category=weapon"],
    [
      monsters({ area: "central", monsterId: "monster-2" }),
      "/info/monsters/monster-2?area=central",
    ],
    [{ section: "guide", topic: "battle" }, "/info/guide/battle"],
    [{ section: "guide", topic: "forge" }, "/info/guide/forge"],
  ])("a view is written as its address", (route, address) => {
    expect(infoPath(route)).toBe(address)
  })

  test("the list under a detail keeps the rest of the address", () => {
    const area = { area: "magic", stars: 5 }
    expect(withoutDetail(monsters({ ...area, monsterId: "monster-1" }))).toEqual(monsters(area))
    expect(withoutDetail(items({ category: "Key", itemId: "item-2" }))).toEqual(
      items({ category: "Key" }),
    )
    expect(withoutDetail({ section: "jobs", view: "growth", jobId: "job-10" })).toEqual({
      section: "jobs",
      view: "growth",
      jobId: null,
    })
  })

  test.each([
    ["/info", true],
    ["/info/jobs", true],
    ["/", false],
    ["/information", false],
  ])("%s belongs to the information page: %s", (pathname, belongs) => {
    expect(isInfoPath(pathname)).toBe(belongs)
  })
})
