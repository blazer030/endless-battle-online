import { fireEvent, render, screen, within } from "@testing-library/react"
import { expect, vi } from "vitest"
import type { CharacterVo } from "../../game/character"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { SortStorage } from "../../game/bag"
import type { InventoryVo, ItemCategory } from "../../game/inventory"
import { allShown, click, shown, wait } from "../../test/talkScreen"
import { StageContext } from "../stage/stageContext"
import { BagScreen, type BagScreenApi } from "./BagScreen"
import { createBagApi, fighter } from "./testing"

export { allShown, click, pressBackground, shown, wait } from "../../test/talkScreen"

export const memoryStorage = (): SortStorage => {
  const values = new Map<string, string>()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
  }
}

type Options = {
  inventory?: InventoryVo
  character?: CharacterVo
  api?: Partial<BagScreenApi>
  storage?: SortStorage
  onAdventureSettled?: (report: AdventureOfflineVo) => void
  // 從獸欄回來時停在哪個分類
  returnCategory?: ItemCategory
}

export const renderBag = async ({
  inventory,
  character = fighter,
  api: overrides = {},
  storage = memoryStorage(),
  onAdventureSettled,
  returnCategory,
}: Options = {}) => {
  const api = createBagApi({
    ...(inventory && { getInventory: vi.fn().mockResolvedValue(inventory) }),
    getMyCharacter: vi.fn().mockResolvedValue(character),
    ...overrides,
  })
  const onBack = vi.fn()
  const onCharacterChange = vi.fn()
  const onOpenStable = vi.fn()
  const { unmount } = render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <BagScreen
        api={api}
        character={character}
        onCharacterChange={onCharacterChange}
        onAdventureSettled={onAdventureSettled}
        onBack={onBack}
        onOpenStable={onOpenStable}
        returnCategory={returnCategory}
        storage={storage}
      />
    </StageContext>,
  )
  await wait()
  return { api, onBack, onCharacterChange, onOpenStable, unmount }
}

export const topBar = () => screen.getByTestId("bag-top-bar")
export const backButton = () => within(topBar()).getByRole("button")
export const goBack = async () => {
  expect(backButton().closest("[inert]")).toBeNull()
  fireEvent.click(backButton())
  await wait()
}

// 對話框：說話的人、結果行、台詞（換行寫成「／」）
export const spoken = () => {
  const [region] = [...allShown("status"), ...allShown("alert")].filter(
    (element) => element.closest(".kit-dialogue") !== null,
  )
  const box = region?.closest(".kit-dialogue")
  return {
    name: box?.querySelector("span")?.textContent,
    result: region?.querySelector("[data-result]")?.textContent ?? null,
    kind: region?.querySelector("[data-result]")?.getAttribute("data-result") ?? null,
    line: region?.querySelector("p")?.textContent?.replaceAll("\n", "／"),
    alert: region?.getAttribute("role") === "alert",
  }
}
export const isSpeaking = () => spoken().line !== undefined

// 前層的選項（卡片裡的按鈕、對話框的「繼續」不算）
const optionButtons = () =>
  isSpeaking()
    ? allShown("button").filter(
        (button) =>
          button.closest('[data-testid="talk-card"]') === null &&
          button.closest(".kit-dialogue") === null &&
          button.closest('[data-testid="bag-top-bar"]') === null,
      )
    : []
export const options = () => optionButtons().map((button) => button.textContent)

// 目前看得到的頁：裝備、換裝清單的部位、背包
export const pages = () => allShown("region").map((region) => region.getAttribute("aria-label"))
export const equipmentPage = () => shown("region", "裝備")
export const bagPage = () => shown("region", "背包")
export const openEquipment = () => click("裝備")
export const openBag = () => click("背包")

// 能力區裡某一項的值；表格的一列回傳兩格
export const statValues = (label: string) => {
  const block = screen.getByRole("group", { name: "能力值", hidden: true })
  const heading = within(block).getByText(label, { exact: true })
  const row = heading.closest("tr")
  return row === null
    ? heading.nextElementSibling?.textContent
    : [...row.querySelectorAll("td")].map((cell) => cell.textContent)
}

// 背包頁的格子與分類
export const cell = (name: string) =>
  within(screen.getByTestId("bag-grid")).getByRole("button", { name, hidden: true })
export const cellNames = () =>
  within(screen.getByTestId("bag-grid"))
    .queryAllByRole("button")
    .map((button) => button.getAttribute("aria-label"))
export const tab = (label: string) => shown("tab", new RegExp(`^${label}\\d*$`))
export const chooseCategory = async (label: string) => {
  fireEvent.click(tab(label))
  await wait()
}

// 前層的卡片：標題與副標、某一段（「能力」等）每一列的字
const card = () => shown("group", "卡片")
export const cardHeading = () => {
  const name = card().querySelector("b")
  return [name?.textContent, name?.nextElementSibling?.textContent]
}
export const sections = () =>
  within(card())
    .queryAllByRole("heading")
    .map((heading) => heading.textContent)
export const section = (title: string) =>
  within(card()).getByRole("heading", { name: title }).parentElement!
export const sectionRows = (title: string) =>
  within(section(title))
    .getAllByRole("listitem")
    .map((row) => [...row.children].map((part) => part.textContent))
export const isStruck = (title: string) => section(title).querySelector("[data-struck]") !== null
export const cardText = () => card().textContent
// 沒有小標題的清單卡（會失效的裝備、批次賣出）每一列的字
export const cardRows = () =>
  within(shown("list"))
    .getAllByRole("listitem")
    .map((row) => row.textContent)

// 舞台中間放大的東西：圖、名稱（連同「稀有」）與標籤
export const gained = () =>
  allShown("list", { name: "得到的東西" })
    .flatMap((list) => within(list).getAllByRole("listitem"))
    .map((entry) => ({
      picture: entry.querySelector("img")?.getAttribute("data-asset"),
      name: entry.querySelector("[data-gained-name]")?.textContent,
      tags: [...entry.querySelectorAll("[data-gained-tags] > *")].map((tag) => tag.textContent),
    }))
// 主角的立繪
export const portrait = () => document.querySelector('[data-asset^="portraits/"]')
