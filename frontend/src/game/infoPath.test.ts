import { describe, expect, test } from "vitest"
import { infoPath, isInfoPath, parseInfoPath, type InfoRoute, type MonsterRoute } from "./infoPath"

const list: InfoRoute = { section: "jobs", view: "list", jobId: null }
const monsters = (overrides: Partial<MonsterRoute> = {}): MonsterRoute => ({
  section: "monsters",
  area: null,
  stars: 1,
  monsterId: null,
  ...overrides,
})

describe("the address of the information page", () => {
  // 規格「Paths that name nothing」的例子表
  test.each<[string, string, InfoRoute]>([
    ["/info", "", list],
    ["/info/", "", list],
    ["/info/nothing", "", list],
    ["/info/jobs", "", list],
    ["/info/jobs", "?view=growth", { section: "jobs", view: "growth", jobId: null }],
    ["/info/jobs", "?view=other", list],
    ["/info/jobs/job-10", "", { section: "jobs", view: "list", jobId: "job-10" }],
    ["/info/jobs/job-10", "?view=growth", { section: "jobs", view: "growth", jobId: "job-10" }],
    ["/info/jobs/job-10/more", "", list],
    ["/info/monsters", "", monsters()],
    ["/info/monsters", "?view=growth", monsters()],
    ["/info/monsters", "?area=magic&stars=5", monsters({ area: "magic", stars: 5 })],
    ["/info/monsters", "?area=&stars=9", monsters()],
    ["/info/monsters", "?stars=1.5", monsters()],
    ["/info/monsters/monster-1", "?stars=3", monsters({ stars: 3, monsterId: "monster-1" })],
    ["/info/monsters/monster-1/more", "", list],
  ])("%s%s names a view", (pathname, search, route) => {
    expect(parseInfoPath(pathname, search)).toEqual(route)
  })

  test.each<[InfoRoute, string]>([
    [list, "/info/jobs"],
    [{ section: "jobs", view: "growth", jobId: null }, "/info/jobs?view=growth"],
    [{ section: "jobs", view: "list", jobId: "job-10" }, "/info/jobs/job-10"],
    [{ section: "jobs", view: "growth", jobId: "job-10" }, "/info/jobs/job-10?view=growth"],
    [monsters(), "/info/monsters"],
    [monsters({ area: "magic", stars: 5 }), "/info/monsters?area=magic&stars=5"],
    [monsters({ stars: 3, monsterId: "monster-1" }), "/info/monsters/monster-1?stars=3"],
  ])("a view is written as its address", (route, address) => {
    expect(infoPath(route)).toBe(address)
  })

  test.each([
    ["/info", true],
    ["/info/jobs", true],
    ["/", false],
    ["/information", false],
  ])("%s belongs to the information page: %s", (pathname, belongs) => {
    expect(isInfoPath(pathname)).toBe(belongs)
  })
})
