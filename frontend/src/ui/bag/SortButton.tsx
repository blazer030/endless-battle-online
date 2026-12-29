import { sortOptions, type SortKey, type SortPreference } from "../../game/bag"
import type { ItemCategory } from "../../game/inventory"
import { SortControl } from "../kit/SortControl"

type Props = {
  category: ItemCategory
  sort: SortPreference
  // 讀取中與讀取失敗
  disabled?: boolean
  onChoose: (key: SortKey) => void
}

// 這個分類能用的排序
export const SortButton = ({ category, sort, disabled, onChoose }: Props) => (
  <SortControl
    options={sortOptions(category)}
    selected={sort.key}
    reversed={sort.descending}
    disabled={disabled}
    onChoose={onChoose}
  />
)
