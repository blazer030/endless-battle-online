import { monsterStars } from "./infoMonsters"
import type { ItemCategory } from "./inventory"

// 資訊頁的網址就是狀態：
// /info/jobs[/<職業 id>][?view=growth]、/info/monsters[/<怪物 id>][?area=<大區 id>&stars=<1～5>]、
// /info/items[/<道具 id>][?category=<分類>&source=<取得方式>]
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

export const itemSources = ["shop", "drop", "recipe", "honour"] as const
export type ItemSource = (typeof itemSources)[number]

export type ItemRoute = {
  readonly section: "items"
  // null 是第一個分類（武器）
  readonly category: ItemCategory | null
  // null 是不分取得方式
  readonly source: ItemSource | null
  // 開著哪件道具的明細
  readonly itemId: string | null
}

export type InfoRoute = JobRoute | MonsterRoute | ItemRoute
export type InfoSection = InfoRoute["section"]

// 各分頁剛點進去的樣子
export const sectionStarts = {
  jobs: { section: "jobs", view: "list", jobId: null },
  monsters: { section: "monsters", area: null, stars: 1, monsterId: null },
  items: { section: "items", category: null, source: null, itemId: null },
} as const satisfies Record<InfoSection, InfoRoute>

// 網址上的分類寫法；武器是預設，不寫
const categorySlugs: Record<Exclude<ItemCategory, "Weapon">, string> = {
  Head: "head",
  Body: "body",
  Hand: "hand",
  Foot: "foot",
  Accessory: "accessory",
  Consumable: "consumable",
  Stone: "stone",
  RefineStone: "refine-stone",
  Material: "material",
  Medal: "medal",
  Key: "key",
}
const writtenCategories = Object.keys(categorySlugs) as (keyof typeof categorySlugs)[]

export const isInfoPath = (pathname: string) => /^\/info(\/|$)/.test(pathname)

// 不認得的路徑都當成職業清單
export const parseInfoPath = (pathname: string, search: string): InfoRoute => {
  const match = /^\/info\/(jobs|monsters|items)(?:\/([^/]+))?$/.exec(pathname)
  if (match === null) return sectionStarts.jobs
  const query = new URLSearchParams(search)
  const id = match[2] ?? null
  switch (match[1] as InfoSection) {
    case "jobs":
      return {
        section: "jobs",
        view: query.get("view") === "growth" ? "growth" : "list",
        jobId: id,
      }
    case "monsters": {
      const stars = query.get("stars")
      return {
        section: "monsters",
        area: query.get("area") || null,
        stars: monsterStars.find((star) => String(star) === stars) ?? 1,
        monsterId: id,
      }
    }
    case "items": {
      const category = query.get("category")
      const source = query.get("source")
      return {
        section: "items",
        category: writtenCategories.find((key) => categorySlugs[key] === category) ?? null,
        source: itemSources.find((key) => key === source) ?? null,
        itemId: id,
      }
    }
  }
}

export const detailId = (route: InfoRoute) => {
  switch (route.section) {
    case "jobs":
      return route.jobId
    case "monsters":
      return route.monsterId
    case "items":
      return route.itemId
  }
}

// 關掉明細之後的那個清單
export const withoutDetail = (route: InfoRoute): InfoRoute => {
  switch (route.section) {
    case "jobs":
      return { ...route, jobId: null }
    case "monsters":
      return { ...route, monsterId: null }
    case "items":
      return { ...route, itemId: null }
  }
}

const queryOf = (route: InfoRoute) => {
  const query = new URLSearchParams()
  switch (route.section) {
    case "jobs":
      if (route.view === "growth") query.set("view", "growth")
      break
    case "monsters":
      if (route.area !== null) query.set("area", route.area)
      if (route.stars !== 1) query.set("stars", String(route.stars))
      break
    case "items":
      if (route.category !== null && route.category !== "Weapon")
        query.set("category", categorySlugs[route.category])
      if (route.source !== null) query.set("source", route.source)
  }
  return query.toString()
}

export const infoPath = (route: InfoRoute) => {
  const id = detailId(route)
  const query = queryOf(route)
  return `/info/${route.section}${id === null ? "" : `/${id}`}${query === "" ? "" : `?${query}`}`
}
