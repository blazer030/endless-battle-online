import { expect, test } from "vitest"
import { attack } from "../ui/adventure/testing"
import { asApiDto } from "../test/apiDto"
import { makeSimulation, makeStatus, round } from "../test/simulation"
import { ParseError } from "./parse"
import { BattleSimulationConverter } from "./simulationData"

const simulation = makeSimulation([
  round(1),
  [attack(), { monster: { healthPoints: 46, statuses: [makeStatus({ added: true, stacks: 3 })] } }],
])

test("BattleSimulationConverter_ReadsTheEventsAndTheSnapshotAfterEach", () => {
  expect(BattleSimulationConverter.toVo(asApiDto(simulation))).toEqual(simulation)
})

test("BattleSimulationConverter_ASnapshotIsMissing_Throws", () => {
  const dto = { ...asApiDto(simulation), snapshots: [] }

  expect(() => BattleSimulationConverter.toVo(dto)).toThrow(ParseError)
})
