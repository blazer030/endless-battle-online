import { afterEach, describe, expect, it, vi } from "vitest"
import { mockFetch, respond } from "../test/fetchMock"
import { fetchBaseline, saveBaseline } from "./report"

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("fetchBaseline", () => {
  it("returns missing on 404", async () => {
    mockFetch({ "GET /admin/reports/baseline?skillLevel=Max": respond(404) })

    expect(await fetchBaseline("Max")).toEqual({ missing: true })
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
