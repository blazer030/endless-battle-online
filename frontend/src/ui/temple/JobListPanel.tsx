import { tierIdOf } from "../../game/jobTiers"
import type { TempleJobList } from "../../game/templeJobs"
import { Panel } from "../kit/Panel"
import { Tabs } from "../kit/Tabs"
import { JobRows, TempleRow } from "./JobRows"

type Props = {
  open: boolean
  list: TempleJobList
  tier: number
  // 第幾次從外面打開：換了就回到頂端
  opening: number
  onTierChange: (tier: number) => void
  onOpen: (jobId: string) => void
}

// 職業列表：目前職業固定在分頁上面，下面是選到的那一階
export const JobListPanel = ({ open, list, tier, opening, onTierChange, onOpen }: Props) => (
  <Panel
    label="職業列表"
    tall
    open={open}
    scrollKey={`${opening}-${tier}`}
    header={
      <>
        {list.current !== null && (
          <div className="mx-[8px] mt-[8px] mb-[4px] flex-none rounded-[6px] shadow-[0_1px_0_var(--color-tertiary-300)]">
            <TempleRow row={list.current} onOpen={onOpen} />
          </div>
        )}
        <Tabs
          label="職業的階"
          tabs={list.tabs}
          selected={tierIdOf(tier)}
          onSelect={(id) => onTierChange(Number(id))}
        />
      </>
    }
  >
    <div className="pt-[6px]">
      <JobRows label="職業" rows={list.rows} onOpen={onOpen} />
    </div>
  </Panel>
)
