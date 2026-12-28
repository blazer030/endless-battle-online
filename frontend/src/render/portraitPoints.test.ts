import { expect, test } from "vitest"
import { measuredPortraitKeys } from "./portraitFigure"
import {
  ceremonyStand,
  headAlignedLeft,
  pointedPortraitKeys,
  speakerFigure,
} from "./portraitPoints"
import { portraitFigure } from "./portraitFigure"

const CanvasSize = 1200

test("PortraitPoints_EveryMeasuredPortrait_HasHeadAndFeet", () => {
  expect(pointedPortraitKeys.toSorted()).toEqual(measuredPortraitKeys.toSorted())
})

test.each(pointedPortraitKeys)("HeadAlignedLeft_%s_PutsTheHeadInsideTheCanvas", (key) => {
  const headX = 44 - headAlignedLeft(key, 300, 44)

  expect(headX).toBeGreaterThan(0)
  expect(headX).toBeLessThan(300)
})

test("HeadAlignedLeft_HeadLeftOfTheMiddle_MovesTheCanvasSoTheHeadIsAtTheGivenX", () => {
  // 戰士男的頭在 566／1200，畫成 300 是 141.5
  expect(headAlignedLeft("job-6-male", 300, 44)).toBeCloseTo(-97.5)
})

test.each(pointedPortraitKeys)("CeremonyStand_%s_KeepsTheFeetInsideTheCanvas", (key) => {
  const { size, left, bottom, center } = ceremonyStand(key, 780)

  expect(center - left).toBeGreaterThan(0)
  expect(center - left).toBeLessThan(size)
  expect(262 - bottom).toBeGreaterThanOrEqual(0)
  expect(262 - bottom).toBeLessThan(CanvasSize)
})

test.each([
  [624, 274],
  [780, 420],
  [900, 420],
])("CeremonyStand_StageHeight%i_DrawsTheCanvas%iWide", (height, size) => {
  expect(ceremonyStand("job-6-male", height).size).toBe(size)
})

test("CeremonyStand_FigureInsideTheStage_StandsInTheMiddle", () => {
  expect(ceremonyStand("job-6-male", 780).center).toBe(195)
})

test("CeremonyStand_WeaponPastTheLeftEdge_MovesFeetAndCircleTogether", () => {
  // 元素劍士男：左緣 116、兩腳中心 669，畫成 420 時左邊伸出 193.55
  const { center, left } = ceremonyStand("job-18-male", 780)

  expect(center).toBeCloseTo(201.55)
  expect(left + (116 * 420) / CanvasSize).toBeCloseTo(8)
})

// 規格 character-screen design「說話的主角」：畫布 640、頭在 x 108、上緣離底 470
test("speakerFigure_PutsTheHeadAt108", () => {
  const figure = speakerFigure("job-6-male")
  const image = portraitFigure("job-6-male", figure.height)

  expect(image.imageHeight).toBeCloseTo(640)
  expect(figure.left + image.imageLeft + (566 * 640) / 1200).toBeCloseTo(108)
  expect(figure.aboveBottom - image.imageTop).toBeCloseTo(470)
})
