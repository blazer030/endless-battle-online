import { fireEvent, render, screen } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { RebirthPreviewVo } from "../../game/rebirth"
import { makeCharacter } from "../../test/fixtures"
import { TempleScreen, type TempleApi } from "./TempleScreen"

const belowPreview = RebirthPreviewVo.create({
  level: 62,
  requiredLevel: 100,
  available: false,
  retainPercent: 0,
  tiers: [
    { level: 100, percent: 5 },
    { level: 300, percent: 10 },
    { level: 500, percent: 20 },
  ],
  abilities: [],
})

const renderTemple = (api: Partial<TempleApi> = {}) => {
  const fullApi: TempleApi = {
    getRebirth: vi.fn().mockResolvedValue(belowPreview),
    rebirth: vi.fn(),
    ...api,
  }
  const onBack = vi.fn()
  render(
    <TempleScreen
      api={fullApi}
      character={makeCharacter()}
      onCharacterChange={vi.fn()}
      onAdventureSettled={vi.fn()}
      onBack={onBack}
    />,
  )
  return { api: fullApi, onBack }
}

// 規格 rebirth-screen「Open the temple」「Back returns to the guild square」：進來就要預覽，左上「‹ 公會前」離開
test("back returns to the guild square", () => {
  const { api, onBack } = renderTemple()

  expect(api.getRebirth).toHaveBeenCalledTimes(1)
  fireEvent.click(screen.getByRole("button", { name: "公會前" }))

  expect(onBack).toHaveBeenCalledTimes(1)
})
