import type { ReactNode } from "react"
import { formatNumber } from "../../game/format"
import {
  feedingPreview,
  feedingRows,
  hasLongLevels,
  type FeedingPreview,
} from "../../game/petFeeding"
import type { PetView } from "../../game/petList"
import type { Pet } from "../../game/pets"
import { CardBlock } from "../kit/CardBlock"
import { number, sans, serif } from "../kit/classes"
import { ArrowIcon } from "../kit/icons"
import { EmptyList, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { PictureFrame } from "../kit/PictureFrame"
import { RarityTag } from "../kit/RarityTag"
import { SelectionBar } from "../kit/SelectionBar"
import { StatTag } from "../kit/StatTag"
import { HeadCard } from "../kit/HeadCard"
import { ExperienceMeter } from "./PetMeters"
import { PetFilterBar } from "./PetFilterBar"
import { PetHeading, PetPicture, PetSummaryRow } from "./PetSummaryRow"

type Props = {
  open: boolean
  pet: Pet
  pets: readonly Pet[]
  view: PetView
  selected: readonly number[]
  onViewChange: (view: PetView) => void
  onToggle: (pet: Pet) => void
  onFeed: () => void
}

const worthText = (worth: number) => `+${formatNumber(worth)}`

// 餵寵物：選幾隻一起餵；合計固定在面板底
export const PetFeedingPanel = ({
  open,
  pet,
  pets,
  view,
  selected,
  onViewChange,
  onToggle,
  onFeed,
}: Props) => {
  const others = pets.filter(({ id }) => id !== pet.id)
  const rows = feedingRows(pet, pets, view, selected)
  const { fed, worth, levelBefore, levelAfter, reachesHighest } = feedingPreview(
    pet,
    pets,
    selected,
  )
  return (
    <Panel
      label="餵寵物"
      open={open}
      tall
      // 換篩選或排序就從頭看
      scrollKey={`${view.filter}-${view.sort.key}-${view.sort.descending}`}
      header={
        <>
          <HeadCard picture={<PetPicture {...pet} />} name={pet.name} level={pet.level}>
            <ExperienceMeter pet={pet} />
          </HeadCard>
          <h3
            className={`m-0 flex h-[36px] flex-none items-center px-[14px] ${serif} text-[15px] leading-none font-bold text-tertiary-100`}
          >
            要餵的寵物
          </h3>
          {others.length > 0 && (
            <PetFilterBar pets={others} view={view} onViewChange={onViewChange} />
          )}
        </>
      }
      footer={
        <SelectionBar
          label="餵寵物"
          count={`已選 ${fed.length} 隻`}
          gain={`經驗 ${worthText(worth)}`}
          before={`Lv ${levelBefore}`}
          after={`Lv ${levelAfter}${reachesHighest ? " MAX" : ""}`}
          raised={levelAfter > levelBefore}
          action="餵"
          disabled={fed.length === 0}
          onAction={onFeed}
        />
      }
    >
      {rows.every(({ pet: other }) => other.carried) && (
        <EmptyList>{others.length === 0 ? "獸欄裡沒有其他寵物" : "沒有符合的寵物"}</EmptyList>
      )}
      <RowList>
        {rows.map(({ pet: other, ...row }) => (
          <li key={other.id}>
            <PetSummaryRow
              pet={other}
              tags={!other.carried && <StatTag name="經驗" value={worthText(other.absorbWorth)} />}
              {...row}
              onPress={() => onToggle(other)}
            />
          </li>
        ))}
      </RowList>
    </Panel>
  )
}

const Fact = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="flex items-baseline gap-[8px] text-[13px] leading-[1.75] tabular-nums">
    <span className="min-w-0 flex-1">{name}</span>
    {children}
  </div>
)

const Outcome = ({ pet, preview }: { pet: Pet; preview: FeedingPreview }) => {
  const { worth, levelBefore, levelAfter, experienceAfter } = preview
  const digits = `${number} ${hasLongLevels(preview) ? "text-[22px]" : "text-[26px]"} leading-[1.2] font-bold whitespace-nowrap`
  return (
    <>
      <div className="flex items-center justify-center gap-[8px] pb-[2px]">
        <b className={digits}>{`Lv ${levelBefore}`}</b>
        <ArrowIcon />
        <b
          className={`${digits} ${levelAfter > levelBefore ? "text-success-200" : ""}`}
        >{`Lv ${levelAfter}`}</b>
      </div>
      <Fact name={`${pet.name}的經驗`}>
        <b className="font-bold text-success-200">{worthText(worth)}</b>
      </Fact>
      <Fact name="餵完之後">
        <b className="font-bold whitespace-nowrap">{experienceAfter}</b>
      </Fact>
    </>
  )
}

// 餵寵物的確認卡：一隻時寫是哪一隻，多隻時列在下面、只捲那一段
export const FeedingCard = ({ pet, preview }: { pet: Pet; preview: FeedingPreview }) => {
  const { fed } = preview
  if (fed.length === 1)
    return (
      <>
        <PetHeading pet={fed[0]} />
        <CardBlock>
          <Outcome pet={pet} preview={preview} />
        </CardBlock>
      </>
    )
  return (
    <>
      <div className="flex-none px-[12px] pt-[10px] pb-[8px]">
        <Outcome pet={pet} preview={preview} />
      </div>
      <ul
        className={`m-0 min-h-0 list-none [scrollbar-width:none] overflow-y-auto border-0 border-t border-solid border-secondary-50/18 px-[12px] pt-[4px] pb-[12px] ${sans}`}
      >
        {fed.map((other) => (
          <li key={other.id} className="flex items-center gap-[8px] py-[5px]">
            <PictureFrame size="small">
              <PetPicture {...other} />
            </PictureFrame>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-[6px]">
                <b className={`min-w-0 truncate ${serif} text-[14px] font-bold`}>{other.name}</b>
                <span className={`flex-none ${number} text-[12px] font-bold text-tertiary-300`}>
                  {`Lv ${other.level}`}
                </span>
              </span>
              <span className="flex items-center gap-[6px] text-[13px]">
                <RarityTag rarity={other.rarity} />
                <b className="font-bold text-success-200">{worthText(other.absorbWorth)}</b>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
