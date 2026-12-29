import { render } from "@testing-library/react"
import { vi } from "vitest"
import type { MissionBoardVo } from "../../game/missions"
import { makeCharacter } from "../../test/fixtures"
import { pressBackground, shown, wait } from "../../test/talkScreen"
import { StageContext } from "../stage/stageContext"
import { MissionsScreen } from "./MissionsScreen"
import { createMissionsApi } from "./testing"

type Options = {
  board?: MissionBoardVo
  api?: ReturnType<typeof createMissionsApi>
  level?: number
  greets?: boolean
}

export const renderMissions = async ({
  board,
  api = createMissionsApi(board),
  level = 150,
  greets,
}: Options = {}) => {
  const callbacks = {
    onCharacterChange: vi.fn(),
    onBack: vi.fn(),
    onOpenStable: vi.fn(),
    onOpenSource: vi.fn(),
  }
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <MissionsScreen
        api={api}
        character={makeCharacter({ level })}
        greets={greets}
        {...callbacks}
      />
    </StageContext>,
  )
  await wait()
  return { api, ...callbacks }
}

// 招呼已經點掉
export const renderPanel = async (options: Options = {}) => {
  const rendered = await renderMissions(options)
  await pressBackground()
  return rendered
}

// 莉瑟說的話：結果那一行與台詞
export const spoken = (role: "status" | "alert" = "status") => shown(role).textContent
