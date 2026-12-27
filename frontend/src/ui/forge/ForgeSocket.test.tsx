import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { ForgeResultVo, UnsocketVo } from "../../game/forge"
import type { InventoryItem, InventoryVo } from "../../game/inventory"
import { makeCharacter } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { ForgeScreen, type ForgeScreenApi, type LedgerBookFactory } from "./ForgeScreen"
import {
  attackStoneLevel1,
  attackStoneLevel3,
  bonusOf,
  createForgeApi,
  damageStone,
  driller,
  forgeInventoryWith,
  lifeStone,
  spiritStone,
  oakStaff,
  remover,
  silverRing,
  smithy,
} from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const flush = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const noAnimation: LedgerBookFactory = async () => null
const settle = () => flush(5000)

const withInventory = (inventory: InventoryVo, overrides: Partial<ForgeScreenApi> = {}) =>
  createForgeApi({ getInventory: vi.fn().mockResolvedValue(inventory), ...overrides })

// 鑲嵌在右邊：點一下換到中間，再點一下翻開
const renderSocket = async (api: ForgeScreenApi) => {
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <ForgeScreen
        api={api}
        character={smithy}
        onCharacterChange={vi.fn()}
        onBack={vi.fn()}
        onOpenSource={vi.fn()}
        createLedgerBook={noAnimation}
      />
    </StageContext>,
  )
  await flush()
  fireEvent.click(screen.getByRole("button", { name: "鑲嵌" }))
  fireEvent.click(screen.getByRole("button", { name: "鑲嵌" }))
  return api
}

const card = () => screen.getByRole("group", { name: "鑲嵌卡" })
const inCard = (name: string | RegExp) => within(card()).getByRole("button", { name })
const result = () => screen.getByRole("dialog")
const rowValue = (label: string) =>
  within(result()).getByText(label).nextElementSibling?.textContent ?? null
const cellLabels = () =>
  within(screen.getByRole("group", { name: "裝備" }))
    .getAllByRole("button")
    .map((cell) => cell.getAttribute("aria-label"))

const staffLabel = "橡木杖，裝備中，3 孔"
const ringLabel = "銀戒指，裝備中，0 孔"
const openStaff = () => fireEvent.click(screen.getByRole("button", { name: staffLabel }))

const staffWith = (overrides: Partial<InventoryItem>) => ({ ...oakStaff, ...overrides })
const baseInventory = (bag: InventoryItem[] = [damageStone, spiritStone, remover(1)]) =>
  forgeInventoryWith({ worn: [oakStaff, silverRing], bag })

// 規格「Equipment pages」：鑲嵌頁有飾品，格子標「鑲了幾顆／孔數」，沒孔的標「無孔」
test("SocketLedger_ListsAccessoriesAndTagsHoles", async () => {
  await renderSocket(withInventory(baseInventory()))

  expect(
    within(screen.getByRole("tablist", { name: "分類" }))
      .getAllByRole("tab")
      .map((tab) => tab.getAttribute("aria-label")),
  ).toEqual(["全部", "武器", "頭部", "身體", "手部", "腳部", "飾品"])
  expect(cellLabels()).toEqual([staffLabel, ringLabel])
  const staff = screen.getByRole("button", { name: staffLabel })
  expect(within(staff).getByText("1/3")).toBeInTheDocument()
  expect(
    within(screen.getByRole("button", { name: ringLabel })).getByText("無孔"),
  ).toBeInTheDocument()
})

// 規格「Equipment pages」：兩段都空時鑲嵌頁寫一行字、不出小標
test("SocketLedger_NothingToSocket", async () => {
  await renderSocket(withInventory(forgeInventoryWith({ bag: [damageStone] })))

  expect(screen.getByRole("group", { name: "裝備" })).toHaveTextContent(/^沒有可鑲嵌的裝備。$/)
  expect(screen.queryByRole("heading", { name: "裝備中" })).toBeNull()
  expect(screen.queryByRole("heading", { name: "背包" })).toBeNull()
})

// 規格「Duplicate stone is disabled」
test("SocketCard_DuplicateStoneIsDisabled", async () => {
  await renderSocket(withInventory(baseInventory()))
  openStaff()

  expect(inCard("孔 1 傷害魔石")).toHaveTextContent("物理攻擊 +12")
  const holes = within(card()).getAllByTestId("hole")
  expect(holes.map((hole) => hole.dataset.stone)).toEqual(["item-801", undefined, undefined])
  fireEvent.click(inCard("孔 2 空孔"))

  expect(inCard("鑲嵌 傷害魔石")).toBeDisabled()
  expect(card()).toHaveTextContent("這件已經鑲了一顆")
  expect(inCard("鑲嵌 精神魔石")).toBeEnabled()
})

// 規格「Duplicate stone is disabled」：鑲了 LV1 物理攻擊，背包裡同種類的每一級都停用
test("SocketCard_EveryLevelOfTheSameKindIsDisabled", async () => {
  const staff = staffWith({
    sockets: [
      {
        hole: 1,
        stoneId: attackStoneLevel1.itemId,
        stoneName: attackStoneLevel1.name,
        kind: "physicalAttack",
        rolled: bonusOf({ attack: 10 }),
      },
    ],
  })
  await renderSocket(
    withInventory(
      forgeInventoryWith({ worn: [staff], bag: [attackStoneLevel1, attackStoneLevel3, lifeStone] }),
    ),
  )
  openStaff()
  fireEvent.click(inCard("孔 2 空孔"))

  expect(inCard("鑲嵌 物理攻擊魔石LV1")).toBeDisabled()
  expect(inCard("鑲嵌 物理攻擊魔石LV3")).toBeDisabled()
  expect(within(card()).getAllByText("這件已經鑲了一顆")).toHaveLength(2)
  expect(inCard("鑲嵌 生命魔石LV1")).toBeEnabled()
})

// 規格「Forge scroll hints」：展開孔讓卡內變長時，不用捲動就出現往下的箭頭；收起後消失
test("SocketCard_ScrollHintFollowsTheExpandedHole", async () => {
  await renderSocket(withInventory(baseInventory()))
  openStaff()
  const body = card().querySelector(".forge-card__body") as HTMLElement
  Object.defineProperty(body, "clientHeight", { configurable: true, value: 300 })
  Object.defineProperty(body, "scrollHeight", {
    configurable: true,
    get: () => body.querySelectorAll("button").length * 70,
  })

  fireEvent.click(inCard("孔 2 空孔"))
  expect(screen.getByTestId("card-down")).toBeInTheDocument()

  fireEvent.click(inCard("孔 2 空孔"))
  expect(screen.queryByTestId("card-down")).not.toBeInTheDocument()
})

// 沒有魔石時那個孔寫一句話
test("SocketCard_NoMagicStoneSaysSo", async () => {
  await renderSocket(withInventory(baseInventory([])))
  openStaff()

  fireEvent.click(inCard("孔 2 空孔"))

  expect(card()).toHaveTextContent("背包裡沒有魔石。")
})

// 鑲嵌：送出那個孔與魔石，結果彈窗只有「確定」；之後展開的孔收起
test("Socket_SendsTheStoneAndCollapsesTheHole", async () => {
  const socketed = staffWith({
    sockets: [
      ...oakStaff.sockets,
      {
        hole: 2,
        stoneId: spiritStone.itemId,
        stoneName: "精神魔石",
        kind: null,
        rolled: bonusOf({ spirit: 30 }),
      },
    ],
  })
  const socket = vi.fn().mockResolvedValue(
    ForgeResultVo.create({
      success: true,
      inventory: forgeInventoryWith({
        worn: [socketed, silverRing],
        bag: [damageStone, remover(1)],
      }),
    }),
  )
  await renderSocket(withInventory(baseInventory(), { socket }))
  openStaff()
  fireEvent.click(inCard("孔 2 空孔"))

  fireEvent.click(inCard("鑲嵌 精神魔石"))
  await settle()

  expect(socket).toHaveBeenCalledWith(oakStaff.inventoryId, 2, spiritStone.inventoryId)
  expect(result()).toHaveAccessibleName("鑲嵌完成")
  expect(rowValue("鑲上")).toBe("精神魔石")
  expect(within(result()).getAllByTestId("hole")).toHaveLength(3)
  expect(within(result()).queryByRole("button", { name: /^再/ })).not.toBeInTheDocument()

  fireEvent.click(within(result()).getByRole("button", { name: "確定" }))
  await settle()

  expect(inCard("孔 2 精神魔石")).toHaveAttribute("aria-pressed", "false")
  expect(within(card()).queryByRole("button", { name: /^鑲嵌 / })).not.toBeInTheDocument()
})

const removed = (recovered: boolean) =>
  UnsocketVo.create({
    success: true,
    recovered,
    inventory: forgeInventoryWith({
      worn: [staffWith({ sockets: [] }), silverRing],
      bag: recovered ? [{ ...damageStone, quantity: 3 }, spiritStone] : [damageStone, spiritStone],
    }),
  })

// 點有魔石的孔：拆下列（分離魔石LV1、持有與回收率）；拆下後回收
test("Unsocket_RecoveredStoneGoesBackToTheBag", async () => {
  const unsocket = vi.fn().mockResolvedValue(removed(true))
  await renderSocket(withInventory(baseInventory(), { unsocket }))
  openStaff()

  fireEvent.click(inCard("孔 1 傷害魔石"))
  expect(card()).toHaveTextContent("分離魔石LV1")
  expect(card()).toHaveTextContent("持有 1・回收 24%")
  fireEvent.click(inCard("拆下魔石"))
  await settle()

  expect(unsocket).toHaveBeenCalledWith(oakStaff.inventoryId, 1)
  expect(result()).toHaveAccessibleName("魔石回收了")
  expect(rowValue("回收")).toBe("回到背包")
  expect(rowValue("用掉")).toBe("分離魔石LV1")
  expect(within(result()).queryByRole("button", { name: /^再/ })).not.toBeInTheDocument()
})

// 規格 forge-screen：拆的是身上的裝備時，後端可能把目前 HP 壓到新上限，成功後重讀角色、城鎮 HP 條跟著換
test("Unsocket_WornEquipmentReloadsTheCharacter", async () => {
  const lowered = makeCharacter({ name: "收尾者", money: 52_300, healthPoints: 40 })
  const getMyCharacter = vi.fn().mockResolvedValueOnce(smithy).mockResolvedValue(lowered)
  const onCharacterChange = vi.fn()
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <ForgeScreen
        api={withInventory(baseInventory(), {
          getMyCharacter,
          unsocket: vi.fn().mockResolvedValue(removed(true)),
        })}
        character={smithy}
        onCharacterChange={onCharacterChange}
        onBack={vi.fn()}
        onOpenSource={vi.fn()}
        createLedgerBook={noAnimation}
      />
    </StageContext>,
  )
  await flush()
  fireEvent.click(screen.getByRole("button", { name: "鑲嵌" }))
  fireEvent.click(screen.getByRole("button", { name: "鑲嵌" }))
  openStaff()

  fireEvent.click(inCard("孔 1 傷害魔石"))
  fireEvent.click(inCard("拆下魔石"))
  await settle()

  expect(getMyCharacter).toHaveBeenCalledTimes(2)
  expect(onCharacterChange).toHaveBeenLastCalledWith(lowered)
})

test("Unsocket_LostStoneSaysItBroke", async () => {
  await renderSocket(
    withInventory(baseInventory(), { unsocket: vi.fn().mockResolvedValue(removed(false)) }),
  )
  openStaff()
  fireEvent.click(inCard("孔 1 傷害魔石"))

  fireEvent.click(inCard("拆下魔石"))
  await settle()

  expect(result()).toHaveAccessibleName("魔石碎了")
  expect(within(result()).getByText("碎")).toBeInTheDocument()
  expect(rowValue("碎了")).toBe("傷害魔石")
})

// 沒有分離魔石時「拆下」停用
test("Unsocket_DisabledWithoutARemover", async () => {
  await renderSocket(withInventory(baseInventory([damageStone, spiritStone])))
  openStaff()

  fireEvent.click(inCard("孔 1 傷害魔石"))

  expect(inCard("拆下魔石")).toBeDisabled()
})

// 規格「Stone category full on removing」
test("Unsocket_BagFullKeepsTheStoneInItsHole", async () => {
  await renderSocket(
    withInventory(baseInventory(), {
      unsocket: vi.fn().mockRejectedValue(new ApiError(400, ["BAG_FULL"])),
    }),
  )
  openStaff()
  fireEvent.click(inCard("孔 1 傷害魔石"))

  fireEvent.click(inCard("拆下魔石"))
  await settle()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("哎呀，魔石的格子已經滿了……")
  expect(inCard("孔 1 傷害魔石")).toBeInTheDocument()
})

// 規格「Ring without holes can be drilled」
test("SocketCard_RingWithoutHolesCanBeDrilled", async () => {
  await renderSocket(withInventory(baseInventory([driller(1)])))

  fireEvent.click(screen.getByRole("button", { name: ringLabel }))

  expect(card()).toHaveTextContent("沒有孔。")
  expect(card()).toHaveTextContent("劣質打孔石")
  expect(card()).toHaveTextContent("持有 1・成功率 8%")
  expect(card()).toHaveTextContent("0 / 4")
  expect(inCard("鑽孔")).toBeEnabled()
})

// 孔滿了停用
test("SocketCard_FullHolesDisableTheDrill", async () => {
  await renderSocket(
    withInventory(forgeInventoryWith({ worn: [staffWith({ holes: 4 })], bag: [driller(3)] })),
  )

  fireEvent.click(screen.getByRole("button", { name: "橡木杖，裝備中，4 孔" }))

  expect(card()).toHaveTextContent("孔已滿")
  expect(inCard("鑽孔")).toBeDisabled()
})

// 鑽孔成功：孔 N → 孔 N+1；「再鑽孔」照樣再送
test("Drill_SuccessCanDrillAgain", async () => {
  const drilled = (holes: number, drillers: number) =>
    ForgeResultVo.create({
      success: true,
      inventory: forgeInventoryWith({
        worn: [oakStaff, { ...silverRing, holes }],
        bag: drillers > 0 ? [driller(drillers)] : [],
      }),
    })
  const drill = vi.fn().mockResolvedValueOnce(drilled(1, 1)).mockResolvedValueOnce(drilled(2, 0))
  await renderSocket(withInventory(baseInventory([driller(2)]), { drill }))
  fireEvent.click(screen.getByRole("button", { name: ringLabel }))

  fireEvent.click(inCard("鑽孔"))
  await settle()

  expect(result()).toHaveAccessibleName("鑽孔成功")
  expect(result()).toHaveTextContent("孔 0→孔 1")
  expect(rowValue("用掉")).toBe("劣質打孔石")
  fireEvent.click(within(result()).getByRole("button", { name: "再鑽孔" }))
  await settle()

  expect(drill).toHaveBeenNthCalledWith(2, silverRing.inventoryId)
  expect(result()).toHaveTextContent("劣質打孔石用完了")
  expect(within(result()).getByRole("button", { name: "再鑽孔" })).toBeDisabled()
})

test("Drill_FailureBreaksTheDriller", async () => {
  await renderSocket(
    withInventory(baseInventory([driller(2)]), {
      drill: vi.fn().mockResolvedValue(
        ForgeResultVo.create({
          success: false,
          inventory: forgeInventoryWith({ worn: [oakStaff, silverRing], bag: [driller(1)] }),
        }),
      ),
    }),
  )
  fireEvent.click(screen.getByRole("button", { name: ringLabel }))

  fireEvent.click(inCard("鑽孔"))
  await settle()

  expect(result()).toHaveAccessibleName("鑽孔失敗")
  expect(rowValue("碎了")).toBe("劣質打孔石")
})
