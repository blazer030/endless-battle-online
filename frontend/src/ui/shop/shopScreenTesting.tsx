import { fireEvent, render, screen } from "@testing-library/react"
import { vi } from "vitest"
import { allShown, click, shown, wait } from "../../test/talkScreen"
import { StageContext } from "../stage/stageContext"
import { ShopScreen, type ShopArrival, type ShopScreenApi } from "./ShopScreen"
import { buyer, createShopApi } from "./testing"

export { allShown, click, pressBackground, scrollerOf, shown, wait } from "../../test/talkScreen"

type Options = { api?: ShopScreenApi; arrival?: ShopArrival }

export const renderShop = async ({ api = createShopApi(), arrival }: Options = {}) => {
  const onBack = vi.fn()
  const onCharacterChange = vi.fn()
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <ShopScreen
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
export const money = () => screen.getByTestId("shop-top-bar").textContent
