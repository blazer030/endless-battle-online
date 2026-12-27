import { useMemo, useState } from "react"
import {
  abilityTags,
  categoryName,
  itemCounts,
  listedItems,
  sourceLine,
  sourceName,
} from "../../game/infoItemPage"
import type { InfoItem, InfoItemsVo } from "../../game/infoItems"
import { itemSources, type ItemRoute } from "../../game/infoPath"
import { itemCategoryIds } from "../../game/inventory"
import { formatNumber } from "../../game/format"
import { ContentImage } from "../ContentImage"
import { plainButton, serif } from "../kit/classes"
import { focusRing } from "./classes"
import { FilterPanel } from "./FilterPanel"
import { ItemTags } from "./ItemTags"
import { SectionList, StatusPanel } from "./SectionList"
import { SegmentedSwitch } from "./SegmentedSwitch"
import { UnderlineTabs } from "./UnderlineTabs"
import { useReturnFocus } from "./useReturnFocus"
import type { SectionData } from "./useSectionData"

type Props = {
  section: SectionData<InfoItemsVo>
  // 清單的狀態；明細另外開在上面
  route: ItemRoute
  isBehindWindow: boolean
  onChange: (route: ItemRoute) => void
  onOpen: (itemId: string) => void
}

const PageSize = 60
const noItems: InfoItemsVo = []
const sourceOptions = [
  { value: "all", text: "全部" },
  ...itemSources.map((source) => ({ value: source, text: sourceName(source) })),
] as const

export const ItemSection = ({ section, route, isBehindWindow, onChange, onOpen }: Props) => {
  const [search, setSearch] = useState("")
  const [shownCount, setShownCount] = useState(PageSize)
  const items = section.loaded.status === "ready" ? section.loaded.data : noItems
  const counts = useMemo(() => itemCounts(items, route.source), [items, route.source])
  const matching = useMemo(() => listedItems(items, route, search), [items, route, search])
  const { listRef, rememberOpener } = useReturnFocus(isBehindWindow)
  const searched = search.trim()
  const remaining = matching.length - shownCount

  const changeSearch = (next: string) => {
    setSearch(next)
    setShownCount(PageSize)
  }
  const changeRoute = (next: ItemRoute) => {
    setShownCount(PageSize)
    onChange(next)
  }

  return (
    <SectionList
      listRef={listRef}
      isBehindWindow={isBehindWindow}
      section={section}
      filter={
        <FilterPanel
          title="道具"
          placeholder="道具名稱"
          search={search}
          onSearch={changeSearch}
          middle={
            <div className="mt-[10px] flex flex-wrap items-center gap-x-[20px] gap-y-[12px] md:px-[20px]">
              <SegmentedSwitch
                label="取得方式"
                className="gap-[8px] overscroll-x-contain max-md:w-full max-md:overflow-x-auto max-md:px-[12px] max-md:select-none max-md:[scrollbar-width:none]"
                buttonClassName="flex-none px-[14px] whitespace-nowrap"
                height="h-[36px]"
                options={sourceOptions}
                value={route.source ?? "all"}
                onChange={(source) =>
                  changeRoute({ ...route, source: source === "all" ? null : source })
                }
              />
              {searched !== "" && section.loaded.status === "ready" && (
                <span className="text-[14px] text-secondary-200 tabular-nums max-md:px-[12px]">
                  {formatNumber(matching.length)} 件
                </span>
              )}
            </div>
          }
        >
          <UnderlineTabs
            label="分類"
            options={itemCategoryIds.map((id) => ({
              value: id,
              text: categoryName(id),
              count: section.loaded.status === "ready" ? counts[id] : undefined,
            }))}
            value={searched === "" ? (route.category ?? "Weapon") : null}
            onChange={(category) => {
              setSearch("")
              changeRoute({ ...route, category: category === "Weapon" ? null : category })
            }}
          />
        </FilterPanel>
      }
    >
      {matching.length === 0 ? (
        <StatusPanel>{searched === "" ? "沒有符合的道具" : `沒有「${searched}」`}</StatusPanel>
      ) : (
        <div className="mt-[10px] grid rounded-[10px] bg-black/70 px-[8px] pt-[2px] pb-[6px] md:mt-[14px] md:grid-cols-3 md:gap-x-[20px] md:px-[16px] md:pt-[4px] md:pb-[8px]">
          {matching.slice(0, shownCount).map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onOpen={() => {
                rememberOpener(item.id)
                onOpen(item.id)
              }}
            />
          ))}
        </div>
      )}
      {remaining > 0 && (
        <button
          type="button"
          className={`${plainButton} ${focusRing} mx-auto mt-[20px] block h-[44px] rounded-[6px] bg-black/70 px-[26px] font-[inherit] font-bold text-secondary-50 transition-colors duration-(--press) hover:bg-black/60 active:bg-black/80`}
          onClick={() => setShownCount(shownCount + PageSize)}
        >
          再顯示 {Math.min(PageSize, remaining)} 件
        </button>
      )}
    </SectionList>
  )
}

const ItemRow = ({ item, onOpen }: { item: InfoItem; onOpen: () => void }) => {
  const tags = abilityTags(item)
  return (
    <button
      type="button"
      className={`${plainButton} flex min-h-[72px] min-w-0 items-center gap-[12px] rounded-[5px] border-0 border-b border-solid border-secondary-50/16 bg-transparent px-[6px] py-[9px] text-left font-[inherit] leading-[inherit] text-inherit transition-colors duration-(--press) hover:bg-secondary-50/8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-400 active:bg-secondary-50/16`}
      data-opener={item.id}
      onClick={onOpen}
    >
      <ContentImage
        category="items"
        assetKey={item.id}
        alt=""
        className="size-[48px] flex-none rounded-[5px] bg-secondary-100"
      />
      <span className="min-w-0 flex-1">
        <b className={`block ${serif} text-[16px] leading-[1.5]`}>{item.name}</b>
        {tags.length > 0 ? (
          <ItemTags tags={tags} />
        ) : (
          <small className="block truncate text-[13px] leading-[1.5] text-secondary-200">
            {sourceLine(item)}
          </small>
        )}
      </span>
    </button>
  )
}
