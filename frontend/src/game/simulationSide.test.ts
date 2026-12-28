import { expect, test } from "vitest"
import { makeRatings, makeSide, makeSimulation, makeStatus } from "../test/simulation"
import { sideView } from "./simulationSide"

const { monster } = makeSimulation([])

test("SideView_ARatingThatChanged_KeepsItsEntryValue", () => {
  const view = sideView(
    monster,
    makeSide({
      defenceElement: 3,
      ratings: makeRatings({ physicalArmor: 51, evasion: 40, magicDamage: null }),
    }),
  )

  expect(view.element).toBe("火")
  expect(view.pairs[1]).toEqual({
    label: "護甲",
    physical: { value: "51", entry: "64", change: "lower" },
    magic: { value: "45", entry: null, change: null },
  })
  expect(view.pairs[0].magic).toEqual({ value: "—", entry: "58", change: "lower" })
  expect(view.pairs[4].physical.value).toBe("150%")
  expect(view.singles[1]).toEqual({
    label: "迴避",
    rating: { value: "40", entry: "32", change: "higher" },
  })
})

test.each([
  [{ remainingRounds: 3 }, "剩 3 回合"],
  [{ remainingRounds: 1 }, "這回合"],
  [{ remainingRounds: null, untilNextHit: true }, "到下一擊"],
  [{ remainingRounds: null }, "常駐"],
])("SideView_WhatIsLeftOfAStatus: %o", (status, left) => {
  const view = sideView(monster, makeSide({ statuses: [makeStatus(status)] }))

  expect(view.statuses[0].left).toBe(left)
})

test("SideView_AStackedStatus_WritesItsLayers", () => {
  const statuses = [makeStatus({ stacks: 3, effects: ["持續傷害 12", "命中 −5%"] })]

  expect(sideView(monster, makeSide({ statuses })).statuses[0].effects).toEqual([
    "持續傷害 12（3 層）",
    "命中 −5%",
  ])
})
