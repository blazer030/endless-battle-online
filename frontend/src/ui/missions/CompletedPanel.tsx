import { completedRows } from "../../game/missionTalk"
import type { MissionBoardVo } from "../../game/missions"
import { ListRow, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { MissionPicture } from "./MissionPicture"

type Props = { board: MissionBoardVo; open: boolean; onSelect: (missionId: string) => void }

// 完成過的一般委託，最近完成的在最上面
export const CompletedPanel = ({ board, open, onSelect }: Props) => {
  const rows = completedRows(board)
  return (
    <Panel
      title="已完成"
      aside={rows.length}
      tall
      open={open}
      header={<div className="h-px flex-none bg-secondary-50/18" />}
    >
      <RowList label="已完成">
        {rows.map(({ id, picture, title, giver, level }) => (
          <li key={id}>
            <ListRow
              picture={<MissionPicture picture={picture} />}
              name={title}
              level={level}
              detail={{ text: giver }}
              onSelect={() => onSelect(id)}
            />
          </li>
        ))}
      </RowList>
    </Panel>
  )
}
