import { expect, test, vi } from "vitest"
import { createApiClient } from "./client"
import { ParseError } from "./parse"
import type { components } from "./schema"

type InfoGuideDto = components["schemas"]["InfoGuideResponse"]

const guide: InfoGuideDto = {
  areaStars: [
    {
      areaId: "central",
      areaName: "中央大陸",
      stars: [
        { stars: 1, levelBonus: 0, experienceMultiplier: 1, liberationKills: null },
        { stars: 2, levelBonus: 12, experienceMultiplier: 1.2, liberationKills: 30 },
      ],
    },
  ],
  inn: {
    seconds: 28800,
    rooms: [{ name: "學徒閣樓", kind: "Experience", multiplier: 1.1, pricePerLevel: 100 }],
  },
  mercenaries: [
    {
      name: "F級傭兵",
      fights: 850,
      experiencePercent: 65,
      moneyPercent: 30,
      dropPercent: 30,
      deathCost: 5,
    },
  ],
  proficiencyLevelTotals: [100, 300, 700, 1500, 3100],
}

const respondWith = (body: unknown) => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json(body))
  return { fetch, api: createApiClient({ fetch, onUnauthorized: () => {} }) }
}

test("getInfoGuide_ConvertsTheResponse", async () => {
  const { fetch, api } = respondWith(guide)

  expect(await api.getInfoGuide()).toEqual(guide)
  expect(String(fetch.mock.calls[0][0])).toBe("/api/public/info/guide")
})

test("getInfoGuide keeps the totals empty when the jobs differ", async () => {
  const { api } = respondWith({ ...guide, proficiencyLevelTotals: null })

  expect((await api.getInfoGuide()).proficiencyLevelTotals).toBeNull()
})

test("getInfoGuide rejects an unknown room effect", async () => {
  const room = { ...guide.inn.rooms[0], kind: "Luck" }
  const { api } = respondWith({ ...guide, inn: { ...guide.inn, rooms: [room] } })

  const error = await api.getInfoGuide().catch((reason: unknown) => reason)

  expect(error).toBeInstanceOf(ParseError)
  expect((error as ParseError).path).toBe("guide.inn.rooms[0].kind")
})
