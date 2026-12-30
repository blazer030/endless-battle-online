import { act, fireEvent, screen, within } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { emptyBonus, makeInventory, makeItem, noSources, plainResult } from "../../test/fixtures"
import {
  allShown,
  click,
  clickAndWait,
  clickInPanel,
  fangs,
  inventoryOf,
  optionNames,
  panel,
  renderForge,
  rows,
  shown,
  weaponRecipe,
} from "./forgeScreenTesting"
import { ironSword, leatherCap, silverRing } from "./testing"
import { pressBack } from "../../test/deviceBack"

// 鐵舖的入口、換頁、讀取與清單（規格 forge-screen）

const staff = makeItem({
  inventoryId: 5,
  itemId: "staff",
  name: "木杖",
  refineLevel: 1,
  holes: 3,
  sockets: [
    {
      hole: 1,
      stoneId: "attack-1",
      stoneName: "物理攻擊魔石LV1",
      kind: "physicalAttack",
      rolled: { ...emptyBonus, attack: 5 },
    },
  ],
})
const bagStaff = (inventoryId: number, name: string) =>
  makeItem({ inventoryId, itemId: name, name, holes: 1 })

test("選了選項換成那個清單，返回寫鐵舖", async () => {
  await renderForge()
  expect(screen.getByText(/爐子剛燒旺/)).toBeInTheDocument()
  expect(optionNames()).toEqual(["市集", "精鍊", "鑲嵌", "合成"])

  click("鑲嵌")

  expect(panel()).toHaveAccessibleName("鑲嵌")
  expect(shown("button", "鐵舖")).toBeInTheDocument()
  expect(allShown("button", { name: "精鍊" })).toEqual([])
})

test("返回一次退一層，最後回到市集", async () => {
  const { onBack } = await renderForge({ inventory: inventoryOf([staff]) })
  click("鑲嵌")
  click(/木杖 \+1/)
  fireEvent.click(allShown("button", { name: "空孔" })[0])
  expect(panel()).toHaveAccessibleName("第 2 孔")

  click("木杖")
  click("鑲嵌")
  click("鐵舖")
  expect(optionNames()).toEqual(["市集", "精鍊", "鑲嵌", "合成"])

  click("市集")
  expect(onBack).toHaveBeenCalledOnce()
})

test("回到清單時分頁照舊", async () => {
  await renderForge({ inventory: inventoryOf([], [leatherCap]) })
  click("精鍊")
  click("頭部", "tab")
  click(/皮帽/)

  click("精鍊")

  expect(shown("tab", "頭部")).toHaveAttribute("aria-selected", "true")
  expect(rows()).toHaveLength(1)
})

test("精鍊清單沒有飾品分頁；身上的排前面、寫裝備中", async () => {
  await renderForge({
    inventory: inventoryOf([ironSword, silverRing], [bagStaff(7, "長槍"), bagStaff(8, "短弓")]),
  })
  click("精鍊")

  expect(allShown("tab").map((tab) => tab.textContent)).toEqual([
    "武器",
    "頭部",
    "身體",
    "手部",
    "腳部",
  ])
  const pinned = shown("button", /鐵劍 \+1/)
  expect(pinned).toHaveTextContent("裝備中")
  expect(pinned).toHaveTextContent("上限 +3")
  expect(pinned.closest("li")).toBeNull()
  expect(rows()).toEqual([expect.stringContaining("長槍"), expect.stringContaining("短弓")])
})

test("鑲嵌清單寫孔數與鑲上的能力，沒有孔的也能打開", async () => {
  await renderForge({ inventory: inventoryOf([staff], [silverRing]) })
  click("鑲嵌")
  const row = shown("button", /木杖/)
  expect(row).toHaveTextContent("物理攻擊+5")
  expect(row).toHaveTextContent("孔 1/3")

  click("飾品", "tab")
  expect(shown("button", "銀戒指")).toHaveTextContent("無孔")
  click("銀戒指")

  expect(panel()).toHaveTextContent("沒有孔")
})

test("失效的裝備寫失效，照樣能打開", async () => {
  const boots = makeItem({ inventoryId: 9, name: "皮靴", category: "Foot", refineMax: 3 })
  await renderForge({
    inventory: makeInventory([], {
      equipment: [{ slot: "Foot", item: boots, active: false }],
    }),
  })
  click("精鍊")
  click("腳部", "tab")

  expect(shown("button", "皮靴")).toHaveTextContent("失效")
  click("皮靴")

  expect(panel()).toHaveTextContent("Lv 1 精鍊石")
})

test.each([
  ["精鍊", "手部", "沒有可精鍊的裝備"],
  ["鑲嵌", "手部", "沒有可鑲嵌的裝備"],
  ["合成", "其他", "沒有配方"],
])("%s清單的空分頁", async (list, tab, text) => {
  await renderForge()
  click(list)
  click(tab, "tab")

  expect(panel()).toHaveTextContent(text)
})

test("讀取中：選項能用，清單是空白列、金錢是 —", async () => {
  await renderForge({ api: { getInventory: vi.fn(() => new Promise<never>(() => {})) } })
  click("精鍊")

  expect(screen.getByTestId("placeholder-rows").children).toHaveLength(6)
  expect(screen.getByText("—")).toBeInTheDocument()
  expect(screen.getAllByRole("status", { name: "讀取中" })).toHaveLength(1)
})

test("讀取失敗由洛岡說，後面照舊；再試一次五個都重讀", async () => {
  const getStoneRecipes = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue([])
  const { api } = await renderForge({ api: { getStoneRecipes } })

  expect(screen.getByRole("alert")).toHaveTextContent("讀取失敗")
  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
  expect(screen.queryByRole("status", { name: "讀取中" })).not.toBeInTheDocument()
  expect(screen.getByText(/爐子出了點毛病/)).toBeInTheDocument()
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  expect(optionNames()).toEqual(["再試一次", "回市集"])

  await clickAndWait("再試一次")

  for (const read of [
    api.getMyCharacter,
    api.getInventory,
    api.getRecipes,
    api.getStoneRecipes,
    api.getRefineStones,
  ])
    expect(read).toHaveBeenCalledTimes(2)
  expect(screen.queryByText("讀取失敗")).not.toBeInTheDocument()
  expect(optionNames()).toEqual(["市集", "精鍊", "鑲嵌", "合成"])
})

test("在清單上讀取失敗：重試成功後留在清單", async () => {
  let fail: (error: Error) => void = () => {}
  const getInventory = vi
    .fn()
    .mockReturnValueOnce(
      new Promise((_, reject) => {
        fail = reject
      }),
    )
    .mockResolvedValue(inventoryOf([ironSword]))
  await renderForge({ api: { getInventory } })
  click("精鍊")
  await act(async () => fail(new Error("offline")))
  expect(screen.getByTestId("placeholder-rows")).toBeInTheDocument()

  await clickAndWait("再試一次")

  expect(shown("button", /鐵劍 \+1/)).toBeInTheDocument()
})

test("讀取失敗可以回市集", async () => {
  const { onBack } = await renderForge({
    api: { getRecipes: vi.fn().mockRejectedValue(new Error("offline")) },
  })

  click("回市集")

  expect(onBack).toHaveBeenCalledOnce()
})

test("配方列寫材料、可以做幾次；鎖住的寫任務、不寫次數", async () => {
  await renderForge({
    inventory: inventoryOf([], [fangs(2)]),
    recipes: [
      weaponRecipe("a", "鐵刃"),
      weaponRecipe(
        "b",
        "玉刀",
        {},
        { requiredMission: { id: "m", title: "玉鋼之力", completed: false } },
      ),
    ],
  })
  click("合成")
  expect(shown("tab", "魔石")).toHaveAttribute("aria-selected", "true")
  click("武器", "tab")

  expect(rows()).toEqual([
    expect.stringMatching(/鐵刃.*可以做 2.*60%.*獠牙 ?2\/1/),
    expect.stringMatching(/玉刀.*需完成「玉鋼之力」/),
  ])
  expect(rows()[1]).not.toContain("可以做")

  click("玉刀")
  expect(panel()).toHaveAccessibleName("玉刀")
  expect(within(panel()).getByRole("button", { name: "合成" })).toBeDisabled()
})

test.each([1, 0])("RecipeCount_ExcludesProtectedEquipment (%i unlocked)", async (unlocked) => {
  const locked = makeItem({ inventoryId: 1, locked: true })
  const bag = [locked, ...(unlocked ? [makeItem({ inventoryId: 2 })] : [])]
  const material = { itemId: locked.itemId, name: locked.name, quantity: 1, sources: noSources }
  await renderForge({
    inventory: inventoryOf([makeItem({ inventoryId: 3 })], bag),
    recipes: [weaponRecipe("reforge", "鐵刃", {}, { materials: [material] })],
  })

  click("合成")
  click("武器", "tab")
  expect(rows()[0]).toContain(`${unlocked}/1`)
  if (unlocked) expect(rows()[0]).toContain("可以做 1")
  else expect(rows()[0]).not.toContain("可以做")

  click("鐵刃")
  const page = within(panel())
  expect(page.getByText(`${unlocked}/1`)).toHaveAttribute("data-tone", unlocked ? "plain" : "bad")
  expect(page.getByText(unlocked ? "可以做 1 次" : "材料不足")).toBeInTheDocument()
  const action = page.getByRole("button", { name: "合成" })
  if (unlocked) expect(action).toBeEnabled()
  else expect(action).toBeDisabled()
})

test.each<[string, boolean]>([
  ["MISSING_MATERIALS", false],
  ["CONCURRENT_UPDATE", false],
  ["CONCURRENT_UPDATE", true],
])("合成遭拒後重讀背包，鎖定的劍不能再送出 %s，需重試 %s", async (reason, needsRetry) => {
  const sword = makeItem()
  const material = { itemId: sword.itemId, name: sword.name, quantity: 1, sources: noSources }
  const { api } = await renderForge({
    inventory: makeInventory([sword]),
    recipes: [weaponRecipe("reforge", "鐵刃", {}, { materials: [material] })],
  })
  click("合成")
  click("武器", "tab")
  click("鐵刃")
  clickInPanel("合成")
  vi.mocked(api.synthesize).mockRejectedValue(new ApiError(409, [reason]))
  vi.mocked(api.getInventory).mockResolvedValue(makeInventory([{ ...sword, locked: true }]))
  if (needsRetry) vi.mocked(api.getInventory).mockRejectedValueOnce(new Error("offline"))

  await clickAndWait("合成")

  expect(api.getInventory).toHaveBeenCalledTimes(2)
  click("繼續")
  if (needsRetry) {
    expect(optionNames()).toEqual(["再試一次", "回市集"])
    await clickAndWait("再試一次")
    expect(api.getInventory).toHaveBeenCalledTimes(3)
  } else {
    expect(shown("button", "合成")).toBeDisabled()
    click("取消")
  }
  expect(panel()).toHaveTextContent("材料不足")
  expect(api.synthesize).toHaveBeenCalledTimes(1)
})

const stoneRecipe = (level: number) =>
  weaponRecipe(
    `stone-merge-white-${level}`,
    `白精鍊石LV${level}`,
    {},
    {
      resultCategory: "RefineStone",
      result: { ...plainResult, refine: { level, kind: 1, refineRanges: [] } },
      materials: [
        {
          itemId: `white-${level - 1}`,
          name: `白精鍊石LV${level - 1}`,
          quantity: 2,
          sources: noSources,
        },
      ],
      successRate: 100,
      costPerAttempt: 0,
    },
  )

test.each([
  [2, "Lv 2", ["白精鍊石LV2"]],
  [0, "Lv 1", []],
])("有 %i 顆 LV1 時精鍊石分頁停在%s", async (quantity, level, names) => {
  const white = makeItem({
    inventoryId: 70,
    itemId: "white-1",
    category: "RefineStone",
    refineStoneLevel: 1,
    quantity,
  })
  await renderForge({
    inventory: inventoryOf([], quantity > 0 ? [white] : []),
    api: { getStoneRecipes: vi.fn().mockResolvedValue([stoneRecipe(2), stoneRecipe(3)]) },
  })
  click("合成")
  click("精鍊石", "tab")

  expect(shown("button", level)).toHaveAttribute("aria-pressed", "true")
  expect(within(panel()).queryAllByRole("listitem")).toHaveLength(names.length)

  click("Lv 3")
  expect(rows()).toEqual([expect.stringContaining("白精鍊石LV3")])
})

// 規格 device-back-key：去別的地方時鐵舖只是藏起來，它的層都不算數
test("藏起來時手機返回鍵不歸鐵舖，回來才歸它", async () => {
  const { onBack, setAway } = await renderForge({
    api: { getRecipes: vi.fn().mockRejectedValue(new Error("offline")) },
  })

  setAway(true)
  expect(pressBack()).toBe("none")

  setAway(false)
  expect(pressBack()).toBe("done")
  expect(onBack).toHaveBeenCalledTimes(1)
})
