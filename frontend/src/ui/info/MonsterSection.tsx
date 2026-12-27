import { useMemo, useState } from "react"
import { placeBlocks, starLevels, type MonsterCardView } from "../../game/infoMonsterPage"
import type { InfoMonstersVo } from "../../game/infoMonsters"
import type { MonsterRoute } from "../../game/infoPath"
import { ContentImage } from "../ContentImage"
import { plainButton, serif } from "../kit/classes"
import { cellFace, focusRing } from "./classes"
import { FilterPanel } from "./FilterPanel"
import { InfoTag } from "./InfoTag"
import { SectionList, StatusPanel } from "./SectionList"
import { StarSwitch } from "./StarSwitch"
import { UnderlineTabs } from "./UnderlineTabs"
import { useReturnFocus } from "./useReturnFocus"
import type { SectionData } from "./useSectionData"

type Props = {
  section: SectionData<InfoMonstersVo>
  // 清單的狀態；明細另外開在上面
  route: MonsterRoute
  isBehindWindow: boolean
  onChange: (route: MonsterRoute) => void
  // 搜尋時選的、所在大區沒有的星數；不寫進網址，null 時照網址
  searchStars: number | null
  onStarsChange: (stars: number) => void
  onSearchStarsClear: () => void
  onOpen: (monsterId: string, stars: number) => void
}

const noMonsters: InfoMonstersVo = { areas: [], places: [], monsters: [] }

export const MonsterSection = ({
  section,
  route,
  isBehindWindow,
  onChange,
  searchStars,
  onStarsChange,
  onSearchStarsClear,
  onOpen,
}: Props) => {
  const [search, setSearchText] = useState("")
  // 開始與清掉搜尋都不留 searchStars
  const setSearch = (text: string) => {
    if (search.trim() === "" || text.trim() === "") onSearchStarsClear()
    setSearchText(text)
  }
  const data = section.loaded.status === "ready" ? section.loaded.data : noMonsters
  const { areas } = data
  const areaId = route.area ?? areas[0]?.id ?? ""
  const stars = (search.trim() === "" ? null : searchStars) ?? route.stars
  const levels = useMemo(() => starLevels(data, areaId, search), [data, areaId, search])
  const blocks = useMemo(
    () => placeBlocks(data, { areaId, search, stars }),
    [data, areaId, search, stars],
  )
  const { listRef, rememberOpener } = useReturnFocus(isBehindWindow)
  const searched = search.trim()

  return (
    <SectionList
      listRef={listRef}
      isBehindWindow={isBehindWindow}
      section={section}
      filter={
        <FilterPanel
          title="怪物"
          search={{ text: search, placeholder: "怪物名稱", onChange: setSearch }}
        >
          <UnderlineTabs
            label="大區"
            options={areas.map(({ id, name }) => ({ value: id, text: name }))}
            value={searched === "" ? areaId : null}
            onChange={(area) => {
              setSearch("")
              onChange({ ...route, area })
            }}
          />
          <StarSwitch
            levels={levels}
            stars={stars}
            className="max-md:w-full max-md:border-0 max-md:border-t max-md:border-solid max-md:border-secondary-50/16 max-md:px-[12px] max-md:py-[10px] md:h-[46px] md:px-[6px]"
            onChange={onStarsChange}
          />
        </FilterPanel>
      }
    >
      {blocks.length === 0 && searched !== "" && <StatusPanel>沒有「{searched}」</StatusPanel>}
      {blocks.map((block) => (
        <section
          key={block.id}
          className="mt-[10px] overflow-hidden rounded-[10px] bg-black/70 pb-[10px] md:mt-[14px] md:pb-[16px]"
          aria-label={block.name}
        >
          <header className="relative isolate flex h-[92px] flex-col justify-center gap-[2px] px-[16px] text-tertiary-50 md:h-[104px] md:px-[24px]">
            <ContentImage
              category="battlefields"
              assetKey={String(block.id)}
              alt=""
              className="absolute inset-0 -z-10 size-full object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,--alpha(var(--color-black)/78%),--alpha(var(--color-black)/60%)_62%,--alpha(var(--color-black)/20%))] md:bg-[linear-gradient(90deg,--alpha(var(--color-black)/78%),--alpha(var(--color-black)/50%)_45%,--alpha(var(--color-black)/5%)_80%)]" />
            <div className="flex items-baseline gap-[14px]">
              <h2
                className={`m-0 ${serif} text-[20px] leading-[1.35] font-black tracking-[.05em] md:text-[22px]`}
              >
                {block.name}
              </h2>
              <span className="text-[14px] tabular-nums">{block.levels}</span>
            </div>
            {block.subPlaces !== "" && (
              <p className="m-0 text-[13px] text-tertiary-50/90 md:text-[14px]">
                {block.subPlaces}
              </p>
            )}
          </header>
          <div className="mt-[12px] grid grid-cols-2 gap-[8px] px-[8px] md:grid-cols-[repeat(auto-fill,minmax(170px,1fr))] md:gap-[12px] md:px-[16px]">
            {block.monsters.map((card) => (
              <MonsterCard
                key={card.id}
                card={card}
                onOpen={() => {
                  rememberOpener(card.id)
                  onOpen(card.id, card.stars)
                }}
              />
            ))}
          </div>
        </section>
      ))}
    </SectionList>
  )
}

const MonsterCard = ({ card, onOpen }: { card: MonsterCardView; onOpen: () => void }) => (
  <button
    type="button"
    className={`${plainButton} ${focusRing} ${cellFace} relative flex flex-col items-center rounded-[6px] px-[8px] pt-[8px] pb-[10px] text-center font-[inherit] leading-[inherit] text-inherit`}
    data-opener={card.id}
    onClick={onOpen}
  >
    <span className="absolute top-[14px] left-[14px] flex gap-[4px]">
      {card.isRare && <InfoTag className="bg-tertiary-600">稀有</InfoTag>}
      {card.startsAt !== null && (
        <InfoTag className="bg-tertiary-600">{`${card.startsAt} 星起`}</InfoTag>
      )}
    </span>
    <ContentImage
      category="monsters"
      assetKey={card.id}
      alt=""
      className="aspect-square w-full rounded-[5px] bg-secondary-100 object-contain"
    />
    <b className={`${serif} mt-[6px] text-[16px] leading-[1.5]`}>{card.name}</b>
    <span className="text-[13px] text-secondary-200 tabular-nums">
      {`${card.levels}\u3000${card.element}`}
    </span>
  </button>
)
