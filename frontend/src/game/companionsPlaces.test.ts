import { describe, expect, test } from "vitest"
import {
  afterContractEnds,
  companionsBackLabel,
  companionsPlaceBehind,
  companionsRoom,
  firstCompanionsPlace,
  loadFailureLeaveLabel,
  type CompanionsOrigin,
  type CompanionsPlace,
} from "./companionsPlaces"

const pet = { kind: "pet", petId: 7 } as const

// 規格 companions-screen「Enter and leave the companions screen」「Opening on the mercenary contract」
test.each<[CompanionsOrigin, CompanionsPlace["kind"]]>([
  ["town", "entrance"],
  ["bag", "petList"],
  ["missions", "petList"],
  ["honour", "contract"],
])("firstCompanionsPlace_From%s_Is%s", (origin, kind) => {
  expect(firstCompanionsPlace(origin)).toEqual({ kind })
})

describe("the way back", () => {
  test.each<[CompanionsPlace, CompanionsOrigin, string, CompanionsPlace | "leave"]>([
    [{ kind: "entrance" }, "town", "城門", "leave"],
    [{ kind: "stable" }, "town", "同伴", { kind: "entrance" }],
    [{ kind: "petList" }, "town", "同伴", { kind: "entrance" }],
    [pet, "town", "寵物", { kind: "petList" }],
    [{ kind: "fruits", petId: 7 }, "town", "小風", pet],
    [{ kind: "feeding", petId: 7 }, "town", "小風", pet],
    [{ kind: "hall" }, "town", "同伴", { kind: "entrance" }],
    [{ kind: "roster" }, "town", "傭兵所", { kind: "hall" }],
    [{ kind: "contract" }, "town", "傭兵所", { kind: "hall" }],
    [{ kind: "deployment" }, "town", "契約", { kind: "contract" }],
    [{ kind: "petList" }, "bag", "背包", "leave"],
    [pet, "bag", "寵物", { kind: "petList" }],
    // 放生最後一隻之後米菈說的那句
    [{ kind: "stable" }, "bag", "背包", "leave"],
    [{ kind: "petList" }, "missions", "任務板", "leave"],
    [{ kind: "contract" }, "honour", "勳章所", "leave"],
    [{ kind: "deployment" }, "honour", "契約", { kind: "contract" }],
  ])("%o_From%s_Reads%s", (place, origin, label, behind) => {
    expect(companionsBackLabel(place, origin, "小風")).toBe(label)
    expect(companionsPlaceBehind(place, origin)).toEqual(behind)
  })
})

// 規格「Keepers speak load failures」
test.each<[CompanionsPlace["kind"], CompanionsOrigin, string]>([
  ["stable", "town", "回同伴"],
  ["hall", "town", "回同伴"],
  ["petList", "bag", "回背包"],
  ["petList", "missions", "回任務板"],
  ["contract", "honour", "回勳章所"],
  ["deployment", "town", "回契約"],
])("loadFailureLeaveLabel_%sFrom%s_Is%s", (kind, origin, label) => {
  expect(loadFailureLeaveLabel({ kind } as CompanionsPlace, origin)).toBe(label)
})

test("afterContractEnds_ShowsBartonOrTheHonourScreen", () => {
  expect(afterContractEnds("town")).toEqual({ kind: "hall" })
  expect(afterContractEnds("honour")).toBe("leave")
})

test.each([
  [{ kind: "entrance" }, "entrance"],
  [{ kind: "stable" }, "stable"],
  [{ kind: "petList" }, "stable"],
  [{ kind: "pet", petId: 1 }, "stable"],
  [{ kind: "fruits", petId: 1 }, "stable"],
  [{ kind: "feeding", petId: 1 }, "stable"],
  [{ kind: "hall" }, "hall"],
  [{ kind: "roster" }, "hall"],
  [{ kind: "contract" }, "hall"],
  [{ kind: "deployment" }, "hall"],
] as const)("companionsRoom_%o_%s", (place, room) => {
  expect(companionsRoom(place)).toBe(room)
})
