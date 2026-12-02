import { sortLabel, sortOptions, type SortKey, type SortPreference } from "../../game/bag"
import { categoryLabel, type ItemCategory } from "../../game/inventory"

type Props = {
  category: ItemCategory
  sort: SortPreference
  open: boolean
  // 讀取中與讀取失敗：排序鈕停用
  disabled: boolean
  onToggle: () => void
  onClose: () => void
  onChoose: (key: SortKey) => void
}

// 方向箭頭：朝下＝正序、朝上＝倒序
const Direction = ({ descending }: { descending: boolean }) => (
  <i className={`bag__direction${descending ? " bag__direction--reversed" : ""}`}>
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24">
      <path d="M12 4v15.5M6 13.5l6 6 6-6" />
    </svg>
  </i>
)

// 分類紙條：分類名＋排序鈕；鈕下展開排序選單，外層透明擋板點了只收起選單
export const SortSlip = ({
  category,
  sort,
  open,
  disabled,
  onToggle,
  onClose,
  onChoose,
}: Props) => (
  <>
    <div className="bag__slip">
      {categoryLabel(category)}
      <button
        type="button"
        className="bag__sort"
        aria-label={`排序：${sortLabel(sort.key)}${sort.descending ? "（倒序）" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={onToggle}
      >
        <Direction descending={sort.descending} />
        <span>{sortLabel(sort.key)}</span>
        <svg className="bag__caret" aria-hidden="true" width="10" height="10" viewBox="0 0 24 24">
          <path d="M5 9l7 7 7-7" />
        </svg>
      </button>
    </div>
    {open && (
      <>
        <div className="bag__sort-mask" data-testid="sort-mask" onClick={onClose} />
        <div className="bag__sort-menu" role="listbox" aria-label="排序">
          {sortOptions(category).map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="option"
              aria-selected={sort.key === key}
              onClick={() => onChoose(key)}
            >
              <svg className="bag__check" aria-hidden="true" viewBox="0 0 24 24">
                <path d="M4.5 12.5l5 5 10-11" />
              </svg>
              {label}
              <Direction descending={sort.key === key && sort.descending} />
            </button>
          ))}
        </div>
      </>
    )}
  </>
)
