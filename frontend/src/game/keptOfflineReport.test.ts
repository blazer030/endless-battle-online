import { expect, test } from "vitest"
import { makeCharacter, makeSummary, oneStar } from "../test/fixtures"
import { AdventureOfflineVo } from "./battleEvents"
import { KeptOfflineReport } from "./keptOfflineReport"

// 使用道具前先結算的那份：離開 awaySeconds 秒、打了 fights 場
const settled = (awaySeconds: number, fights: number) =>
  AdventureOfflineVo.create({
    events: [],
    summary: makeSummary({ fights, wins: fights }),
    eventsCoverAll: fights === 0,
    character: makeCharacter(),
    mercenary: null,
    waitSecondsLeft: 0,
    waitEvent: null,
    levelUp: null,
    areaStars: oneStar,
    activeMissions: [],
    offline: {
      awaySeconds,
      capped: false,
      caughtUp: true,
      items: [],
      discardedItems: 0,
      missions: [],
    },
  })

// 規格 Elixir after two hours：符合摘要條件的才留，取出一次就清空
test("keeps a qualifying report until it is taken once", () => {
  const kept = new KeptOfflineReport()
  const twoHours = settled(7200, 300)

  kept.keep(twoHours)

  expect(kept.take()).toBe(twoHours)
  expect(kept.take()).toBeNull()
})

// 規格 A short settlement is not kept
test("drops a report that would not show a summary", () => {
  const kept = new KeptOfflineReport()

  kept.keep(settled(40, 3))
  kept.keep(settled(7200, 0))

  expect(kept.take()).toBeNull()
})

// 已有一份時，新的離開時間較長才換；連喝兩瓶時第二份幾乎沒離開，不符合條件
test("replaces the kept report only with a longer time away", () => {
  const kept = new KeptOfflineReport()
  const twoHours = settled(7200, 300)
  const threeHours = settled(10_800, 450)

  kept.keep(twoHours)
  kept.keep(settled(900, 20))
  expect(kept.take()).toBe(twoHours)

  kept.keep(twoHours)
  kept.keep(threeHours)
  expect(kept.take()).toBe(threeHours)
})

// 登出時清掉
test("clear drops the kept report", () => {
  const kept = new KeptOfflineReport()
  kept.keep(settled(7200, 300))

  kept.clear()

  expect(kept.take()).toBeNull()
})
