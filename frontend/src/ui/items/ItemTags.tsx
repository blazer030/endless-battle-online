import type { ItemTag } from "../../game/itemTags"
import { sans, tagSizes, type TagSize } from "../kit/classes"
import { StatTag } from "../kit/StatTag"

const textLook = {
  text: "rounded-[3px] bg-secondary-50/12 px-[7px] whitespace-nowrap text-secondary-50",
  note: "text-error-300",
}

// 一排標籤：能力、只有字的、沒有底色的一句話
type Props = { tags: readonly ItemTag[]; size?: TagSize }

export const ItemTags = ({ tags, size = "medium" }: Props) =>
  tags.map((tag, index) =>
    tag.kind === "stat" ? (
      <StatTag key={index} name={tag.name} value={tag.value} negative={tag.negative} size={size} />
    ) : (
      <span
        key={index}
        className={`${sans} ${tagSizes[size]} font-medium tabular-nums ${textLook[tag.kind]}`}
      >
        {tag.text}
      </span>
    ),
  )
