import type { HonourExchange, HonourShopVo } from "../../game/honour"
import {
  exchangeRow,
  exchangesOf,
  exchangesUsing,
  honourTabs,
  shownTab,
  toggleMedal,
  type HonourTabId,
} from "../../game/honourTalk"
import { ContentImage } from "../ContentImage"
import { requirementTagsOf } from "../items/requirementTagsOf"
import { tagsOf } from "../items/tagsOf"
import { ListRow, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { Tabs } from "../kit/Tabs"
import { MedalFilter } from "./MedalFilter"
import { RewardPicture } from "./RewardPicture"

// 正在看清單的哪裡；tab 還沒選過是 null，medalIds 空的是全部
export type ListView = { readonly tab: HonourTabId | null; readonly medalIds: readonly string[] }

type Props = {
  // 還沒讀到是 null
  shop: HonourShopVo | null
  open: boolean
  view: ListView
  onViewChange: (view: ListView) => void
  onSelect: (exchange: HonourExchange) => void
}

// 名稱右邊放得下兩種勳章，再多就排到下一行
const MostCostsBesideName = 2

const ExchangeRow = ({
  exchange,
  onSelect,
}: {
  exchange: HonourExchange
  onSelect: () => void
}) => {
  const { title, cost, tags, requirements } = exchangeRow(exchange)
  return (
    <ListRow
      picture={<RewardPicture {...exchange} />}
      name={title}
      cost={{
        entries: cost.map(({ itemId, name, quantity, short }) => ({
          picture: <ContentImage category="items" assetKey={itemId} alt="" />,
          name,
          quantity,
          short,
        })),
        underName: cost.length > MostCostsBesideName,
      }}
      tags={tagsOf(tags)}
      requirements={requirementTagsOf(requirements)}
      unmet={requirements.some(({ met }) => !met)}
      onSelect={onSelect}
    />
  )
}

// 兌換清單：勳章篩選、分頁與每一項兌換
export const ExchangePanel = ({ shop, open, view, onViewChange, onSelect }: Props) => {
  const { medals, exchanges } = shop ?? { medals: [], exchanges: [] }
  const usable = exchangesUsing(exchanges, view.medalIds)
  const tab = shownTab(usable, view.tab)
  const tabs = honourTabs(usable)
  // 目前的分頁沒有東西時換到第一個有東西的，之後取消篩選也留在那裡
  const filter = (medalIds: readonly string[]) =>
    onViewChange({ tab: shownTab(exchangesUsing(exchanges, medalIds), tab), medalIds })
  return (
    <Panel
      label="勳章所"
      tall
      open={open}
      scrollKey={[tab, ...view.medalIds].join()}
      header={
        <>
          <MedalFilter
            medals={medals}
            selected={view.medalIds}
            onToggle={(medalId) =>
              filter(
                toggleMedal(
                  view.medalIds,
                  medalId,
                  medals.map(({ itemId }) => itemId),
                ),
              )
            }
            onSelectAll={() => filter([])}
          />
          <Tabs
            label="兌換的分類"
            tabs={tabs}
            selected={tab}
            onSelect={(id) => onViewChange({ ...view, tab: id })}
          />
        </>
      }
    >
      <RowList label={tabs.find(({ id }) => id === tab)?.label}>
        {exchangesOf(usable, tab).map((exchange) => (
          <li key={exchange.id}>
            <ExchangeRow exchange={exchange} onSelect={() => onSelect(exchange)} />
          </li>
        ))}
      </RowList>
    </Panel>
  )
}
