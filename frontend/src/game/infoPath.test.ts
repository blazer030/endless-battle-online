import { describe, expect, test } from "vitest"
import { infoPath, isInfoPath, parseInfoPath, type InfoRoute } from "./infoPath"

const list: InfoRoute = { view: "list", jobId: null }

describe("the address of the information page", () => {
  // 規格「Paths that name nothing」的例子表
  test.each<[string, string, InfoRoute]>([
    ["/info", "", list],
    ["/info/", "", list],
    ["/info/nothing", "", list],
    ["/info/monsters", "?view=growth", list],
    ["/info/jobs", "", list],
    ["/info/jobs", "?view=growth", { view: "growth", jobId: null }],
    ["/info/jobs", "?view=other", list],
    ["/info/jobs/job-10", "", { view: "list", jobId: "job-10" }],
    ["/info/jobs/job-10", "?view=growth", { view: "growth", jobId: "job-10" }],
    ["/info/jobs/job-10/more", "", list],
  ])("%s%s names a view", (pathname, search, route) => {
    expect(parseInfoPath(pathname, search)).toEqual(route)
  })

  test.each<[InfoRoute, string]>([
    [list, "/info/jobs"],
    [{ view: "growth", jobId: null }, "/info/jobs?view=growth"],
    [{ view: "list", jobId: "job-10" }, "/info/jobs/job-10"],
    [{ view: "growth", jobId: "job-10" }, "/info/jobs/job-10?view=growth"],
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
