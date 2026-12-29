import {
  dailyEmptyText,
  handCards,
  missionRows,
  missionTabs,
  RegularEmptyText,
  resetText,
  type MissionRow,
} from "../../game/missionTalk"
import {
  completedRegular,
  MaxActiveMissions,
  type BoardPage,
  type MissionBoardVo,
} from "../../game/missions"
import { ItemTags } from "../items/ItemTags"
import { plainButton, sans } from "../kit/classes"
import { EmptyList, ListRow, PlaceholderRows, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { StatusTag } from "../kit/StatusTag"
import { Tabs } from "../kit/Tabs"
import { HandCards } from "./HandCards"
import { MissionPicture } from "./MissionPicture"

type Props = {
  // 還沒讀到是 null
  board: MissionBoardVo | null
  level: number
  open: boolean
  tab: BoardPage
  onTabChange: (tab: BoardPage) => void
  onSelect: (missionId: string) => void
  onOpenCompleted: () => void
}

const Row = ({ row, onSelect }: { row: MissionRow; onSelect: () => void }) => (
  <ListRow
    picture={<MissionPicture picture={row.picture} />}
    name={row.title}
    status={row.done ? <StatusTag kind="muted">完成</StatusTag> : undefined}
    level={row.level}
    detail={{ text: row.objective, more: row.more }}
    tags={<ItemTags tags={row.rewards} />}
    unavailable={row.done}
    onSelect={onSelect}
  />
)

const CompletedButton = ({ count, onClick }: { count: number; onClick: () => void }) => (
  <button
    type="button"
    className={`${plainButton} relative h-[28px] rounded-[6px] bg-secondary-50/12 px-[10px] ${sans} text-[13px] leading-none font-medium text-secondary-200 transition-colors duration-100 after:absolute after:inset-x-0 after:-inset-y-[8px] hover:bg-secondary-50/24 active:bg-secondary-50/32`}
    onClick={onClick}
  >
    已完成{" "}
    <small className="ml-[6px] text-[13px] font-bold text-secondary-50 tabular-nums">{count}</small>
  </button>
)

// 任務板的清單：手邊的小卡固定在上面，下面分每日與一般，只有清單會捲
export const MissionPanel = ({
  board,
  level,
  open,
  tab,
  onTabChange,
  onSelect,
  onOpenCompleted,
}: Props) => {
  const rows = missionRows(board, tab)
  const tabs = missionTabs(board)
  const completedCount = board === null ? 0 : completedRegular(board).length
  const showsReset = board !== null && tab === "daily" && rows.length > 0
  return (
    <Panel
      title="進行中"
      titleNote={`${board?.active.length ?? 0} / ${board?.activeLimit ?? MaxActiveMissions}`}
      aside={
        completedCount > 0 ? (
          <CompletedButton count={completedCount} onClick={onOpenCompleted} />
        ) : undefined
      }
      tall
      open={open}
      scrollKey={tab}
      header={
        <>
          <HandCards cards={handCards(board)} onSelect={onSelect} />
          <Tabs
            label="委託的分類"
            tabs={tabs}
            selected={tab}
            look="fitted"
            aside={showsReset ? resetText(board, new Date()) : undefined}
            onSelect={onTabChange}
          />
        </>
      }
    >
      {board === null ? (
        <PlaceholderRows />
      ) : rows.length === 0 ? (
        <EmptyList>{tab === "daily" ? dailyEmptyText(board, level) : RegularEmptyText}</EmptyList>
      ) : (
        <RowList label={tabs.find(({ id }) => id === tab)?.label}>
          {rows.map((row) => (
            <li key={row.id}>
              <Row row={row} onSelect={() => onSelect(row.id)} />
            </li>
          ))}
        </RowList>
      )}
    </Panel>
  )
}
