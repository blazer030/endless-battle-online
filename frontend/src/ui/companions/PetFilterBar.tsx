import {
  hasNoPetFor,
  petFilterLabel,
  petRarityFilters,
  petSortKeys,
  petSortLabel,
  togglePetSort,
  type PetView,
} from "../../game/petList"
import type { Pet } from "../../game/pets"
import { SegmentedControl } from "../kit/SegmentedControl"
import { SortControl } from "../kit/SortControl"

type Props = {
  // 清單裡能選的寵物：看哪些稀有度一隻都沒有
  pets: readonly Pet[]
  view: PetView
  // 倒序時箭頭朝上
  onViewChange: (view: PetView) => void
}

const sortOptions = petSortKeys.map((key) => ({ key, label: petSortLabel(key) }))

// 篩選與排序的一列，不跟著清單捲
export const PetFilterBar = ({ pets, view, onViewChange }: Props) => {
  const { filter, sort } = view
  const choose = (label: string) =>
    onViewChange({
      ...view,
      filter: petRarityFilters.find((candidate) => petFilterLabel(candidate) === label) ?? filter,
    })
  return (
    <div className="relative z-1 flex h-[48px] flex-none items-center justify-between border-0 border-b border-solid border-secondary-50/18 px-[10px]">
      <SegmentedControl
        label="稀有度"
        choices={petRarityFilters.map(petFilterLabel)}
        selected={petFilterLabel(filter)}
        // 正在看的那個不停用，才看得出現在在篩什麼
        disabled={petRarityFilters
          .filter((candidate) => candidate !== filter && hasNoPetFor(pets, candidate))
          .map(petFilterLabel)}
        onSelect={choose}
      />
      <SortControl
        below="row"
        options={sortOptions}
        selected={sort.key}
        reversed={!sort.descending}
        onChoose={(key) => onViewChange({ ...view, sort: togglePetSort(sort, key) })}
      />
    </div>
  )
}
