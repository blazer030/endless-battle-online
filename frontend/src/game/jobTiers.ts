// 職業的五個階：一階～五階的字與分頁

const TierNumbers = ["一", "二", "三", "四", "五"] as const

export type TierId = "1" | "2" | "3" | "4" | "5"
export const tierIdOf = (tier: number) => String(tier) as TierId

export const tierName = (tier: number) => `${TierNumbers[tier - 1] ?? tier}階`

export type TierTab = { readonly id: TierId; readonly label: string; readonly empty: boolean }

// 五個分頁都在；hasJob 是那一階有沒有東西，沒有的停用
export const tierTabs = (hasJob: (tier: number) => boolean): TierTab[] =>
  TierNumbers.map((_, index) => ({
    id: tierIdOf(index + 1),
    label: tierName(index + 1),
    empty: !hasJob(index + 1),
  }))
