import { act, fireEvent, screen, within, type ByRoleOptions } from "@testing-library/react"
import { expect, vi } from "vitest"

// 商店、背包這類「面板＋前層對話」畫面共用的測試工具（假時鐘）

export const wait = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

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

// 面板裡捲動的那一層
export const scrollerOf = (name: string) =>
  within(screen.getByRole("region", { name, hidden: true })).getByTestId("panel-body")
// 對話框後面整片背景
export const pressBackground = async () => {
  const [box] = [...allShown("status"), ...allShown("alert")]
  fireEvent.click(box.closest(".kit-dialogue")!.parentElement!.parentElement!)
  await wait()
}
