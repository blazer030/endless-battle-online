import { monsterStars } from "./infoMonsters"
import type { ItemCategory } from "./inventory"

// 資訊頁的網址就是狀態：
// /info/jobs[/<職業 id>][?view=growth]、/info/monsters[/<怪物 id>][?area=<大區 id>&stars=<1～5>]、
// /info/items[/<道具 id>][?category=<分類>&source=<取得方式>]、/info/guide/<類別>
export type JobRoute = {
  readonly section: "jobs"
  readonly view: "list" | "growth"
  // 開著哪個職業的明細
  readonly jobId: string | null
}

export type MonsterRoute = {
  readonly section: "monsters"
  // null 是第一個大區；明細開著時一定寫出來（resolveMonsterRoute）
  readonly area: string | null
  readonly stars: number
  // 開著哪隻怪物的明細
  readonly monsterId: string | null
}

export const itemSources = ["shop", "drop", "recipe", "honour"] as const
export type ItemSource = (typeof itemSources)[number]

export type ItemRoute = {
  readonly section: "items"
  // null 是第一個分類（武器）；明細開著時一定寫出來（resolveItemRoute）
  readonly category: ItemCategory | null
  // null 是不分取得方式
  readonly source: ItemSource | null
  // 開著哪件道具的明細
  readonly itemId: string | null
}

export const guideTopics = ["battle", "adventure", "pets", "growth", "forge"] as const
export type GuideTopic = (typeof guideTopics)[number]

export type GuideRoute = {
  readonly section: "guide"
  readonly topic: GuideTopic
}

export type InfoRoute = JobRoute | MonsterRoute | ItemRoute | GuideRoute
export type InfoSection = InfoRoute["section"]

// 各分頁剛點進去的樣子
export const sectionStarts = {
  jobs: { section: "jobs", view: "list", jobId: null },
  monsters: { section: "monsters", area: null, stars: 1, monsterId: null },
  items: { section: "items", category: null, source: null, itemId: null },
  guide: { section: "guide", topic: "battle" },
} as const satisfies Record<InfoSection, InfoRoute>

// 網址上的分類寫法
const categorySlugs: Record<ItemCategory, string> = {
  Weapon: "weapon",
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
const categories = Object.keys(categorySlugs) as ItemCategory[]

export const isInfoPath = (pathname: string) => /^\/info(\/|$)/.test(pathname)

// 不認得的路徑都當成職業清單
export const parseInfoPath = (pathname: string, search: string): InfoRoute => {
  const match = /^\/info\/(jobs|monsters|items|guide)(?:\/([^/]+))?$/.exec(pathname)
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
        category: categories.find((key) => categorySlugs[key] === category) ?? null,
        source: itemSources.find((key) => key === source) ?? null,
        itemId: id,
      }
    }
    case "guide":
      return { section: "guide", topic: guideTopics.find((topic) => topic === id) ?? "battle" }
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
    case "guide":
      return null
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
    case "guide":
      return route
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
      // 武器是清單的預設，不寫；開著明細時寫，否則重新整理會換成那件道具自己的分類
      if (route.category !== null && (route.category !== "Weapon" || route.itemId !== null))
        query.set("category", categorySlugs[route.category])
      if (route.source !== null) query.set("source", route.source)
  }
  return query.toString()
}

export const infoPath = (route: InfoRoute) => {
  if (route.section === "guide") return `/info/guide/${route.topic}`
  const id = detailId(route)
  const query = queryOf(route)
  return `/info/${route.section}${id === null ? "" : `/${id}`}${query === "" ? "" : `?${query}`}`
}
