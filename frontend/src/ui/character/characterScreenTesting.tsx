import { fireEvent, render, screen } from "@testing-library/react"
import { vi } from "vitest"
import type { CharacterVo } from "../../game/character"
import { allShown, shown, wait } from "../../test/talkScreen"
import { StageContext } from "../stage/stageContext"
import { CharacterScreen, type CharacterScreenApi } from "./CharacterScreen"
import { createCharacterApi, warrior } from "./testing"

type Options = {
  api?: CharacterScreenApi
  character?: CharacterVo
  height?: number
  // 網址帶 ?debug（才有「明細」入口）
  debug?: boolean
}

export const renderCharacter = async ({
  api = createCharacterApi(),
  character = warrior,
  height = 624,
  debug = false,
}: Options = {}) => {
  window.history.replaceState(null, "", debug ? "/?debug" : "/")
  const calls = {
    onBack: vi.fn(),
    onCharacterChange: vi.fn(),
    onSignOut: vi.fn(),
    onOpenJobs: vi.fn(),
  }
  const at = (stageHeight: number) => (
    <StageContext value={{ height: stageHeight, scale: 1 }}>
      <CharacterScreen api={api} character={character} {...calls} />
    </StageContext>
  )
  const { rerender } = render(at(height))
  await wait()
  return { api, ...calls, resize: (stageHeight: number) => rerender(at(stageHeight)) }
}

export const never = () => new Promise<never>(() => {})

export const press = async (element: HTMLElement) => {
  fireEvent.click(element)
  await wait()
}

export const openSkills = async (api?: CharacterScreenApi) => {
  const rendered = await renderCharacter({ api })
  await press(shown("tab", "技能"))
  return rendered
}

// 面板蓋住時是看不見的，用測試標記找
export const summary = () => screen.getByTestId("character-summary")
export const page = (name: string) => shown("tabpanel", name)
export const spoken = (role: "status" | "alert" = "status") => shown(role).textContent
export const options = () =>
  allShown("button")
    .filter((button) => button.closest(".group\\/talk") !== null && button.ariaLabel !== "繼續")
    .map((button) => button.textContent)
export const isTalking = () => allShown("status").concat(allShown("alert")).length > 0
export const skillRow = (name: string) => shown("button", new RegExp(`^${name}`))
export const openSkill = (name: string) => press(skillRow(name))
export const talkCard = () => screen.getByTestId("talk-card")
const backButton = () => screen.getByRole("button", { name: /^(城鎮|技能)$/, hidden: true })
// 返回鍵右邊的錢包，沒有時是 null
export const wallet = () => backButton().nextElementSibling?.textContent ?? null
export const mainPortrait = () => screen.queryByAltText(/（.+）$/)
// 不能按的職業列不是按鈕，照字找
export const shownText = (text: string) =>
  screen.queryAllByText(text).filter((element) => element.closest("[inert]") === null)
export const jobRow = (name: string) => shown("button", new RegExp(`^${name}( |$)`))

export const scroller = () => screen.getByTestId("character-scroll")
export const scrollTo = (position: number) => {
  scroller().scrollTop = position
  fireEvent.scroll(scroller())
}
