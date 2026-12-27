import type { Meta, StoryObj } from "@storybook/react-vite"
import item from "../../assets/placeholders/items.svg"
import { SocketHole } from "../bag/SocketHole"
import { ContentImage } from "../ContentImage"
import { ListRow, PinnedRow, RowList } from "./ListRow"
import { Panel } from "./Panel"
import { PanelButton } from "./PanelButton"
import { RequirementTag } from "./RequirementTag"
import { SectionHeading } from "./SectionHeading"
import { StatTag } from "./StatTag"
import { StatusTag } from "./StatusTag"
import { StoryStage } from "./StoryStage"

const picture = <img src={item} alt="" />
const onSelect = () => {}

const meta: Meta = { title: "面板/清單列" }

export default meta

export const Rows: StoryObj = {
  name: "一般、置頂、變淡、條件不足、疊東西、空的段落",
  render: () => (
    <StoryStage>
      <Panel
        tall
        label="清單"
        header={
          <PinnedRow
            picture={
              <>
                {picture}
                <span className="absolute inset-x-0 bottom-[2px] flex justify-center gap-px">
                  <span className="size-[11px]">
                    <SocketHole stoneId={null} />
                  </span>
                  <span className="size-[11px]">
                    <SocketHole stoneId={null} />
                  </span>
                </span>
              </>
            }
            name="木杖 +1"
            status={<StatusTag>裝備中</StatusTag>}
            side="上限 +4"
            tags={<StatTag name="魔法攻擊" value="+6" />}
            onSelect={onSelect}
          />
        }
      >
        <RowList>
          <li>
            <ListRow
              picture={picture}
              name="傷害魔石LV2"
              status={<StatusTag>可以做 2</StatusTag>}
              side="90%"
              sideTone="good"
              requirements={
                <>
                  材料
                  <RequirementTag name="傷害魔石LV1" value="4/2" />
                  <RequirementTag name="魔石溶劑" value="0/1" unmet />
                </>
              }
              onSelect={onSelect}
            />
          </li>
          <li>
            <ListRow
              picture={picture}
              name="木刀 +3"
              side="已達上限"
              unavailable
              onSelect={onSelect}
            />
          </li>
          <li>
            <ListRow
              picture={picture}
              name="皮靴"
              status={<StatusTag kind="error">失效</StatusTag>}
              side="上限 +3"
              unmet
              onSelect={onSelect}
            />
          </li>
          <li>
            <ListRow
              picture={picture}
              name="力量魔石LV1"
              status={<StatusTag kind="muted">已鑲嵌</StatusTag>}
              side="持有 2"
              unavailable
            />
          </li>
          <li>
            <ListRow picture={picture} name="獠牙" side="0/1" sideTone="bad">
              <span className="mt-[6px] flex">
                <PanelButton kind="plain" onClick={onSelect}>
                  配方
                </PanelButton>
              </span>
            </ListRow>
          </li>
        </RowList>
        <SectionHeading title="第 2 孔" note="1 / 3" empty="背包裡沒有魔石" />
      </Panel>
    </StoryStage>
  ),
}

export const Prices: StoryObj = {
  name: "價格（買得起、金錢不夠）",
  render: () => (
    <StoryStage>
      <Panel label="商品">
        <RowList>
          <li>
            <ListRow
              picture={picture}
              name="短劍"
              price={{ amount: 11 }}
              tags={<StatTag name="物理攻擊" value="+26" />}
              onSelect={onSelect}
            />
          </li>
          <li>
            <ListRow
              picture={picture}
              name="末日之劍"
              price={{ amount: 1_232_114, short: true }}
              tags={<StatTag name="物理攻擊" value="+2,800" />}
              onSelect={onSelect}
            />
          </li>
        </RowList>
      </Panel>
    </StoryStage>
  ),
}

const medals = ["item-1304", "item-1305", "item-1306", "item-1307", "item-2222"].map((itemId) => ({
  picture: <ContentImage category="items" assetKey={itemId} alt="" />,
  name: itemId,
}))

export const Costs: StoryObj = {
  name: "花費（兩種、不夠、五種排到下一行）",
  render: () => (
    <StoryStage>
      <Panel label="兌換">
        <RowList>
          <li>
            <ListRow
              picture={picture}
              name="C級傭兵"
              cost={{
                entries: medals
                  .slice(0, 2)
                  .map((medal, index) => ({ ...medal, quantity: 13, short: index === 1 })),
              }}
              tags={<StatTag name="金錢" value="70%" />}
              onSelect={onSelect}
            />
          </li>
          <li>
            <ListRow
              picture={picture}
              name="劣質打孔石 ×3"
              cost={{
                entries: medals.map((medal) => ({ ...medal, quantity: 1 })),
                underName: true,
              }}
              onSelect={onSelect}
            />
          </li>
        </RowList>
      </Panel>
    </StoryStage>
  ),
}
