import { expect, test } from "vitest"
import { portraitFigure } from "./portraitFigure"

// 戰士男的人物在畫布 x 32～754、y 80～1180；板子的立繪是裁到人物邊緣的原圖
test("portraitFigure_PlacesTheCanvasSoTheFigureFillsTheBox", () => {
  expect(portraitFigure("job-6-male", 1101)).toEqual({
    width: 723,
    imageLeft: -32,
    imageTop: -80,
    imageHeight: 1200,
  })
})

test("portraitFigure_ScalesWithTheFigureHeight", () => {
  const figure = portraitFigure("job-6-female", 470)
  const scale = 470 / 1101

  expect(figure.width).toBeCloseTo(445 * scale)
  expect(figure.imageLeft).toBeCloseTo(-165 * scale)
  expect(figure.imageTop).toBeCloseTo(-80 * scale)
  expect(figure.imageHeight).toBeCloseTo(1200 * scale)
})

// 還沒量過的立繪當成人物佔滿畫布寬，只修正上下的留白
test("portraitFigure_UnmeasuredPortraitUsesTheWholeCanvasWidth", () => {
  expect(portraitFigure("job-10-male", 1101)).toEqual({
    width: 800,
    imageLeft: 0,
    imageTop: -80,
    imageHeight: 1200,
  })
})
