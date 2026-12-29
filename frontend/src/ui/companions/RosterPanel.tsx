import { formatNumber } from "../../game/format"
import { textTag } from "../../game/itemTags"
import type { MercenaryCatalogueEntry, MercenaryOverviewVo } from "../../game/mercenaries"
import { ItemTags } from "../items/ItemTags"
import { ListRow, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { StatTag } from "../kit/StatTag"
import { StatusTag } from "../kit/StatusTag"
import { GradePicture } from "./GradePicture"

type Props = {
  open: boolean
  // 還沒讀到是 null
  overview: MercenaryOverviewVo | null
  money: number
  onSelect: (entry: MercenaryCatalogueEntry) => void
}

// 傭兵名冊：五級各一列，能不能簽按了才由巴頓說
export const RosterPanel = ({ open, overview, money, onSelect }: Props) => (
  <Panel title="傭兵名冊" open={open} tall>
    <RowList>
      {overview?.catalogue.map((entry) => {
        const { id, name, price, fights } = entry
        return (
          <li key={id}>
            <ListRow
              picture={<GradePicture name={name} />}
              name={name}
              status={overview.contract?.mercenaryId === id && <StatusTag>僱用中</StatusTag>}
              side={price === null ? "勳章所" : undefined}
              price={price === null ? undefined : { amount: price, short: money < price }}
              tags={
                <>
                  <StatTag name="金錢" value={`${entry.moneyPercent}%`} />
                  <StatTag name="寶物" value={`${entry.dropPercent}%`} />
                  <StatTag name="經驗" value={`${entry.experiencePercent}%`} />
                  <ItemTags tags={[textTag(`${formatNumber(fights)} 場`)]} />
                </>
              }
              onSelect={() => onSelect(entry)}
            />
          </li>
        )
      })}
    </RowList>
  </Panel>
)
