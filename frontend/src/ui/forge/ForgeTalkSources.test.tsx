import { act, screen, within } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import type { ItemSources, RecipeVo, RefineStoneSource } from "../../game/forge"
import type { InventoryVo } from "../../game/inventory"
import { noSources, plainResult } from "../../test/fixtures"
import type { ForgeScreenApi } from "./ForgeTalkScreen"
import {
  allShown,
  click,
  clickAndWait,
  clickInPanel,
  drop,
  fangs,
  inventoryOf,
  panel,
  renderTalkForge,
  rows,
  shown,
  weaponRecipe,
} from "./forgeTalkTesting"
import { bonusOf, ironSword } from "./testing"

// 材料與精鍊石的取得方式、離開再回來（規格 forge-screen）；真的換到別的畫面見 GameScreen

const crystal = drop(8, "水晶之間", 16, 2)

const openRecipe = async (recipes: readonly RecipeVo[], owned = 0) => {
  const forge = await renderTalkForge({
    inventory: inventoryOf([], owned > 0 ? [fangs(owned)] : []),
    recipes,
  })
  click("合成")
  click("武器", "tab")
  click(recipes[0].resultName)
  return forge
}
const sourcesOf = (name: string) => shown("group", `${name}的取得方式`)

test("取得方式一種一行，按了交出要去的地方", async () => {
  const { onOpenSource } = await openRecipe([
    weaponRecipe("a", "鐵刃", {
      drops: [crystal],
      shop: { level: 6, price: 64_348 },
      honour: { exchangeId: "honour-3" },
      boxes: [
        { itemId: "box", name: "精鍊寶盒", honour: { exchangeId: "honour-9" } },
        { itemId: "old", name: "舊寶盒", honour: null },
      ],
    }),
  ])

  expect(sourcesOf("獠牙")).toHaveTextContent(
    "掉落水晶之間 Lv 16商店Lv 664,348 金錢兌換勳章所開出精鍊寶盒種類隨機舊寶盒種類隨機",
  )
  expect(allShown("button", { name: "舊寶盒" })).toEqual([])
  click("水晶之間 Lv 16")
  click("Lv 6")
  click("勳章所")
  click("精鍊寶盒")
  expect(onOpenSource.mock.calls.map(([target]) => target)).toEqual([
    { kind: "place", placeId: 8, subPlace: 2 },
    { kind: "shop", level: 6, itemId: "fang" },
    { kind: "honour", exchangeId: "honour-3" },
    { kind: "honour", exchangeId: "honour-9" },
  ])
})

test("超過 4 個地點先列 3 個，按了就地展開", async () => {
  const drops = Array.from({ length: 11 }, (_, index) => drop(index + 1, `地點${index + 1}`, 1))
  await openRecipe([weaponRecipe("a", "鐵刃", { drops })])
  expect(within(sourcesOf("獠牙")).getAllByRole("button")).toHaveLength(4)

  click("其他 8 處")

  expect(within(sourcesOf("獠牙")).getAllByRole("button")).toHaveLength(11)
})

test("沒有取得方式", async () => {
  await openRecipe([weaponRecipe("a", "鐵刃")])

  expect(sourcesOf("獠牙")).toHaveTextContent("目前沒有取得方式")
  expect(panel()).toHaveTextContent("材料不足")
})

test("配方一張接一張，返回寫上一張、退回原來那張", async () => {
  await openRecipe([
    weaponRecipe("a", "鐵刃", { recipeIds: ["b"] }),
    weaponRecipe("b", "獠牙串", { recipeIds: ["a"] }, { resultCategory: "Material" }),
  ])

  click("配方")
  expect(panel()).toHaveAccessibleName("獠牙串")
  click("配方")
  expect(panel()).toHaveAccessibleName("鐵刃")

  click("上一張")
  click("上一張")
  expect(panel()).toHaveAccessibleName("鐵刃")
  expect(allShown("button", { name: "合成" })).toHaveLength(2)
})

test("裝備成品寫能力、孔數、上限與需要的能力，不夠的標出來", async () => {
  const result = {
    ...plainResult,
    bonus: bonusOf({ attack: 21, spirit: -3 }),
    requires: { strength: 99_999, intelligence: 0, agility: 0, spirit: 0 },
    holes: 1,
    refineMax: 3,
  }
  await openRecipe([weaponRecipe("a", "月牙刀", {}, { result })])

  expect(panel()).toHaveTextContent("物理攻擊+21")
  expect(panel()).toHaveTextContent("精神-3")
  expect(panel()).toHaveTextContent("1 孔精鍊上限 +3")
  expect(panel()).toHaveTextContent("需要力量99999（未達到）")
})

const stone = (
  series: string,
  level: number,
  sources: Partial<ItemSources> = {},
): RefineStoneSource => ({
  itemId: `${series}-${level}`,
  name: `${series}精鍊石LV${level}`,
  level,
  kind: 1,
  refineRanges: [{ stat: "attack", minimum: level, maximum: level + 2 }],
  drops: [],
  sources: { ...noSources, ...sources },
})

test("背包沒有下一級的石頭：列出那一級全部與取得方式，配方2 開對應的配方", async () => {
  const catalogue = [
    stone("白", 1),
    stone("白陽", 2, { recipeIds: ["merge", "combine"] }),
    stone("紅", 2, { drops: [crystal] }),
  ]
  const { api } = await renderTalkForge({
    inventory: inventoryOf([ironSword]),
    api: {
      getRefineStones: vi.fn().mockResolvedValue(catalogue),
      getStoneRecipes: vi
        .fn()
        .mockResolvedValue([weaponRecipe("merge", "同類的"), weaponRecipe("combine", "合出來的")]),
    },
  })
  click("精鍊")
  click("鐵劍 +1")

  expect(panel()).toHaveTextContent("背包裡沒有 Lv 2 精鍊石")
  expect(rows()).toEqual([
    expect.stringMatching(/白陽精鍊石LV2.*合成配方1配方2/),
    expect.stringMatching(/紅精鍊石LV2.*掉落水晶之間/),
  ])
  expect(allShown("button", { name: /精鍊石/ })).toEqual([])

  click("配方2")
  expect(panel()).toHaveAccessibleName("合出來的")
  click("精鍊")
  expect(panel()).toHaveAccessibleName("鐵劍 +1")
  expect(api.refine).not.toHaveBeenCalled()
})

test("從別的地方回來：同一頁，讀到新的才換上", async () => {
  const { api, setAway } = await openRecipe([weaponRecipe("a", "鐵刃")])
  setAway(true)
  expect(allShown("region")).toEqual([])
  vi.mocked(api.getInventory).mockResolvedValue(inventoryOf([], [fangs(1)]))

  setAway(false)
  expect(panel()).toHaveTextContent("0/1")
  await act(async () => {})

  expect(panel()).toHaveAccessibleName("鐵刃")
  expect(panel()).toHaveTextContent("1/1")
})

// 回來的重讀還沒到就動手：失敗照樣換上重讀的，成功則再讀一次（這次的才比操作新）
const actBeforeReload = async (synthesize: ForgeScreenApi["synthesize"]) => {
  const { api, setAway } = await openRecipe([weaponRecipe("a", "鐵刃")], 1)
  vi.mocked(api.synthesize).mockImplementation(synthesize)
  setAway(true)
  let arrive: (inventory: InventoryVo) => void = () => {}
  vi.mocked(api.getInventory).mockReturnValueOnce(
    new Promise((resolve) => {
      arrive = resolve
    }),
  )
  setAway(false)
  clickInPanel("合成")
  await clickAndWait("合成")
  return {
    api,
    arrive: (quantity: number) => act(async () => arrive(inventoryOf([], [fangs(quantity)]))),
  }
}

test("動作失敗時照樣換上重讀到的", async () => {
  const { arrive } = await actBeforeReload(vi.fn().mockRejectedValue(new Error("offline")))

  await arrive(2)

  // 後面的清單與頁面都換上了
  expect(screen.getAllByText("2/1")).toHaveLength(2)
})

test("動作成功時不用較舊的重讀，再讀一次", async () => {
  const { api, arrive } = await actBeforeReload(
    vi.fn().mockResolvedValue({
      successes: 1,
      attempts: 1,
      cost: 1000,
      inventory: inventoryOf([], [fangs(3)]),
    }),
  )
  vi.mocked(api.getInventory).mockResolvedValue(inventoryOf([], [fangs(4)]))

  await arrive(2)

  expect(screen.queryByText("2/1")).not.toBeInTheDocument()
  expect(screen.getAllByText("4/1")).toHaveLength(2)
})
