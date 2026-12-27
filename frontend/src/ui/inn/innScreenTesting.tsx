import { act, fireEvent, render, screen, type ByRoleOptions } from "@testing-library/react"
import type { ReactNode } from "react"
import { expect, vi } from "vitest"
import type { ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import { InnBookVo, InnVo, type InnRoom, type Lodging } from "../../game/inn"
import { makeCharacter } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { InnScreen, type InnApi } from "./InnTalkScreen"

// 測試裡的「今天」固定是這一天，時間用 UTC
export const at = (hour: number, minute = 0) => new Date(Date.UTC(2026, 10, 12, hour, minute))

const room = (
  id: string,
  name: string,
  kind: InnRoom["kind"],
  multiplier: number,
  price: number,
): InnRoom => ({ id, name, kind, multiplier, seconds: 28_800, price })

export const rooms = [
  room("apprentice-loft", "學徒閣樓", "Experience", 1.1, 600),
  room("training-chamber", "修練廂房", "JobExperience", 1.1, 600),
  room("fighters-bunk", "鬥士通鋪", "Attack", 1.05, 300),
  room("stargazer-tower", "星見塔房", "Magic", 1.05, 300),
  room("bulwark-room", "鐵壁客房", "Defense", 1.05, 300),
  room("quiet-chapel", "靜謐禱室", "MagicDefense", 1.05, 300),
]

export const innWith = (lodging: Lodging | null, restFee = 0) =>
  InnVo.create({ rooms, lodging, restFee })

// 住在鬥士通鋪，結束時間由測試給
export const bunkUntil = (endsAt: Date): Lodging => ({
  roomId: "fighters-bunk",
  startsAt: new Date(endsAt.getTime() - 28_800_000),
  endsAt,
})

export const booked = (roomId: string, money: number, startsAt: Date) =>
  InnBookVo.create({
    character: makeCharacter({ level: 6, money }),
    lodging: { roomId, startsAt, endsAt: new Date(startsAt.getTime() + 28_800_000) },
    cost: 600,
  })

export const createApi = (inn = innWith(null)): InnApi & Pick<ApiClient, "advance"> => ({
  getInn: vi.fn().mockResolvedValue(inn),
  bookInn: vi.fn(),
  updateSettings: vi.fn(),
  getMyCharacter: vi.fn(),
  advance: vi.fn(),
})

type Options = {
  api?: ReturnType<typeof createApi>
  character?: CharacterVo
  onBack?: () => void
}

export const wait = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

export const renderInn = async ({
  api = createApi(),
  character = makeCharacter({ level: 6, money: 1000 }),
  onBack = vi.fn(),
}: Options = {}) => {
  // 角色由外層（GameScreen）保管：伺服器回的角色交上去再傳回來
  const screenOf = (current: CharacterVo): ReactNode => (
    <StageContext value={{ height: 624, scale: 1 }}>
      <InnScreen
        api={api}
        character={current}
        onCharacterChange={(next) => rerender(screenOf(next))}
        onBack={onBack}
      />
    </StageContext>
  )
  const { rerender } = render(screenOf(character))
  await wait(0)
  return { api, onBack }
}

// 收起的前層與後面的面板都還在 DOM 裡、是 inert 的：只算按得到、看得到的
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
  await wait(0)
}
export const panel = () => shown("region")
export const buttonTexts = () => allShown("button").map((button) => button.textContent)
