import { render, screen } from "@testing-library/react"
import { useState } from "react"
import { vi } from "vitest"
import type { CompanionsOrigin } from "../../game/companionsPlaces"
import type { CharacterVo } from "../../game/character"
import { makeCharacter } from "../../test/fixtures"
import { allShown, click, wait } from "../../test/talkScreen"
import { StageContext } from "../stage/stageContext"
import { CompanionsScreen } from "./CompanionsScreen"
import { createCompanionsApi } from "./testing"

export { allShown, click, pressBackground, shown, wait } from "../../test/talkScreen"

type Options = {
  api?: ReturnType<typeof createCompanionsApi>
  character?: CharacterVo
  origin?: CompanionsOrigin
}

export const renderCompanions = async ({
  api = createCompanionsApi(),
  character = makeCharacter({ money: 1250 }),
  origin,
}: Options = {}) => {
  const onBack = vi.fn()
  const onCharacterChange = vi.fn()
  const Harness = () => {
    const [current, setCurrent] = useState(character)
    return (
      <StageContext value={{ height: 624, scale: 1 }}>
        <CompanionsScreen
          api={api}
          character={current}
          origin={origin}
          onCharacterChange={(changed) => {
            onCharacterChange(changed)
            setCurrent(changed)
          }}
          onBack={onBack}
        />
      </StageContext>
    )
  }
  render(<Harness />)
  await wait()
  return { api, onBack, onCharacterChange }
}

// 說話的框裡的字：結果與台詞
export const speech = () =>
  [...allShown("status"), ...allShown("alert")]
    .filter((element) => element.closest(".kit-dialogue") !== null)
    .map((element) => element.textContent)
    .join("")
export const isPanelShown = (name: string) => allShown("region", { name }).length > 0
export const money = () => screen.getByTestId("companions-money").textContent

export const openStable = async () => {
  await click("獸欄")
  await click("繼續")
}
