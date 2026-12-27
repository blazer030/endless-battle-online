import { useEffect, useMemo, useState } from "react"
import { placeBlocks, resolveMonsterRoute, type MonsterCardView } from "../../game/infoMonsterPage"
import type { InfoMonstersVo } from "../../game/infoMonsters"
import type { MonsterRoute } from "../../game/infoPath"
import { ContentImage } from "../ContentImage"
import { plainButton, serif } from "../kit/classes"
import { cellFace, focusRing } from "./classes"
import { FilterPanel } from "./FilterPanel"
import { InfoTag } from "./InfoTag"
import { InfoWindow } from "./InfoWindow"
import { MonsterDetail } from "./MonsterDetail"
import { SectionList, StatusPanel } from "./SectionList"
import { StarSwitch } from "./StarSwitch"
import { UnderlineTabs } from "./UnderlineTabs"
import type { InfoNavigation } from "./useInfoRoute"
import { useReturnFocus } from "./useReturnFocus"
import type { SectionData } from "./useSectionData"

type Props = {
  section: SectionData<InfoMonstersVo>
  route: MonsterRoute
  navigation: InfoNavigation
}

const noMonsters: InfoMonstersVo = { areas: [], places: [], monsters: [] }

export const MonsterSection = ({ section, route: opened, navigation }: Props) => {
  const { canGoBack, open, replace, goBack } = navigation
  const [search, setSearch] = useState("")
  const data = section.loaded.status === "ready" ? section.loaded.data : null
  const { areas, places, monsters } = data ?? noMonsters
  const route = useMemo(
    () => (data === null ? opened : resolveMonsterRoute(data, opened)),
    [data, opened],
  )

  // 對上資料之後的網址；已經一樣時不會動
  useEffect(() => replace(route), [route, replace])

  const areaId = route.area ?? areas[0]?.id ?? ""
  const blocks = useMemo(
    () => placeBlocks(data ?? noMonsters, { areaId, search, stars: route.stars }),
    [data, areaId, search, route.stars],
  )
  const monster = monsters.find(({ id }) => id === route.monsterId)
  const place = places.find(({ id }) => id === monster?.placeId)
  const isOpen = data !== null && monster !== undefined
  const { listRef, rememberOpener } = useReturnFocus(isOpen)
  const searched = search.trim()
  const selectStars = (stars: number) => replace({ ...route, stars })

  return (
    <>
      <SectionList
        listRef={listRef}
        isBehindWindow={isOpen}
        section={section}
        filter={
          <FilterPanel title="怪物" placeholder="怪物名稱" search={search} onSearch={setSearch}>
            <UnderlineTabs
              label="大區"
              options={areas.map(({ id, name }) => ({ value: id, text: name }))}
              value={searched === "" ? areaId : null}
              onChange={(area) => {
                setSearch("")
                replace({ ...route, area })
              }}
            />
            <StarSwitch
              stars={route.stars}
              className="max-md:w-full max-md:border-0 max-md:border-t max-md:border-solid max-md:border-secondary-50/16 max-md:px-[12px] max-md:py-[10px] md:h-[46px] md:px-[6px]"
              onChange={selectStars}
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
                    open({ ...route, monsterId: card.id })
                  }}
                />
              ))}
            </div>
          </section>
        ))}
      </SectionList>
      {monster !== undefined && place !== undefined && (
        <InfoWindow
          title="怪物"
          label={monster.name}
          maximumWidth={960}
          onClose={() => open({ ...route, monsterId: null })}
          onBack={canGoBack ? goBack : undefined}
        >
          <MonsterDetail
            key={monster.id}
            monster={monster}
            place={place}
            stars={route.stars}
            onStarsChange={selectStars}
          />
        </InfoWindow>
      )}
    </>
  )
}

const MonsterCard = ({ card, onOpen }: { card: MonsterCardView; onOpen: () => void }) => (
  <button
    type="button"
    className={`${plainButton} ${focusRing} ${cellFace} relative flex flex-col items-center rounded-[6px] px-[8px] pt-[8px] pb-[10px] text-center font-[inherit] leading-[inherit] text-inherit`}
    data-opener={card.id}
    onClick={onOpen}
  >
    {card.isRare && (
      <span className="absolute top-[14px] left-[14px]">
        <InfoTag className="bg-tertiary-600">稀有</InfoTag>
      </span>
    )}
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
