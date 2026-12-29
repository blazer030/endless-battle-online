import { useState } from "react"
import type { DeployGroup, DeployPlace } from "../../game/companions"
import { ListRow, PlaceholderRows, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { Tabs } from "../kit/Tabs"

type Props = {
  open: boolean
  // 還沒讀到是 null
  groups: readonly DeployGroup[] | null
  failed: boolean
  onSelect: (place: DeployPlace) => void
}

// 派去哪裡：一塊大陸一個分頁
export const DeploymentPanel = ({ open, groups, failed, onSelect }: Props) => {
  const [tab, setTab] = useState<string | null>(null)
  const group = groups?.find(({ name }) => name === tab) ?? groups?.at(0)
  return (
    <Panel
      title="冒險地"
      open={open}
      tall
      scrollKey={group?.name}
      header={
        groups !== null &&
        group && (
          <Tabs
            label="大陸"
            tabs={groups.map(({ name }) => ({ id: name, label: name }))}
            selected={group.name}
            look="spread"
            onSelect={setTab}
          />
        )
      }
    >
      {groups === null && !failed && <PlaceholderRows />}
      <RowList>
        {group?.places.map((place) => (
          <li key={place.id}>
            <ListRow name={place.name} side={place.level} onSelect={() => onSelect(place)} />
          </li>
        ))}
      </RowList>
    </Panel>
  )
}
