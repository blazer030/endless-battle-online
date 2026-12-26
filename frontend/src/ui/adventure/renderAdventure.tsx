import { act, render } from "@testing-library/react"
import { vi } from "vitest"
import type { CharacterVo } from "../../game/character"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import { createAdventureApi, hunter, world } from "./testing"

// 測試用：在 624 高的舞台上打開冒險頁，等第一批請求回來（要先用假時鐘）
export const renderAdventure = async ({
  api = createAdventureApi({ getWorld: vi.fn().mockResolvedValue(world()) }),
  character = hunter,
}: { api?: AdventureApi; character?: CharacterVo } = {}) => {
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <AdventureScreen
        api={api}
        character={character}
        onCharacterChange={vi.fn()}
        onAdventureSettled={vi.fn()}
        onBack={vi.fn()}
      />
    </StageContext>,
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  return { api }
}
