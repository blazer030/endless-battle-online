import { expect, test } from "vitest"
import { arrive, depart, speak, tapDeparture, unguard } from "./departure"

test("Departure_PlaysThroughThenEntersAtATap", () => {
  expect(depart.phase).toBe("walking")
  const arrived = speak(arrive(depart))
  expect(arrived).toMatchObject({ phase: "arrived", isCut: false })

  expect(tapDeparture(unguard(arrived)).phase).toBe("entering")
})

// 規格「An early tap does not enter the town」
test("Departure_AnEarlyTapOnlyFinishesTheAnimation", () => {
  const jumped = tapDeparture(depart)
  expect(jumped).toMatchObject({ phase: "arrived", isCut: true })

  const again = tapDeparture(jumped)
  expect(again.phase).toBe("arrived")
  expect(tapDeparture(again).phase).toBe("entering")
})

// 已到城外、對話框還沒出來也一樣：第一下顯示結尾，下一下只跳過動畫
test("Departure_ATapBeforeTheClosingLine_ShowsItAtOnce", () => {
  const shown = tapDeparture(arrive(depart))
  expect(shown).toMatchObject({ phase: "arrived", isCut: true })

  const again = tapDeparture(shown)
  expect(again.phase).toBe("arrived")
  expect(tapDeparture(again).phase).toBe("entering")
})

test("Departure_ATapAfterTheClosingLineButTooEarly_OnlyFinishes", () => {
  const finished = tapDeparture(speak(arrive(depart)))

  expect(finished).toMatchObject({ phase: "arrived", isCut: true })
})

test("Departure_LateTimersChangeNothing", () => {
  const jumped = tapDeparture(depart)
  expect(arrive(jumped)).toBe(jumped)
  expect(speak(jumped)).toBe(jumped)

  const entering = tapDeparture(unguard(jumped))
  expect(tapDeparture(entering)).toBe(entering)
})
