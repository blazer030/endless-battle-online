import { DeleteOutlined } from "@ant-design/icons"
import { Button, Form, Input, InputNumber, Select, Space } from "antd"
import { useMemo, type ReactNode } from "react"
import { itemRepository } from "../items/itemRepository"
import { monsterRepository } from "../monsters/monsterRepository"
import { filterChoice, namedChoices, type Choice } from "../shared/choices"
import { useContentList } from "../shared/repository"
import { requiredNumber, requiredText } from "../shared/rules"
import type { AreaStarVo } from "./WorldVo"

const maximumStars = 5
const maximumLevelBonus = 200

// 新的星先帶最後一星的數值：加級不能比前一星低
const nextStar = (last: AreaStarVo | undefined): AreaStarVo => ({
  levelBonus: last?.levelBonus ?? 0,
  experienceMultiplier: last?.experienceMultiplier ?? 1,
  liberation: { title: "", kills: [], deliver: [] },
})

// 大區的星（表單欄位 stars）：第 1 星固定不能改，最多五星，只能從最後一星刪
export function AreaStarFields() {
  const form = Form.useFormInstance<{ stars: AreaStarVo[] }>()
  const monsters = useContentList(monsterRepository).data
  const items = useContentList(itemRepository).data
  // 任務怪平常遇不到，不能當擊殺目標
  const monsterChoices = useMemo(
    () => namedChoices((monsters ?? []).filter((monster) => monster.exclusiveMissionId === null)),
    [monsters],
  )
  const itemChoices = useMemo(() => namedChoices(items ?? []), [items])
  return (
    <Form.List name="stars">
      {(rows, { add, remove }) => (
        <Form.Item label="星（加級、經驗倍率）">
          {rows.map((row, index) => (
            <div key={row.key} style={{ marginBottom: 16 }}>
              <Space align="center">
                <span>第 {index + 1} 星</span>
                <Form.Item
                  name={[row.name, "levelBonus"]}
                  noStyle
                  rules={[requiredNumber(`第 ${index + 1} 星加級`)]}
                >
                  <InputNumber
                    aria-label={`第 ${index + 1} 星加級`}
                    precision={0}
                    min={0}
                    max={maximumLevelBonus}
                    disabled={index === 0}
                  />
                </Form.Item>
                <Form.Item
                  name={[row.name, "experienceMultiplier"]}
                  noStyle
                  rules={[requiredNumber(`第 ${index + 1} 星經驗倍率`)]}
                >
                  <InputNumber
                    aria-label={`第 ${index + 1} 星經驗倍率`}
                    min={0.01}
                    max={100}
                    step={0.1}
                    disabled={index === 0}
                  />
                </Form.Item>
                {index > 0 && index === rows.length - 1 && (
                  <Button
                    aria-label={`刪除第 ${index + 1} 星`}
                    icon={<DeleteOutlined />}
                    onClick={() => remove(row.name)}
                  />
                )}
              </Space>
              {index > 0 && (
                <LiberationFields
                  rowName={row.name}
                  star={`第 ${index + 1} 星`}
                  monsters={monsterChoices}
                  items={itemChoices}
                />
              )}
            </div>
          ))}
          {rows.length < maximumStars && (
            <Button onClick={() => add(nextStar(form.getFieldValue("stars").at(-1)))}>
              新增一顆星
            </Button>
          )}
        </Form.Item>
      )}
    </Form.List>
  )
}

type LiberationFieldsProps = {
  // 這顆星在 stars 裡的位置
  rowName: number
  // 欄位名稱的開頭，例如「第 2 星」
  star: string
  monsters: Choice<string>[]
  items: Choice<string>[]
}

// 解放這顆星的任務：標題、擊殺目標、繳交道具
function LiberationFields({ rowName, star, monsters, items }: LiberationFieldsProps) {
  return (
    <div style={{ marginTop: 8, marginLeft: 24 }}>
      <Form.Item
        name={[rowName, "liberation", "title"]}
        rules={[requiredText(`${star}任務標題`)]}
        style={{ marginBottom: 8 }}
      >
        <Input aria-label={`${star}任務標題`} placeholder="解放任務標題" />
      </Form.Item>
      <TargetList
        name={[rowName, "liberation", "kills"]}
        label={`${star}擊殺目標`}
        blank={{ count: 1, minimumMonsterLevel: null }}
      >
        {(target, number) => (
          <>
            <TargetChoice
              name={[target, "monsterId"]}
              label={`${star}擊殺怪物 ${number}`}
              message="請選擇怪物"
              options={monsters}
            />
            <TargetNumber
              name={[target, "count"]}
              label={`${star}擊殺數量 ${number}`}
              placeholder="數量"
            />
            <TargetNumber
              name={[target, "minimumMonsterLevel"]}
              label={`${star}最低怪物等級 ${number}`}
              placeholder="最低怪物等級"
              optional
            />
          </>
        )}
      </TargetList>
      <TargetList
        name={[rowName, "liberation", "deliver"]}
        label={`${star}繳交道具`}
        blank={{ quantity: 1 }}
      >
        {(target, number) => (
          <>
            <TargetChoice
              name={[target, "itemId"]}
              label={`${star}繳交道具 ${number}`}
              message="請選擇道具"
              options={items}
            />
            <TargetNumber
              name={[target, "quantity"]}
              label={`${star}繳交數量 ${number}`}
              placeholder="數量"
            />
          </>
        )}
      </TargetList>
    </div>
  )
}

function TargetList({
  name,
  label,
  blank,
  children,
}: {
  name: (string | number)[]
  label: string
  blank: object
  children: (target: number, number: number) => ReactNode
}) {
  return (
    <Form.List name={name}>
      {(rows, { add, remove }) => (
        <div style={{ marginBottom: 8 }}>
          {rows.map((row, index) => (
            <Space key={row.key} align="start" style={{ display: "flex", marginBottom: 8 }}>
              {children(row.name, index + 1)}
              <Button
                aria-label={`刪除${label} ${index + 1}`}
                icon={<DeleteOutlined />}
                onClick={() => remove(row.name)}
              />
            </Space>
          ))}
          <Button size="small" onClick={() => add(blank)}>
            新增{label}
          </Button>
        </div>
      )}
    </Form.List>
  )
}

function TargetChoice({
  name,
  label,
  message,
  options,
}: {
  name: (string | number)[]
  label: string
  message: string
  options: Choice<string>[]
}) {
  return (
    <Form.Item name={name} style={{ marginBottom: 0 }} rules={[{ required: true, message }]}>
      <Select
        aria-label={label}
        showSearch
        filterOption={filterChoice}
        options={options}
        style={{ width: 240 }}
      />
    </Form.Item>
  )
}

function TargetNumber({
  name,
  label,
  placeholder,
  optional = false,
}: {
  name: (string | number)[]
  label: string
  placeholder: string
  optional?: boolean
}) {
  return (
    <Form.Item
      name={name}
      style={{ marginBottom: 0 }}
      rules={optional ? [] : [requiredNumber(label)]}
    >
      <InputNumber
        aria-label={label}
        precision={0}
        min={1}
        placeholder={placeholder}
        style={{ width: 130 }}
      />
    </Form.Item>
  )
}
