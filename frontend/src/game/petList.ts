import { monsterRarities, type MonsterRarity } from "./infoMonsters"
import type { Pet } from "./pets"

// 寵物清單的篩選與排序（規格 companions-screen「Pet list」）；餵寵物頁用同一套，各記各的

export const petRarityFilters = ["All", "Common", "Rare"] as const
export type PetRarityFilter = (typeof petRarityFilters)[number]

const filterLabels: Record<PetRarityFilter, string> = { All: "全部", Common: "普通", Rare: "稀有" }
export const petFilterLabel = (filter: PetRarityFilter) => filterLabels[filter]

export const petSortKeys = ["level", "rarity", "newest"] as const
export type PetSortKey = (typeof petSortKeys)[number]

const sortLabels: Record<PetSortKey, string> = {
  level: "等級",
  rarity: "稀有度",
  newest: "取得順序",
}
export const petSortLabel = (key: PetSortKey) => sortLabels[key]

// descending：高的、稀有的、新來的在前
export type PetSort = { readonly key: PetSortKey; readonly descending: boolean }
export type PetView = { readonly filter: PetRarityFilter; readonly sort: PetSort }

export const defaultPetView: PetView = { filter: "All", sort: { key: "level", descending: true } }

// 再選目前那項就反過來，選別項從高的、新來的開始
export const togglePetSort = (current: PetSort, key: PetSortKey): PetSort => ({
  key,
  descending: current.key === key ? !current.descending : true,
})

const matches = (pet: Pet, filter: PetRarityFilter) => filter === "All" || pet.rarity === filter

const values: Record<PetSortKey, (pet: Pet) => number> = {
  level: ({ level }) => level,
  rarity: ({ rarity }) => monsterRarities.indexOf(rarity),
  newest: ({ id }) => id,
}
const highestFirst = (key: PetSortKey, left: Pet, right: Pet) =>
  values[key](right) - values[key](left)

const sorted = (pets: readonly Pet[], { key, descending }: PetSort) =>
  [...pets].sort(
    (left, right) =>
      highestFirst(key, left, right) * (descending ? 1 : -1) ||
      highestFirst("level", left, right) ||
      highestFirst("rarity", left, right) ||
      highestFirst("newest", left, right),
  )

// 攜帶中的不管篩選與排序，另外放
export const arrangedPets = (pets: readonly Pet[], { filter, sort }: PetView) => ({
  carried: pets.find(({ carried }) => carried) ?? null,
  others: sorted(
    pets.filter((pet) => !pet.carried && matches(pet, filter)),
    sort,
  ),
})

export const hasNoPetFor = (pets: readonly Pet[], filter: PetRarityFilter) =>
  filter !== "All" && !pets.some((pet) => !pet.carried && matches(pet, filter))

export type PetRarityTag = {
  readonly label: string
  readonly kind: "success" | "rare" | "legendary"
}

const rarityTags: Record<MonsterRarity, PetRarityTag | null> = {
  Common: null,
  Uncommon: { label: "少見", kind: "success" },
  Rare: { label: "稀有", kind: "rare" },
  Legendary: { label: "傳說", kind: "legendary" },
}

// 普通不掛標籤
export const petRarityTag = (rarity: MonsterRarity) => rarityTags[rarity]
