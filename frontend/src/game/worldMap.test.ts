import { describe, expect, it } from "vitest"
import { mapView, placePanelHeight } from "./worldMap"

describe("mapView", () => {
  // 中央大陸的範圍 (150,320)～(670,790)、中央平原的圖釘在 (480,560)；舞台高 700
  it("fits the whole continent under the tabs", () => {
    const view = mapView("central", [1], 700, null)

    expect(view.scale).toBe(0.75)
    expect(view.pins).toEqual([{ placeId: 1, left: 247.5, top: 391.75 }])
  })

  it("moves the selected place above the panel without zooming", () => {
    const view = mapView("central", [1], 700, 1)

    expect(view.scale).toBe(0.75)
    expect(view.pins).toEqual([{ placeId: 1, left: 247.5, top: 181 }])
  })
})

describe("placePanelHeight", () => {
  it("is half the stage plus 80", () => {
    expect(placePanelHeight(624)).toBe(392)
    expect(placePanelHeight(780)).toBe(470)
  })
})
