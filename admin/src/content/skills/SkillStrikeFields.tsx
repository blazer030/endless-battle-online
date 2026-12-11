import { DeleteOutlined } from "@ant-design/icons"
import { Button, Col, Form, InputNumber, Row, Select } from "antd"
import { requiredNumber } from "../shared/rules"
import { skillBasisLabels } from "./skillLabels"
import { blankStrikeRow, type SkillFormValues } from "./skillFormValues"
import {
  isStatSource,
  strikeDamageTypes,
  strikeJudgedSides,
  strikeSources,
  type StrikeDamageType,
  type StrikeJudgedSide,
  type StrikeSource,
} from "./SkillVo"

const sourceChoices = strikeSources.map((value: StrikeSource) => ({
  value,
  label: skillBasisLabels[value],
}))

const damageTypeLabels: Record<StrikeDamageType, string> = {
  Physical: "物理",
  Magic: "魔法",
  True: "真實",
}

const damageTypeChoices = strikeDamageTypes.map((value) => ({
  value,
  label: damageTypeLabels[value],
}))

const judgedSideChoices = strikeJudgedSides.map((value: StrikeJudgedSide) => ({
  value,
  label: damageTypeLabels[value],
}))

const maximumStrikePercent = 10000

// 倍率大於 0、不超過 10000（與載入時相同）；空白交給必填的規則
const strikePercentRange = {
  validator: async (_rule: unknown, value: number | null | undefined) => {
    if (value === null || value === undefined) {
      return
    }
    if (value <= 0) {
      throw new Error("倍率必須大於 0")
    }
    if (value > maximumStrikePercent) {
      throw new Error(`倍率不能超過 ${maximumStrikePercent}`)
    }
  },
}

// 攻擊技能每一級的出手清單：照順序打，可以新增、移除；沒有任何一筆就是沒有出手
export function StrikeFields({ levelIndex }: { levelIndex: number }) {
  const form = Form.useFormInstance<SkillFormValues>()
  const role = Form.useWatch("role", form)
  if (role !== "Attack") {
    return null
  }
  return (
    <section aria-label="出手">
      <Form.List name={["levels", levelIndex, "strikes"]}>
        {(rows, { add, remove }) => (
          <Form.Item label="出手">
            {rows.map((row, index) => (
              <StrikeEntryFields
                key={row.key}
                levelIndex={levelIndex}
                rowName={row.name}
                index={index}
                onRemove={() => remove(row.name)}
              />
            ))}
            <Button onClick={() => add({ ...blankStrikeRow })}>新增出手</Button>
          </Form.Item>
        )}
      </Form.List>
    </section>
  )
}

type EntryProps = { levelIndex: number; rowName: number; index: number; onRemove: () => void }

// 出手清單的一筆；來源是能力時要選判定面
function StrikeEntryFields({ levelIndex, rowName, index, onRemove }: EntryProps) {
  const form = Form.useFormInstance<SkillFormValues>()
  const source = Form.useWatch(["levels", levelIndex, "strikes", rowName, "source"], form) as
    StrikeSource | undefined
  const label = `出手 ${index + 1}`
  return (
    <div role="group" aria-label={label}>
      <Row gutter={16} align="bottom">
        <Col span={5}>
          <Form.Item label="來源" name={[rowName, "source"]}>
            <Select aria-label="來源" options={sourceChoices} />
          </Form.Item>
        </Col>
        <Col span={4}>
          <Form.Item
            label="倍率"
            name={[rowName, "percent"]}
            rules={[requiredNumber("倍率"), strikePercentRange]}
          >
            <InputNumber aria-label="倍率" addonAfter="%" style={{ width: "100%" }} />
          </Form.Item>
        </Col>
        <Col span={3}>
          <Form.Item label="下數" name={[rowName, "hits"]} rules={[requiredNumber("下數")]}>
            <InputNumber
              aria-label="下數"
              min={1}
              max={20}
              precision={0}
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>
        <Col span={4}>
          <Form.Item label="傷害類型" name={[rowName, "damageType"]}>
            <Select aria-label="傷害類型" options={damageTypeChoices} />
          </Form.Item>
        </Col>
        {source !== undefined && isStatSource(source) ? (
          <Col span={4}>
            <Form.Item label="判定" name={[rowName, "judgedAs"]}>
              <Select aria-label="判定" options={judgedSideChoices} />
            </Form.Item>
          </Col>
        ) : null}
        <Col flex="none">
          <Form.Item>
            <Button aria-label={`移除${label}`} icon={<DeleteOutlined />} onClick={onRemove} />
          </Form.Item>
        </Col>
      </Row>
    </div>
  )
}
