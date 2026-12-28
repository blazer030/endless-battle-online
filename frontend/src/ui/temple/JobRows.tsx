import type { TempleJobRow } from "../../game/templeJobs"
import { hasContentArt } from "../../render/contentAssets"
import { JobRow } from "../kit/JobRow"

type RowProps = { row: TempleJobRow; height?: number; onOpen: (jobId: string) => void }

export const TempleRow = ({ row, height, onOpen }: RowProps) => (
  <JobRow
    name={row.name}
    sceneKey={row.id}
    portraitKey={hasContentArt("portraits", row.portraitKey) ? row.portraitKey : null}
    proficiency={row.proficiency}
    tags={row.tags}
    requirements={row.requirements}
    dimmed={row.dimmed}
    height={height}
    onSelect={() => onOpen(row.id)}
  />
)

type Props = {
  label: string
  rows: readonly TempleJobRow[]
  height?: number
  onOpen: (jobId: string) => void
}

export const JobRows = ({ label, rows, height, onOpen }: Props) => (
  <ul className="m-0 flex list-none flex-col gap-[8px] p-0" aria-label={label}>
    {rows.map((row) => (
      <li key={row.id}>
        <TempleRow row={row} height={height} onOpen={onOpen} />
      </li>
    ))}
  </ul>
)
