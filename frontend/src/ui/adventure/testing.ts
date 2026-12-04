import { vi } from "vitest"
import {
  AdvanceVo,
  AdventureOfflineVo,
  type BattleEvent,
  type OfflineReport,
} from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import { InnVo } from "../../game/inn"
import { makeCharacter, makeSummary } from "../../test/fixtures"
import type { AdventureApi } from "./AdventureScreen"

// 示範角色：收尾者・戰士 Lv 9，在中央平原・香茅綠地（同 AdventureFit）
export const hunter = makeCharacter({ name: "收尾者", level: 9, money: 12_480 })

export const offlineReport = (overrides: Partial<OfflineReport> = {}): OfflineReport => ({
  awaySeconds: 0,
  capped: false,
  levelBefore: hunter.level,
  items: [],
  discardedItems: 0,
  missions: [],
  captured: [],
  ...overrides,
})

type ResponseParts = {
  character?: CharacterVo
  events?: BattleEvent[]
  areaPassExpiresAt?: Date | null
}

const responseParams = ({
  character = hunter,
  events = [],
  areaPassExpiresAt = null,
}: ResponseParts) => ({
  events,
  summary: makeSummary(),
  eventsCoverAll: true,
  character,
  mercenary: null,
  areaPassExpiresAt,
})

export const advanceResponse = (parts: ResponseParts = {}) =>
  AdvanceVo.create(responseParams(parts))

export const offlineResponse = (parts: ResponseParts = {}, offline: Partial<OfflineReport> = {}) =>
  AdventureOfflineVo.create({ ...responseParams(parts), offline: offlineReport(offline) })

export const createAdventureApi = (overrides: Partial<AdventureApi> = {}): AdventureApi => ({
  enterAdventure: vi.fn().mockResolvedValue(offlineResponse()),
  advance: vi.fn().mockResolvedValue(advanceResponse()),
  getBuffs: vi.fn().mockResolvedValue([]),
  getInn: vi.fn().mockResolvedValue(InnVo.create({ rooms: [], lodging: null, restFee: 0 })),
  ...overrides,
})
