import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import fruit from "../../assets/companions/fruit-vigor.webp"
import monster from "../../assets/placeholders/monsters.svg"
import { FruitRow } from "./FruitRow"
import { RowList } from "./ListRow"
import { Panel } from "./Panel"
import { PetRow } from "./PetRow"
import { RarityTag } from "./RarityTag"
import { SegmentedControl } from "./SegmentedControl"
import { SelectionBar } from "./SelectionBar"
import { SortControl } from "./SortControl"
import { StatTag } from "./StatTag"
import { StatusTag } from "./StatusTag"
import { StoryStage } from "./StoryStage"

const picture = <img src={monster} alt="" />
const pets = [
  { id: 1, name: "小風", level: 12, rarity: "Common", species: "綠風蜂" },
  { id: 2, name: "十二個字的名字會被截掉", level: 149, rarity: "Rare", species: "謎語貓" },
  { id: 3, name: "少見的", level: 40, rarity: "Uncommon" },
  { id: 4, name: "傳說的", level: 60, rarity: "Legendary" },
] as const

const meta: Meta = { title: "面板/寵物" }

export default meta

const Selecting = () => {
  const [selected, setSelected] = useState<readonly number[]>([2])
  const [reversed, setReversed] = useState(false)
  return (
    <StoryStage height={624}>
      <Panel
        tall
        label="餵寵物"
        header={
          <div className="relative z-1 flex h-[48px] items-center justify-between px-[10px]">
            <SegmentedControl
              label="稀有度"
              choices={["全部", "普通", "稀有"]}
              selected="全部"
              disabled={["稀有"]}
              onSelect={() => {}}
            />
            <SortControl
              below="row"
              options={[
                { key: "level", label: "等級" },
                { key: "newest", label: "取得順序" },
              ]}
              selected="level"
              reversed={reversed}
              onChoose={() => setReversed(!reversed)}
            />
          </div>
        }
        footer={
          <SelectionBar
            label="餵寵物"
            count={`已選 ${selected.length} 隻`}
            gain="經驗 +500"
            before="Lv 10"
            after="Lv 11"
            raised
            action="餵"
            disabled={selected.length === 0}
            onAction={() => {}}
          />
        }
      >
        <RowList>
          {pets.map(({ id, rarity, ...pet }) => (
            <li key={id}>
              <PetRow
                {...pet}
                picture={picture}
                tags={
                  <>
                    <RarityTag rarity={rarity} />
                    <StatTag name="經驗" value="+100" />
                  </>
                }
                selected={selected.includes(id)}
                onPress={() =>
                  setSelected(
                    selected.includes(id)
                      ? selected.filter((other) => other !== id)
                      : [...selected, id],
                  )
                }
              />
            </li>
          ))}
          <li>
            <PetRow
              picture={picture}
              name="跟著出門的"
              level={12}
              status={<StatusTag>攜帶中</StatusTag>}
              tags={null}
              selected={false}
              disabled
              onPress={() => {}}
            />
          </li>
        </RowList>
      </Panel>
    </StoryStage>
  )
}

export const Selection: StoryObj = {
  name: "可勾選的列、篩選與排序、合計列",
  render: () => <Selecting />,
}

export const Fruits: StoryObj = {
  name: "餵果實的列：平常、加成滿了、都停用",
  render: () => (
    <StoryStage>
      <Panel tall label="餵果實">
        {[
          { name: "物理傷害", value: "+3.2%", ratio: 0.32, full: false, disabled: false },
          { name: "魔法傷害", value: "+10%", ratio: 1, full: true, disabled: false },
          { name: "最大 HP", value: "+0%", ratio: 0, full: false, disabled: true },
        ].map(({ full, disabled, ...row }) => (
          <FruitRow
            key={row.name}
            {...row}
            fruits={(["small", "medium"] as const).map((size, index) => ({
              label: `${row.name} ${size}`,
              size,
              picture: fruit,
              bonus: { text: `+0.${index + 1}%`, dimmed: full },
              love: { text: `♥+${index + 1}` },
              disabled,
              onPress: () => {},
            }))}
          />
        ))}
      </Panel>
    </StoryStage>
  ),
}
