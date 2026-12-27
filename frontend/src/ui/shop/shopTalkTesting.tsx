import { act, fireEvent, render, screen, within, type ByRoleOptions } from "@testing-library/react"
import { expect, vi } from "vitest"
import { StageContext } from "../stage/stageContext"
import { ShopTalkScreen, type ShopArrival, type ShopScreenApi } from "./ShopTalkScreen"
import { buyer, createShopApi } from "./testing"

export const wait = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

type Options = { api?: ShopScreenApi; arrival?: ShopArrival }

export const renderShop = async ({ api = createShopApi(), arrival }: Options = {}) => {
  const onBack = vi.fn()
  const onCharacterChange = vi.fn()
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <ShopTalkScreen
        api={api}
        character={buyer}
        arrival={arrival}
        onCharacterChange={onCharacterChange}
        onBack={onBack}
      />
    </StageContext>,
  )
  await wait()
  return { api, onBack, onCharacterChange }
}

// 收起的前層與面板都還在 DOM 裡、是 inert 的：只算看得到、按得到的
export const allShown = (role: string, options: ByRoleOptions = {}) =>
  screen.queryAllByRole(role, options).filter((element) => element.closest("[inert]") === null)
export const shown = (role: string, name?: string | RegExp): HTMLElement => {
  const found = allShown(role, name === undefined ? {} : { name })
  expect(found, `${role} ${name}`).toHaveLength(1)
  return found[0]
}
export const click = async (name: string | RegExp) => {
  const button = shown("button", name)
  expect(button).toBeEnabled()
  fireEvent.click(button)
  await wait()
}

export const shopNames = [
  "轉角雜貨鋪",
  "鐵砧鍛冶屋",
  "月銀細工坊",
  "冒險者補給站",
  "魔導具工房",
  "星鐵商會",
  "龍鱗秘庫",
]
export const enter = (level: number) => click(`Lv ${level} ${shopNames[level - 1]}`)
export const goInside = async (level: number) => {
  await enter(level)
  await click("繼續")
}
export const selectTab = async (name: string) => {
  fireEvent.click(shown("tab", name))
  await wait()
}
export const tabNames = () => allShown("tab").map((tab) => tab.textContent)
export const isPanelShown = (name: string) => allShown("region", { name }).length > 0
// 面板裡捲動的那一層
export const scrollerOf = (name: string) =>
  within(screen.getByRole("region", { name, hidden: true })).getByTestId("panel-body")
export const money = () => screen.getByTestId("shop-top-bar").textContent
// 對話框後面整片背景
export const pressBackground = async () => {
  const [box] = [...allShown("status"), ...allShown("alert")]
  fireEvent.click(box.closest(".kit-dialogue")!.parentElement!.parentElement!)
  await wait()
}
