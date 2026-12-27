import { monsterStars } from "./infoMonsters"

// 資訊頁的網址就是狀態：
// /info/jobs[/<職業 id>][?view=growth]、/info/monsters[/<怪物 id>][?area=<大區 id>&stars=<1～5>]
export type JobRoute = {
  readonly section: "jobs"
  readonly view: "list" | "growth"
  // 開著哪個職業的明細
  readonly jobId: string | null
}

export type MonsterRoute = {
  readonly section: "monsters"
  // null 是第一個大區
  readonly area: string | null
  readonly stars: number
  // 開著哪隻怪物的明細
  readonly monsterId: string | null
}

export type InfoRoute = JobRoute | MonsterRoute
export type InfoSection = InfoRoute["section"]

// 各分頁剛點進去的樣子
export const sectionStarts = {
  jobs: { section: "jobs", view: "list", jobId: null },
  monsters: { section: "monsters", area: null, stars: 1, monsterId: null },
} as const satisfies Record<InfoSection, InfoRoute>

export const isInfoPath = (pathname: string) => /^\/info(\/|$)/.test(pathname)

// 不認得的路徑都當成職業清單
export const parseInfoPath = (pathname: string, search: string): InfoRoute => {
  const match = /^\/info\/(jobs|monsters)(?:\/([^/]+))?$/.exec(pathname)
  if (match === null) return sectionStarts.jobs
  const query = new URLSearchParams(search)
  const id = match[2] ?? null
  if (match[1] === "jobs")
    return {
      section: "jobs",
      view: query.get("view") === "growth" ? "growth" : "list",
      jobId: id,
    }
  const stars = query.get("stars")
  return {
    section: "monsters",
    area: query.get("area") || null,
    stars: monsterStars.find((star) => String(star) === stars) ?? 1,
    monsterId: id,
  }
}

export const detailId = (route: InfoRoute) =>
  route.section === "jobs" ? route.jobId : route.monsterId

const queryOf = (route: InfoRoute) => {
  const query = new URLSearchParams()
  if (route.section === "jobs") {
    if (route.view === "growth") query.set("view", "growth")
  } else {
    if (route.area !== null) query.set("area", route.area)
    if (route.stars !== 1) query.set("stars", String(route.stars))
  }
  return query.toString()
}

export const infoPath = (route: InfoRoute) => {
  const id = detailId(route)
  const query = queryOf(route)
  return `/info/${route.section}${id === null ? "" : `/${id}`}${query === "" ? "" : `?${query}`}`
}
