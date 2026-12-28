import { expect, test } from "vitest"
import { characterStage, usesSmallName } from "./characterStage"

// 規格 character-screen「Layout by stage height」
test.each([
  [624, 268, 40, 200],
  [683, 293.96, 44.72, 225.96],
  [780, 336.64, 52.48, 268.64],
])(
  "characterStage_At%d_PlacesThePanelThePortraitAndTheSummary",
  (height, panelTop, portraitTop, summaryHeight) => {
    const stage = characterStage(height)

    expect(stage.panelTop).toBeCloseTo(panelTop)
    expect(stage.portraitTop).toBeCloseTo(portraitTop)
    expect(stage.summaryHeight).toBeCloseTo(summaryHeight)
  },
)

test.each([
  ["七個字的名字喔", false],
  ["八個字的名字喔喔", true],
])("usesSmallName_%s_%s", (name, small) => {
  expect(usesSmallName(name)).toBe(small)
})
