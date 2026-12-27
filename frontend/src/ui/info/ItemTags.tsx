import type { ItemTag } from "../../game/infoItemPage"

type Props = {
  tags: readonly ItemTag[]
  // 明細裡的字大一點
  isLarge?: boolean
  // 裝備條件：只有外框
  isOutlined?: boolean
}

const valueColor = ({ isNegative }: ItemTag, isOutlined: boolean) => {
  if (isOutlined) return ""
  return isNegative ? "text-error-300" : "text-success-200"
}

export const ItemTags = ({ tags, isLarge = false, isOutlined = false }: Props) => (
  <span
    className={`flex flex-wrap tabular-nums ${isLarge ? "mt-[4px] mb-[8px] gap-[6px] text-[14px] leading-[24px]" : "mt-[3px] gap-[4px] text-[12px] leading-[19px]"}`}
  >
    {tags.map((tag) => (
      <span
        key={tag.name}
        className={`rounded-[3px] px-[7px] whitespace-nowrap ${isOutlined ? "text-secondary-200 shadow-[inset_0_0_0_1px_--alpha(var(--color-secondary-50)/35%)]" : "bg-secondary-50/12"}`}
      >
        {tag.name}
        <b className={`ml-[5px] ${valueColor(tag, isOutlined)}`}>{tag.value}</b>
      </span>
    ))}
  </span>
)
