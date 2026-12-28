import { describe, expect, it } from "vitest"
import { areaAround, liberationPanelHeight, mapView, placePanelHeight } from "./worldMap"

const pinOf = (view: ReturnType<typeof mapView>, placeId: number) =>
  view.pins.find((pin) => pin.placeId === placeId)

// 中央大陸的範圍 (150,320)～(670,790)、中央平原的圖釘在 (480,560)
describe("mapView", () => {
  it("fits the continent between the back button and the menu", () => {
    const view = mapView("central", [1], 700, null)

    // 390 ÷ (520 + 30)
    expect(view.scale).toBeCloseTo(0.7091, 4)
    expect(view.x + 150 * view.scale).toBeCloseTo((390 - 520 * view.scale) / 2, 4)
    expect(view.y).toBeCloseTo(64 + (486 - 470 * view.scale) / 2 - 320 * view.scale + 16, 4)
    expect(pinOf(view, 1)?.left).toBeCloseTo(480 * view.scale + view.x, 4)
  })

  it.each([624, 683, 780])("never shows beyond the left, right and top edges at %i", (height) => {
    for (const areaId of ["central", "magic", "jungle", "doom", "restricted"]) {
      const { x, scale } = mapView(areaId, [], height, null)
      expect(x).toBeLessThanOrEqual(0)
      expect(x + 896 * scale).toBeGreaterThanOrEqual(390 - 0.001)
    }
  })

  it("brings the opened place above the panel without zooming", () => {
    const before = mapView("central", [1], 700, null)
    const view = mapView("central", [1], 700, { kind: "place", placeId: 1 })

    expect(view.scale).toBe(before.scale)
    // 上面 64、面板上緣再往上 8 之間的正中間，再往上 7
    expect(pinOf(view, 1)?.top).toBeCloseTo(64 + (700 - placePanelHeight(700) - 8 - 64) / 2 - 7, 4)
    expect(pinOf(view, 1)?.covered).toBe(false)
  })

  it("hides the pins the panel or the back button would cover", () => {
    const places = [1, 3, 7]
    const covered = (view: ReturnType<typeof mapView>) =>
      view.pins.filter((pin) => pin.covered).map(({ placeId }) => placeId)

    expect(covered(mapView("central", places, 624, null))).toEqual([])
    expect(covered(mapView("central", places, 624, { kind: "place", placeId: 7 }))).toEqual([1, 3])
    expect(covered(mapView("central", places, 624, { kind: "liberation", height: 260 }))).toEqual([
      3,
    ])
  })
})

describe("panel heights", () => {
  it("is half the stage plus 36 for a place", () => {
    expect(placePanelHeight(624)).toBe(348)
    expect(placePanelHeight(780)).toBe(426)
  })

  it("grows with the liberation targets up to the space under the back button", () => {
    expect(liberationPanelHeight(624, 1)).toBeLessThan(liberationPanelHeight(624, 2))
    expect(liberationPanelHeight(624, 20)).toBe(552)
  })
})

// 地點清單還沒回來時，地圖先停在角色所在的大陸
describe("areaAround", () => {
  it("finds the continent whose range holds the pin", () => {
    expect(areaAround(1)).toBe("central")
    expect(areaAround(4)).toBe("jungle")
    expect(areaAround(18)).toBe("restricted")
  })

  // 最果之島的圖釘同時落在中央大陸的範圍裡
  it("gives a pin inside two ranges to its own continent", () => {
    expect(areaAround(15)).toBe("magic")
  })

  it("has no continent for an unknown place", () => {
    expect(areaAround(999)).toBeNull()
  })
})
