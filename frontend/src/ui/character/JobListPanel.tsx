import type { CharacterJobList } from "../../game/characterSkills"
import { tierIdOf } from "../../game/jobTiers"
import { Panel } from "../kit/Panel"
import { Tabs } from "../kit/Tabs"
import { SkillJobRow } from "./SkillsPage"

type Props = {
  open: boolean
  list: CharacterJobList
  sex: number
  // 第幾次打開：換了就回到頂端
  opening: number
  onTierChange: (tier: number) => void
  onChoose: (jobId: string) => void
}

// 要看哪個職業的技能：現職固定在分頁上面，下面是選到的那一階
export const JobListPanel = ({ open, list, sex, opening, onTierChange, onChoose }: Props) => (
  <Panel
    label="職業清單"
    tall
    open={open}
    scrollKey={`${opening}-${list.tier}`}
    header={
      <>
        {list.current !== null && (
          <div className="mx-[8px] mt-[8px] mb-[4px] flex-none rounded-[6px] shadow-[0_1px_0_var(--color-tertiary-300)]">
            <SkillJobRow
              row={list.current}
              sex={sex}
              onSelect={() => list.current !== null && onChoose(list.current.jobId)}
            />
          </div>
        )}
        <Tabs
          label="職業的階"
          tabs={list.tabs}
          selected={tierIdOf(list.tier)}
          onSelect={(id) => onTierChange(Number(id))}
        />
      </>
    }
  >
    <ul className="m-0 flex list-none flex-col gap-[8px] p-0 pt-[6px]" aria-label="職業">
      {list.rows.map((row) => (
        <li key={row.jobId}>
          <SkillJobRow row={row} sex={sex} onSelect={() => onChoose(row.jobId)} />
        </li>
      ))}
    </ul>
  </Panel>
)
