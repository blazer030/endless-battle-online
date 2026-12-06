import { expect, test } from "vitest"
import { makeMission, makeMissionBoard } from "../test/fixtures"
import { MissionAttention } from "./missionAttention"

const readyBoard = makeMissionBoard({ active: [makeMission({ ready: true })] })
const quietBoard = makeMissionBoard({ active: [makeMission({ ready: false })] })

// 第一次讀到之前沒有結果，不亮
test("starts without a dot", () => {
  expect(new MissionAttention().shown).toBe(false)
})

test("keeps the result of the last read", () => {
  const attention = new MissionAttention()

  attention.read(readyBoard)
  expect(attention.shown).toBe(true)

  attention.read(quietBoard)
  expect(attention.shown).toBe(false)
})

// 規格 The read fails：失敗時保存的結果也一併視為沒有
test("forgets the last result when a read fails", () => {
  const attention = new MissionAttention()
  attention.read(readyBoard)

  attention.fail()

  expect(attention.shown).toBe(false)
})
