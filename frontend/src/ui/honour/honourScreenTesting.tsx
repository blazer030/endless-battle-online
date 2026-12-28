import { render } from "@testing-library/react"
import { vi } from "vitest"
import type { HonourShopVo } from "../../game/honour"
import { shown, wait } from "../../test/talkScreen"
import { StageContext } from "../stage/stageContext"
import { HonourScreen } from "./HonourScreen"
import { createHonourApi, demoExchanges, shopWith } from "./testing"

type Options = { api?: ReturnType<typeof createHonourApi>; arrivalExchangeId?: string }

export const demoApi = (overrides: Partial<HonourShopVo> = {}) =>
  createHonourApi(shopWith({ exchanges: demoExchanges, ...overrides }))

export const renderHonour = async ({ api = demoApi(), arrivalExchangeId }: Options = {}) => {
  const onBack = vi.fn()
  const onCharacterChange = vi.fn()
  const onDeploy = vi.fn()
  const { unmount } = render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <HonourScreen
        api={api}
        onCharacterChange={onCharacterChange}
        arrivalExchangeId={arrivalExchangeId}
        onBack={onBack}
        onDeploy={onDeploy}
      />
    </StageContext>,
  )
  await wait()
  return { api, onBack, onCharacterChange, onDeploy, unmount }
}

// 莉瑟說的話：結果那一行與台詞
export const spoken = (role: "status" | "alert" = "status") => shown(role).textContent
