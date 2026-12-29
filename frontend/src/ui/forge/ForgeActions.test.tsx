import { act, fireEvent, screen, within } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { ForgeResultVo, SynthesisVo, UnsocketVo } from "../../game/forge"
import type { InventoryItem } from "../../game/inventory"
import { emptyBonus, makeCharacter } from "../../test/fixtures"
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
  type ForgeApiOverrides,
} from "./forgeScreenTesting"
import {
  attackStoneLevel1,
  attackStoneLevel3,
  driller,
  greenStone,
  ironSword,
  lifeStone,
  redStone,
  redStoneLevel3,
  remover,
  safeStone,
  smithy,
} from "./testing"

// 鐵舖的確認、結果、再做一次與失敗（規格 forge-screen）

const talk = () => screen.getByTestId("talk-card")
const pressAnywhere = () => click("繼續")

const refined = (success: boolean, item: Partial<InventoryItem>, bag: InventoryItem[] = []) =>
  ForgeResultVo.create({ success, inventory: inventoryOf([{ ...ironSword, ...item }], bag) })
const rejectedWith = (reason: string) => vi.fn().mockRejectedValue(new ApiError(409, [reason]))

const openRefine = async (bag: InventoryItem[], api: ForgeApiOverrides = {}) => {
  const forge = await renderForge({ inventory: inventoryOf([ironSword], bag), api })
  click("精鍊")
  click("鐵劍 +1")
  return forge
}

test("精鍊頁只列下一級的石頭", async () => {
  await openRefine([redStone, greenStone, redStoneLevel3])

  expect(panel()).toHaveTextContent("Lv 2 精鍊石成功率 81%")
  expect(rows()).toEqual([
    expect.stringMatching(/紅精鍊石LV2.*持有 4/),
    expect.stringMatching(/綠精鍊石LV2.*持有 2/),
  ])
})

test("點石頭先確認：返回按不到、取消回到精鍊頁、什麼都沒送", async () => {
  const { api } = await openRefine([redStone])

  click("紅精鍊石LV2")

  expect(screen.getByText(/要敲上去了。\s準備好了嗎？/)).toBeInTheDocument()
  expect(talk()).toHaveTextContent("成功率81%")
  expect(within(talk()).getByRole("group", { name: "+1 → +2" })).toBeInTheDocument()
  expect(optionNames()).toEqual(["精鍊", "取消"])
  expect(within(talk()).getByRole("switch", { name: "安全精鍊石" })).toBeDisabled()

  click("取消")
  expect(panel()).toHaveAccessibleName("鐵劍 +1")
  expect(api.refine).not.toHaveBeenCalled()
})

test("打開安全精鍊石後一起送出；失敗時碎的是它", async () => {
  const refine = vi.fn().mockResolvedValue(refined(false, {}, [redStone]))
  await openRefine([redStone, safeStone(1)], { refine })
  click("紅精鍊石LV2")
  click("安全精鍊石", "switch")

  await clickAndWait("精鍊")

  expect(refine).toHaveBeenCalledWith(1, redStone.inventoryId, true)
  expect(screen.getByText("精鍊失敗")).toBeInTheDocument()
  expect(talk()).toHaveTextContent("碎了安全精鍊石")
  expect(talk()).toHaveTextContent("安全精鍊石用完了")
})

test("再精鍊：等回應時舊結果還在，之後寫第 2 次、第 3 次；到上限不能再做", async () => {
  let answer: (result: ForgeResultVo) => void = () => {}
  const refine = vi
    .fn()
    .mockResolvedValueOnce(refined(false, {}, [redStone, redStoneLevel3]))
    .mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve
      }),
    )
    .mockResolvedValueOnce(refined(true, { refineLevel: 3 }))
  await openRefine([redStone, redStoneLevel3], { refine })
  click("紅精鍊石LV2")
  await clickAndWait("精鍊")
  expect(screen.queryByText(/^第 \d+ 次$/)).not.toBeInTheDocument()

  await clickAndWait("再精鍊")
  expect(screen.getByText("精鍊失敗")).toBeInTheDocument()
  await act(async () =>
    answer(
      refined(true, { refineLevel: 2, refineBonus: { ...emptyBonus, attack: 3, spirit: 7 } }, [
        redStoneLevel3,
      ]),
    ),
  )

  expect(screen.getByText("精鍊成功")).toBeInTheDocument()
  expect(screen.getByText("第 2 次")).toBeInTheDocument()
  expect(talk()).toHaveTextContent("剛才加上精神+7精鍊加成合計物理攻擊+3精神+7")
  expect(within(talk()).getByRole("group", { name: "+2 → +3" })).toBeInTheDocument()

  await clickAndWait("再精鍊")
  expect(refine).toHaveBeenLastCalledWith(1, redStoneLevel3.inventoryId, false)
  expect(screen.getByText("第 3 次")).toBeInTheDocument()
  expect(talk()).toHaveTextContent("已達上限 +3")
  expect(within(talk()).queryByRole("group", { name: /→/ })).not.toBeInTheDocument()
  expect(shown("button", "再精鍊")).toBeDisabled()

  click("好了")
  expect(panel()).toHaveAccessibleName("鐵劍 +3")
  expect(panel()).toHaveTextContent("已達上限 +3")
})

test("再精鍊失敗：說原因，點掉回到原來的結果，次數從頭算", async () => {
  const refine = vi
    .fn()
    .mockResolvedValueOnce(refined(false, {}, [redStone]))
    .mockResolvedValueOnce(refined(false, {}, [redStone]))
    .mockRejectedValueOnce(new ApiError(404, ["ITEM_NOT_FOUND"]))
    .mockResolvedValueOnce(refined(false, {}, [redStone]))
  await openRefine([redStone], { refine })
  click("紅精鍊石LV2")
  await clickAndWait("精鍊")
  await clickAndWait("再精鍊")
  await clickAndWait("再精鍊")

  expect(screen.getByText("找不到這件道具")).toBeInTheDocument()
  expect(screen.queryByTestId("talk-card")).not.toBeInTheDocument()
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()

  pressAnywhere()
  expect(screen.getByText("精鍊失敗")).toBeInTheDocument()
  expect(screen.queryByText(/^第 \d+ 次$/)).not.toBeInTheDocument()

  await clickAndWait("再精鍊")
  expect(screen.getByText("第 2 次")).toBeInTheDocument()
})

test("沒連上時說連線失敗，點掉回到確認、選的還在", async () => {
  await openRefine([redStone, safeStone(1)], {
    refine: vi.fn().mockRejectedValue(new Error("offline")),
  })
  click("紅精鍊石LV2")
  click("安全精鍊石", "switch")
  await clickAndWait("精鍊")
  expect(screen.getByText("連線失敗")).toBeInTheDocument()

  pressAnywhere()

  expect(shown("switch", "安全精鍊石")).toHaveAttribute("aria-checked", "true")
  expect(optionNames()).toEqual(["精鍊", "取消"])
})

const socketedSword: InventoryItem = {
  ...ironSword,
  holes: 2,
  sockets: [
    {
      hole: 1,
      stoneId: attackStoneLevel1.itemId,
      stoneName: attackStoneLevel1.name,
      kind: "physicalAttack",
      rolled: { ...emptyBonus, attack: 10 },
    },
  ],
}
const openSocket = async (
  item: InventoryItem,
  bag: InventoryItem[],
  api: ForgeApiOverrides = {},
) => {
  const forge = await renderForge({ inventory: inventoryOf([item], bag), api })
  click("鑲嵌")
  click("鐵劍 +1")
  return forge
}

test("孔的頁面：同種的石頭不能選；鑲好點掉回到鑲嵌頁", async () => {
  const filled: InventoryItem = {
    ...socketedSword,
    sockets: [
      ...socketedSword.sockets,
      {
        hole: 2,
        stoneId: lifeStone.itemId,
        stoneName: lifeStone.name,
        kind: "maxHealthPoints",
        rolled: { ...emptyBonus, maxHealthPoints: 300 },
      },
    ],
  }
  const socket = vi
    .fn()
    .mockResolvedValue(ForgeResultVo.create({ success: true, inventory: inventoryOf([filled]) }))
  await openSocket(socketedSword, [attackStoneLevel1, attackStoneLevel3, lifeStone], { socket })
  expect(panel()).toHaveTextContent("孔2 / 4")
  click("空孔")

  expect(panel()).toHaveAccessibleName("第 2 孔")
  expect(rows().filter((row) => row?.includes("已鑲嵌"))).toHaveLength(2)
  expect(within(panel()).queryByRole("button", { name: /物理攻擊魔石/ })).not.toBeInTheDocument()

  click("生命魔石LV1")
  expect(socket).not.toHaveBeenCalled()
  await clickAndWait("鑲嵌")

  expect(socket).toHaveBeenCalledWith(1, 2, lifeStone.inventoryId)
  expect(screen.getByText("鑲嵌完成")).toBeInTheDocument()
  expect(allShown("button")).toEqual([shown("button", "繼續")])

  pressAnywhere()
  expect(panel()).toHaveAccessibleName("鐵劍 +1")
  expect(rows()[1]).toMatch(/生命魔石LV1.*拆下/)
})

test("拆下：先警告，碎了孔就空出來；拆身上的會重讀角色", async () => {
  const unsocket = vi.fn().mockResolvedValue(
    UnsocketVo.create({
      success: true,
      recovered: false,
      inventory: inventoryOf([{ ...socketedSword, sockets: [] }]),
    }),
  )
  const { api } = await openSocket(socketedSword, [remover(3)], { unsocket })
  click(attackStoneLevel1.name)
  expect(screen.getByText("魔石可能會碎")).toBeInTheDocument()
  expect(talk()).toHaveTextContent("魔石回收24%分離魔石LV1持有 3")

  await clickAndWait("拆下")

  expect(unsocket).toHaveBeenCalledWith(1, 1)
  expect(screen.getByText("魔石碎了")).toBeInTheDocument()
  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
  pressAnywhere()
  expect(allShown("button", { name: "空孔" })).toHaveLength(2)
})

test("沒有分離魔石時拆下不能按", async () => {
  await openSocket(socketedSword, [])
  click(attackStoneLevel1.name)

  expect(shown("button", "拆下")).toBeDisabled()
})

test("魔石的格子滿了：不跳彈窗，點掉回到拆下的確認", async () => {
  await openSocket(socketedSword, [remover(1)], { unsocket: rejectedWith("BAG_FULL") })
  click(attackStoneLevel1.name)
  await clickAndWait("拆下")

  expect(screen.getByText("魔石的格子滿了")).toBeInTheDocument()
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()

  pressAnywhere()
  expect(screen.getByText("魔石可能會碎")).toBeInTheDocument()
})

test("鑽孔：取消不送；用完打孔石不能再鑽", async () => {
  const drill = vi
    .fn()
    .mockResolvedValue(
      ForgeResultVo.create({ success: false, inventory: inventoryOf([socketedSword]) }),
    )
  await openSocket(socketedSword, [driller(1)], { drill })
  expect(panel()).toHaveTextContent("成功率 8%")
  click("鑽孔")
  expect(within(talk()).getByRole("group", { name: "2 孔 → 3 孔" })).toBeInTheDocument()
  click("取消")
  expect(drill).not.toHaveBeenCalled()

  click("鑽孔")
  await clickAndWait("鑽孔")

  expect(screen.getByText("鑽孔失敗")).toBeInTheDocument()
  expect(talk()).toHaveTextContent("劣質打孔石用完了")
  expect(shown("button", "再鑽孔")).toBeDisabled()
  click("好了")
  expect(panel()).toHaveTextContent("沒有打孔石")
  expect(shown("button", "鑽孔")).toBeDisabled()
})

test("四個孔都打好就沒有鑽孔", async () => {
  await openSocket({ ...socketedSword, holes: 4 }, [driller(1)])

  expect(allShown("button", { name: "鑽孔" })).toEqual([])
})

const openSynthesis = async (owned: number, api: ForgeApiOverrides = {}) => {
  const forge = await renderForge({
    inventory: inventoryOf([], [fangs(owned)]),
    recipes: [weaponRecipe("a", "鐵刃")],
    api,
  })
  click("合成")
  click("武器", "tab")
  click("鐵刃")
  return forge
}
const made = (successes: number, attempts: number, left: number) =>
  SynthesisVo.create({
    successes,
    attempts,
    cost: successes * 1000,
    inventory: inventoryOf([], left > 0 ? [fangs(left)] : []),
  })

test("合成：數量從 1 起、最多到可以做的次數，花費跟著變", async () => {
  await openSynthesis(2)
  expect(panel()).toHaveTextContent("可以做 2 次")
  clickInPanel("合成")

  expect(talk()).toHaveTextContent("花費0～1,000")
  const slider = shown("slider", "數量")
  expect(slider).toHaveAttribute("aria-valuemax", "2")
  expect(allShown("button", { name: "最多" })).toEqual([])
  click(/增加/)
  expect(talk()).toHaveTextContent("花費0～2,000")
  expect(shown("button", /增加/)).toBeDisabled()
})

test("合成結果寫成功、失敗與花費，錢重讀；再合成的次數降到做得出來的", async () => {
  const synthesize = vi
    .fn()
    .mockResolvedValueOnce(made(2, 3, 1))
    .mockResolvedValueOnce(made(0, 1, 0))
  const { onCharacterChange } = await openSynthesis(4, {
    synthesize,
    getMyCharacter: vi
      .fn()
      .mockResolvedValueOnce(smithy)
      .mockResolvedValue(makeCharacter({ money: 50_300 })),
  })
  clickInPanel("合成")
  click(/增加/)
  click(/增加/)
  await clickAndWait("合成")

  expect(synthesize).toHaveBeenCalledWith("a", 3)
  expect(talk()).toHaveTextContent("鐵刃×2成功2 次失敗1 次花費2,000下一次1 次")
  expect(screen.getByText("50,300")).toBeInTheDocument()
  expect(onCharacterChange).toHaveBeenLastCalledWith(expect.objectContaining({ money: 50_300 }))

  await clickAndWait("再合成")

  expect(synthesize).toHaveBeenLastCalledWith("a", 1)
  expect(screen.getByText("合成失敗")).toBeInTheDocument()
  expect(talk()).toHaveTextContent("成功0 次失敗1 次花費0下一次材料不夠了")
  expect(shown("button", "再合成")).toBeDisabled()
})

test("錢不夠：重讀角色，點掉後數量還是 3", async () => {
  const { api } = await openSynthesis(5, { synthesize: rejectedWith("NOT_ENOUGH_MONEY") })
  clickInPanel("合成")
  click(/增加/)
  click(/增加/)
  await clickAndWait("合成")

  expect(screen.getByText("金錢不足")).toBeInTheDocument()
  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)

  pressAnywhere()
  expect(shown("slider", "數量")).toHaveAttribute("aria-valuenow", "3")
})

// 缺陷：去了別的地方才回來的角色比較舊，不能再交給外層
test("錢不夠時重讀的角色在離開之後才到：不再套用", async () => {
  const getMyCharacter = vi.fn().mockResolvedValueOnce(smithy)
  let arrive = () => {}
  getMyCharacter.mockReturnValueOnce(
    new Promise((resolve) => {
      arrive = () => resolve(makeCharacter({ money: 1 }))
    }),
  )
  const { onCharacterChange, setAway } = await openSynthesis(5, {
    getMyCharacter,
    synthesize: rejectedWith("NOT_ENOUGH_MONEY"),
  })
  clickInPanel("合成")
  await clickAndWait("合成")
  expect(getMyCharacter).toHaveBeenCalledTimes(2)
  const changes = onCharacterChange.mock.calls.length

  setAway(true)
  await act(async () => arrive())

  expect(onCharacterChange).toHaveBeenCalledTimes(changes)
})

test("重新進入清單前，入口又是選單，不留上一次說的", async () => {
  await openRefine([redStone])
  click("紅精鍊石LV2")
  click("取消")
  click("精鍊")
  click("鐵舖")

  expect(optionNames()).toEqual(["市集", "精鍊", "鑲嵌", "合成"])
  fireEvent.click(shown("button", "精鍊"))
  expect(panel()).toHaveAccessibleName("精鍊")
})
