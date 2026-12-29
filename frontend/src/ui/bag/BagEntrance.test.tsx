import { screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import {
  backButton,
  click,
  goBack,
  isSpeaking,
  options,
  pages,
  renderBag,
  shown,
  spoken,
  tab,
  topBar,
  wait,
  openBag,
  openEquipment,
  statValues,
} from "./bagScreenTesting"
import { demoBag, fighter } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const never = () => new Promise<never>(() => {})
const entranceLine = "出發前，／我該先整理哪邊？"

// 規格「Entrance and places」
test("入口：主角自己問要整理哪邊", async () => {
  await renderBag()

  expect(spoken()).toMatchObject({ name: "收尾者", line: entranceLine, result: null })
  expect(options()).toEqual(["裝備", "背包"])
  expect(backButton()).toHaveTextContent("城鎮")
  expect(topBar()).toHaveTextContent("128,400")
})

test("裝備頁與背包頁的返回都回入口", async () => {
  await renderBag()

  await openEquipment()
  expect(isSpeaking()).toBe(false)
  expect(pages()).toEqual(["裝備"])
  expect(backButton()).toHaveTextContent("返回")
  await goBack()
  expect(spoken().line).toBe(entranceLine)

  await openBag()
  expect(pages()).toEqual(["背包"])
  await goBack()
  expect(spoken().line).toBe(entranceLine)
})

test("入口的「城鎮」離開背包，最新的角色已經交出去", async () => {
  const { onBack, onCharacterChange } = await renderBag()

  await goBack()

  expect(onBack).toHaveBeenCalledOnce()
  expect(onCharacterChange).toHaveBeenLastCalledWith(fighter)
})

// 規格「Loading the bag screen」
test("讀取中入口可用，裝備頁是佔位列與「—」", async () => {
  await renderBag({ api: { getInventory: never } })
  expect(topBar()).toHaveTextContent("—")
  expect(shown("status", "讀取中")).toBeInTheDocument()

  await openEquipment()

  expect(statValues("力量")).toBe("—")
  expect(statValues("傷害")).toEqual(["—", "—"])
  expect(screen.getAllByTestId("placeholder-row")).toHaveLength(6)
  expect(screen.queryByText("沒有頭部裝備")).toBeNull()
})

test("讀取中的背包頁是 12 個空格，讀到後換成武器", async () => {
  let arrive: (inventory: ReturnType<typeof demoBag>) => void = () => {}
  await renderBag({ api: { getInventory: () => new Promise((resolve) => (arrive = resolve)) } })

  await openBag()
  expect(screen.getAllByTestId("empty-cell")).toHaveLength(12)
  expect(screen.queryByRole("button", { name: /^擴充/ })).toBeNull()
  expect(shown("button", /^排序/)).toBeDisabled()
  expect(shown("button", "批次賣出")).toBeDisabled()

  arrive(demoBag())
  await wait()
  expect(shown("button", "鋼劍")).toBeInTheDocument()
  expect(shown("button", "擴充武器欄")).toBeEnabled()
  expect(screen.queryByRole("status", { name: "讀取中" })).toBeNull()
})

test("讀取失敗由主角說，重試成功回到原本的地方", async () => {
  const getInventory = vi
    .fn()
    .mockImplementationOnce(() => new Promise((_, reject) => setTimeout(reject, 100)))
    .mockResolvedValue(demoBag())
  await renderBag({ api: { getInventory } })
  await openEquipment()

  await wait(100)
  expect(spoken()).toMatchObject({
    result: "讀取失敗",
    kind: "failure",
    line: "奇怪，我的背包打不開……",
    alert: true,
  })
  expect(options()).toEqual(["再試一次", "回城鎮"])
  expect(screen.queryByRole("alertdialog")).toBeNull()
  expect(statValues("力量")).toBe("—")
  expect(backButton().closest("[inert]")).not.toBeNull()

  await click("再試一次")
  expect(isSpeaking()).toBe(false)
  expect(pages()).toEqual(["裝備"])
  expect(statValues("力量")).toBe("20")
})

test("重試又失敗再說一次；「回城鎮」離開", async () => {
  const { onBack, api } = await renderBag({
    api: { getInventory: vi.fn().mockRejectedValue(new Error("offline")) },
  })
  expect(spoken().result).toBe("讀取失敗")

  await click("再試一次")
  expect(api.getInventory).toHaveBeenCalledTimes(2)
  expect(spoken().result).toBe("讀取失敗")

  await click("回城鎮")
  expect(onBack).toHaveBeenCalledOnce()
})

// 規格「A full stable offers the way to it」：從獸欄回來
test("從獸欄回來：不經過入口，停在蛋的分類，重新讀背包與角色", async () => {
  const { api, onCharacterChange } = await renderBag({ returnCategory: "Consumable" })

  expect(isSpeaking()).toBe(false)
  expect(pages()).toEqual(["背包"])
  expect(tab("道具")).toHaveAttribute("aria-selected", "true")
  expect(api.getInventory).toHaveBeenCalledOnce()
  expect(onCharacterChange).toHaveBeenCalledOnce()

  await goBack()
  expect(spoken().line).toBe(entranceLine)
})
