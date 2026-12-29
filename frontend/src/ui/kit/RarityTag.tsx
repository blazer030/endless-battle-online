import type { MonsterRarity } from "../../game/infoMonsters"
import { petRarityTag } from "../../game/petList"
import { sans, tagSizes } from "./classes"

const looks = {
  success: "bg-success-700 text-secondary-50",
  rare: "bg-tertiary-600 text-secondary-50",
  legendary:
    "bg-linear-to-b from-tertiary-100 to-tertiary-400 text-tertiary-900 shadow-[0_0_8px_--alpha(var(--color-tertiary-300)/75%)]",
}

// 能力標籤那一排的第一個：少見、稀有、傳說；普通不顯示
export const RarityTag = ({ rarity }: { rarity: MonsterRarity }) => {
  const tag = petRarityTag(rarity)
  return (
    tag && (
      <span
        className={`rounded-[3px] px-[7px] ${sans} ${tagSizes.medium} font-bold whitespace-nowrap ${looks[tag.kind]}`}
      >
        {tag.label}
      </span>
    )
  )
}
