import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import {
  RecipeVo,
  type DropPlace,
  type ItemSources,
  type RefineStoneSource,
} from "../../game/forge"
import type { InventoryVo } from "../../game/inventory"
import { makeItem, noSources, plainResult } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { ForgeScreen, type ForgeScreenApi, type LedgerBookFactory } from "./ForgeScreen"
import {
  bonusOf,
  createForgeApi,
  forgeInventoryWith,
  ironSword,
  leatherCap,
  smithy,
} from "./testing"

// 配方卡、精鍊卡的取得方式（規格 forge-screen）；離開鐵舖再回來的部分見 GameScreen

const noAnimation: LedgerBookFactory = async () => null

const drop = (
  placeId: number,
  placeName: string,
  recommendedMinimum: number,
  subPlace: number | null = null,
): DropPlace => ({ placeId, placeName, areaId: "central", subPlace, recommendedMinimum })
const crystal = drop(8, "水晶之間", 16, 2)
const manyPlaces = Array.from({ length: 11 }, (_, index) =>
  drop(index + 1, `地點${index + 1}`, index * 10 + 1),
)

const recipe = (
  id: string,
  resultName: string,
  sources: Partial<ItemSources>,
  overrides: Partial<Parameters<typeof RecipeVo.create>[0]> = {},
) =>
  RecipeVo.create({
    id,
    resultItemId: `item-${id}`,
    resultName,
    resultCategory: "Weapon",
    resultQuantity: 1,
    materials: [
      { itemId: "fang", name: "獠牙", quantity: 1, sources: { ...noSources, ...sources } },
    ],
    result: plainResult,
    successRate: 60,
    costPerAttempt: 1000,
    requiredMission: null,
    ...overrides,
  })

const fangs = (quantity: number) =>
  makeItem({ inventoryId: 60, itemId: "fang", name: "獠牙", category: "Material", quantity })

const renderForge = async (overrides: Partial<ForgeScreenApi> = {}) => {
  const onOpenSource = vi.fn()
  render(
    <StageContext value={{ height: 780, scale: 1 }}>
      <ForgeScreen
        api={createForgeApi(overrides)}
        character={smithy}
        onCharacterChange={vi.fn()}
        onBack={vi.fn()}
        onOpenSource={onOpenSource}
        createLedgerBook={noAnimation}
      />
    </StageContext>,
  )
  await act(async () => {})
  return onOpenSource
}

const click = (name: string | RegExp, scope: HTMLElement = document.body) =>
  fireEvent.click(within(scope).getByRole("button", { name }))

const openRecipe = async (recipes: readonly RecipeVo[], owned = 0) => {
  const onOpenSource = await renderForge({
    getRecipes: vi.fn().mockResolvedValue(recipes),
    getInventory: vi
      .fn()
      .mockResolvedValue(forgeInventoryWith({ bag: owned > 0 ? [fangs(owned)] : [] })),
  })
  click("合成")
  click("合成")
  fireEvent.click(screen.getByRole("tab", { name: "武器" }))
  click(new RegExp(`^${recipes[0].resultName}，`))
  return onOpenSource
}
const card = () => screen.getByRole("group", { name: "配方卡" })
const sourcesOf = (name: string) => within(card()).getByRole("group", { name: `${name}的取得方式` })

// 規格「Sources of a material」＋按了交出要去的地方
test("RecipeCard_ListsDropShopHonourAndRecipeSources", async () => {
  const onOpenSource = await openRecipe([
    recipe("a", "鐵刃", {
      drops: [crystal],
      shop: { level: 6, price: 64_348 },
      honour: { exchangeId: "honour-3" },
    }),
  ])

  expect(sourcesOf("獠牙")).toHaveTextContent(
    "掉落水晶之間 Lv 16 ›商店Lv 6 ›64,348 金錢兌換勳章所 ›",
  )

  click("水晶之間 Lv 16", card())
  click("Lv 6", card())
  click("勳章所", card())
  expect(onOpenSource.mock.calls.map(([target]) => target)).toEqual([
    { kind: "place", placeId: 8, subPlace: 2 },
    { kind: "shop", level: 6, itemId: "fang" },
    { kind: "honour", exchangeId: "honour-3" },
  ])
})

// 規格「More than four drop places」
test("RecipeCard_ExpandsMoreThanFourDropPlacesInPlace", async () => {
  await openRecipe([recipe("a", "鐵刃", { drops: manyPlaces })])

  expect(within(sourcesOf("獠牙")).getAllByRole("button")).toHaveLength(4)
  click("其他 8 處", card())

  expect(within(sourcesOf("獠牙")).getAllByRole("button")).toHaveLength(11)
  expect(within(card()).queryByRole("button", { name: /其他/ })).not.toBeInTheDocument()
})

// 規格「A material without a source」「A short material is red」（紅字以 class 判斷）
test("RecipeCard_MaterialWithoutASource", async () => {
  await openRecipe([recipe("a", "鐵刃", {})])

  expect(sourcesOf("獠牙")).toHaveTextContent("目前沒有取得方式")
  expect(within(sourcesOf("獠牙")).queryByRole("button")).not.toBeInTheDocument()
  expect(within(card()).getByText("0/1")).toHaveClass("forge-card__short")
})

// 規格「Following a recipe and coming back」「Closing from a followed recipe」
test("RecipeCard_FollowsARecipeAndComesBackWithTheCount", async () => {
  const first = recipe("a", "鐵刃", { recipeId: "b" })
  const second = recipe("b", "獠牙串", { drops: [crystal] }, { resultCategory: "Material" })
  await openRecipe([first, second], 5)
  expect(within(card()).queryByRole("button", { name: "上一張" })).not.toBeInTheDocument()
  click("增加", card())
  click("增加", card())

  click("配方", card())

  expect(card()).toHaveTextContent("獠牙串")
  expect(screen.getByRole("tab", { name: "武器" })).toHaveAttribute("aria-selected", "true")

  click("上一張", card())

  expect(card()).toHaveTextContent("鐵刃")
  expect(within(card()).getByLabelText("次數")).toHaveTextContent("3")
  expect(within(card()).queryByRole("button", { name: "上一張" })).not.toBeInTheDocument()

  click("配方", card())
  click("取消選取", card())

  expect(screen.queryByRole("group", { name: "配方卡" })).not.toBeInTheDocument()
  expect(screen.getByRole("list", { name: "配方" })).toBeInTheDocument()
})

// 規格「Details of an equipment result」「A material result has no details」
test("RecipeCard_ShowsTheDetailsOfAnEquipmentResult", async () => {
  const requires = { strength: 19, intelligence: 0, agility: 0, spirit: 0 }
  const result = {
    bonus: bonusOf({ attack: 21 }),
    requires,
    holes: 1,
    refineMax: 3,
    stone: null,
    refine: null,
  }
  const moon = recipe("a", "月牙刀", { recipeId: "b" }, { result })
  const string = recipe("b", "獠牙串", {}, { resultCategory: "Material" })
  await openRecipe([moon, string])

  const details = within(card()).getByRole("group", { name: "成品能力" })
  expect(details).toHaveTextContent("物理攻擊+21")
  expect(details).toHaveTextContent("需要 力量 191 孔精鍊上限 +3")

  click("配方", card())

  expect(within(card()).queryByRole("group", { name: "成品能力" })).not.toBeInTheDocument()
})

const stoneOf = (
  kind: number,
  series: string,
  level: number,
  drops: readonly DropPlace[] = [],
): RefineStoneSource => ({
  itemId: `${series}-${level}`,
  name: `${series}精鍊石LV${level}`,
  level,
  kind,
  refineRanges: [{ stat: "attack", minimum: level, maximum: level + 2 }],
  drops,
  sources: { ...noSources, drops },
})
const plain = drop(1, "平原", 1)
const catalog = [
  stoneOf(1, "白", 1, [plain]),
  stoneOf(1, "白", 2),
  stoneOf(2, "黑", 1),
  stoneOf(2, "黑", 2),
  stoneOf(3, "紅", 1, [plain]),
  stoneOf(3, "紅", 2),
]
const refineCard = () => screen.getByRole("group", { name: "精鍊卡" })

// 規格「No level 1 stone」「The maximum is under the name」
test("RefineCard_WithoutLevelOneStonesListsWhereTheyDrop", async () => {
  const onOpenSource = await renderForge({
    getInventory: vi.fn().mockResolvedValue(forgeInventoryWith({ worn: [leatherCap] })),
    getRefineStones: vi.fn().mockResolvedValue(catalog),
  })
  click("精鍊")
  click("皮帽，裝備中，精鍊上限 +2")

  expect(refineCard()).toHaveTextContent("頭部・裝備中・上限 +2")
  expect(refineCard()).toHaveTextContent("目前加成無")
  expect(refineCard()).toHaveTextContent("Lv 1 精鍊石")
  expect(refineCard()).toHaveTextContent("白精鍊石LV1")
  expect(refineCard()).not.toHaveTextContent("黑精鍊石LV1")
  expect(within(refineCard()).getByRole("button", { name: "精鍊" })).toBeDisabled()

  const white = within(refineCard()).getByRole("group", { name: "白精鍊石LV1的取得方式" })
  click("平原 Lv 1", white)
  expect(onOpenSource).toHaveBeenCalledWith({ kind: "place", placeId: 1, subPlace: null })
})

// 規格「No stone of a higher level」「Going to merge」
test("RefineCard_GoesToMergeTheLowerStones", async () => {
  const red = makeItem({
    inventoryId: 70,
    itemId: "紅-1",
    name: "紅精鍊石LV1",
    category: "RefineStone",
    refineStoneLevel: 1,
    quantity: 4,
  })
  await renderForge({
    getInventory: vi.fn().mockResolvedValue(forgeInventoryWith({ worn: [ironSword], bag: [red] })),
    getRefineStones: vi.fn().mockResolvedValue(catalog),
  })
  click("精鍊")
  click("鐵劍 +1，裝備中，精鍊上限 +3")

  expect(refineCard()).toHaveTextContent(
    /紅精鍊石LV2.*合成紅精鍊石LV1 4\/2去合成 ›.*白精鍊石LV2.*合成白精鍊石LV1 0\/2/,
  )

  click("去合成", refineCard())

  expect(screen.queryByRole("group", { name: "精鍊卡" })).not.toBeInTheDocument()
  expect(screen.getByRole("tab", { name: "精鍊石" })).toHaveAttribute("aria-selected", "true")
  const merge = screen.getByRole("group", { name: "精鍊石卡" })
  expect(merge).toHaveTextContent("紅精鍊石LV1")
  expect(within(merge).getByRole("button", { name: "同類" })).toHaveAttribute(
    "aria-pressed",
    "true",
  )
})

// 從別的地方回來的重讀還沒到就動手：失敗照樣換上重讀的，成功則再讀一次（這次的才比操作新）
const fang = (quantity: number) => forgeInventoryWith({ bag: [fangs(quantity)] })

const returnWithPendingReload = async (synthesize: ForgeScreenApi["synthesize"]) => {
  const api = createForgeApi({
    getRecipes: vi.fn().mockResolvedValue([recipe("a", "鐵刃", {})]),
    getInventory: vi.fn().mockResolvedValue(fang(1)),
    synthesize,
  })
  const screenOf = (away: boolean) => (
    <StageContext value={{ height: 780, scale: 1 }}>
      <ForgeScreen
        api={api}
        character={smithy}
        onCharacterChange={vi.fn()}
        onBack={vi.fn()}
        away={away}
        onOpenSource={vi.fn()}
        createLedgerBook={noAnimation}
      />
    </StageContext>
  )
  const { rerender } = render(screenOf(false))
  await act(async () => {})
  click("合成")
  click("合成")
  fireEvent.click(screen.getByRole("tab", { name: "武器" }))
  click(/^鐵刃，/)
  rerender(screenOf(true))
  let arrive: (inventory: InventoryVo) => void = () => {}
  vi.mocked(api.getInventory).mockReturnValueOnce(
    new Promise((resolve) => {
      arrive = resolve
    }),
  )
  rerender(screenOf(false))
  click("合成", card())
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
  return { api, arrive: (inventory: InventoryVo) => act(async () => arrive(inventory)) }
}

test("ForgeScreen_AFailedActionKeepsTheReloadAfterReturning", async () => {
  const { arrive } = await returnWithPendingReload(vi.fn().mockRejectedValue(new Error("offline")))

  await arrive(fang(2))

  expect(screen.getByText("2/1")).toBeInTheDocument()
})

test("ForgeScreen_ASuccessfulActionReadsAgainInsteadOfTheOlderReload", async () => {
  const { api, arrive } = await returnWithPendingReload(
    vi.fn().mockResolvedValue({ successes: 1, attempts: 1, cost: 1000, inventory: fang(3) }),
  )
  vi.mocked(api.getInventory).mockResolvedValue(fang(4))

  await arrive(fang(2))

  expect(screen.queryByText("2/1")).not.toBeInTheDocument()
  expect(screen.getByText("4/1")).toBeInTheDocument()
})
