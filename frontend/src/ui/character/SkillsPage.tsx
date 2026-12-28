import purse from "../../assets/town/purse.webp"
import type { CharacterJobRow, CharacterSkillRow } from "../../game/characterSkills"
import { formatNumber } from "../../game/format"
import { portraitKey } from "../../game/portrait"
import { hasContentArt } from "../../render/contentAssets"
import { number } from "../kit/classes"
import { JobRow } from "../kit/JobRow"
import { ListRow, RowList } from "../kit/ListRow"
import { RequirementTag } from "../kit/RequirementTag"
import { StatusTag } from "../kit/StatusTag"
import { SkillPicture } from "../skills/SkillPicture"

type JobProps = {
  row: CharacterJobRow
  sex: number
  // 技能分頁上面那一列：按了開職業清單，沒有別的職業時不能按
  opensList?: { enabled: boolean }
  onSelect: () => void
}

export const SkillJobRow = ({ row, sex, opensList, onSelect }: JobProps) => {
  const portrait = portraitKey(row.jobId, sex)
  return (
    <JobRow
      name={row.name}
      sceneKey={row.jobId}
      portraitKey={hasContentArt("portraits", portrait) ? portrait : null}
      caption={row.caption}
      tags={row.current ? [{ text: "現職" }] : []}
      height={64}
      selected={opensList === undefined && row.selected}
      chevron={opensList !== undefined}
      inert={opensList?.enabled === false}
      onSelect={onSelect}
    />
  )
}

const statusLooks: Record<CharacterSkillRow["status"]["kind"], string> = {
  level: `${number} font-bold text-secondary-50`,
  maximum: `${number} font-bold text-tertiary-300`,
  unlearned: "text-[13px] font-medium text-secondary-200",
}

const SkillRow = ({ row, onSelect }: { row: CharacterSkillRow; onSelect: () => void }) => (
  <ListRow
    picture={<SkillPicture icon={row.icon} frame={row.frame} />}
    framed={false}
    name={row.name}
    status={
      <StatusTag kind={row.slotType === "Active" ? "plain" : "muted"}>{row.typeLabel}</StatusTag>
    }
    side={
      <span className={statusLooks[row.status.kind]} data-status={row.status.kind}>
        {row.status.text}
      </span>
    }
    onSelect={onSelect}
  >
    <span className="text-[13px] leading-[1.5] text-pretty text-secondary-200">
      {row.description}
    </span>
    {row.prerequisite !== null && (
      <span className="mt-[3px] mb-px flex items-center gap-[6px] text-[12px] leading-[16px] font-medium text-secondary-200">
        需要
        <RequirementTag {...row.prerequisite} unmet />
      </span>
    )}
    {row.cost !== null && (
      <span
        className={`mt-[2px] flex items-center gap-[4px] text-[14px] leading-[1.5] font-bold tabular-nums ${row.cost.short ? "text-error-300" : "text-tertiary-300"}`}
        data-testid="skill-cost"
        data-short={row.cost.short ? "" : undefined}
      >
        <img className="size-[16px] object-contain" src={purse} alt="" />
        {`${formatNumber(row.cost.amount)} `}
        <span className="sr-only">{row.cost.short ? "金錢（不足）" : "金錢"}</span>
      </span>
    )}
  </ListRow>
)

type Props = {
  rows: readonly CharacterSkillRow[]
  onOpenSkill: (skillId: string) => void
}

// 技能分頁：正在看的職業的技能，按下去由主角說
export const SkillsPage = ({ rows, onOpenSkill }: Props) => (
  <div className="px-[8px] pt-[2px] pb-[14px]">
    <RowList label="技能">
      {rows.map((row) => (
        <li key={row.id}>
          <SkillRow row={row} onSelect={() => onOpenSkill(row.id)} />
        </li>
      ))}
    </RowList>
  </div>
)
