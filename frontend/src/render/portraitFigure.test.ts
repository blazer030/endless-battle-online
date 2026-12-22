import { expect, test } from "vitest"
import { contentArtKeys } from "./contentAssets"
import { measuredPortraitKeys, portraitFigure } from "./portraitFigure"

// 戰士男的人物在 1200×1200 畫布的 x 232～954、y 80～1180；板子的立繪是裁到人物邊緣的原圖
test("portraitFigure_PlacesTheCanvasSoTheFigureFillsTheBox", () => {
  expect(portraitFigure("job-6-male", 1101)).toEqual({
    width: 723,
    imageLeft: -232,
    imageTop: -80,
    imageHeight: 1200,
  })
})

test("portraitFigure_ScalesWithTheFigureHeight", () => {
  const figure = portraitFigure("job-6-female", 470)
  const scale = 470 / 1101

  expect(figure.width).toBeCloseTo(444 * scale)
  expect(figure.imageLeft).toBeCloseTo(-364 * scale)
  expect(figure.imageTop).toBeCloseTo(-80 * scale)
  expect(figure.imageHeight).toBeCloseTo(1200 * scale)
})

// 還沒量過的立繪當成人物佔滿畫布寬，只修正上下的留白
test("portraitFigure_UnmeasuredPortraitUsesTheWholeCanvasWidth", () => {
  expect(portraitFigure("job-404-male", 1101)).toEqual({
    width: 1200,
    imageLeft: 0,
    imageTop: -80,
    imageHeight: 1200,
  })
})

// 清單裡的每張立繪都要量過人物邊界，否則會當成人物佔滿畫布寬、排得太窄
test("portraitFigure_EveryPortraitInTheManifestIsMeasured", () => {
  expect(measuredPortraitKeys).toEqual(expect.arrayContaining(contentArtKeys("portraits")))
})
