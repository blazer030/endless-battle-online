import { afterEach, describe, expect, it, vi } from "vitest"
import { mockFetch, respond } from "../test/fetchMock"
import { fetchBaseline, fetchReport, saveBaseline } from "./report"

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("fetchReport", () => {
  it("sends the stat profile", async () => {
    const calls = mockFetch({ "POST /admin/reports": respond(404) })

    await fetchReport("Official", "First", "strength")

    expect(calls.map((call) => call.body)).toEqual([
      { source: "Official", skillLevel: "First", statProfile: "strength" },
    ])
  })
})

describe("fetchBaseline", () => {
  it("returns missing on 404", async () => {
    mockFetch({ "GET /admin/reports/baseline?skillLevel=Max&statProfile=balanced": respond(404) })

    expect(await fetchBaseline("Max", "balanced")).toEqual({ missing: true })
  })

  it("sends the stat profile", async () => {
    const calls = mockFetch({
      "GET /admin/reports/baseline?skillLevel=First&statProfile=strength": respond(404),
    })

    await fetchBaseline("First", "strength")

    expect(calls.map((call) => call.url)).toEqual([
      "/admin/reports/baseline?skillLevel=First&statProfile=strength",
    ])
  })
})

describe("saveBaseline", () => {
  it("sends PUT /admin/reports/baseline", async () => {
    const calls = mockFetch({
      "PUT /admin/reports/baseline": { savedAt: "2026-12-07T03:04:05+00:00" },
    })

    expect(await saveBaseline()).toBe("2026-12-07T03:04:05+00:00")
    expect(calls.map((call) => `${call.method} ${call.url}`)).toEqual([
      "PUT /admin/reports/baseline",
    ])
  })
})
