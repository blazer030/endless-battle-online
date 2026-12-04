import type { PlaybackItem } from "./battlePlayback"

// 播出的項目會讓哪些開著的分頁過時（舊外殼只剩技能分頁會重載）
export type RefreshSignals = { skills: boolean }

const signalsOf = (item: PlaybackItem): RefreshSignals => {
  if (item.kind !== "event") return { skills: false }
  const { event } = item
  switch (event.type) {
    case "reward":
      return { skills: event.jobExperience > 0 }
    case "levelUp":
      return { skills: true }
    default:
      return { skills: false }
  }
}

export const refreshSignalsFor = (items: PlaybackItem[]): RefreshSignals => ({
  skills: items.some((item) => signalsOf(item).skills),
})
