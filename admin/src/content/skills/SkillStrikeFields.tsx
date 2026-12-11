import { Col, Form, InputNumber, Row, Select, Switch } from "antd"
import { requiredNumber } from "../shared/rules"
import { skillBasisLabels } from "./skillLabels"
import type { SkillFormValues } from "./skillFormValues"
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

// 攻擊技能每一級的出手設定：打開才存；來源是能力時要選判定面
export function StrikeFields({ levelIndex }: { levelIndex: number }) {
  const form = Form.useFormInstance<SkillFormValues>()
  const strikeName = ["levels", levelIndex, "strike"]
  const role = Form.useWatch("role", form)
  const enabled = Form.useWatch([...strikeName, "enabled"], form) as boolean | undefined
  const source = Form.useWatch([...strikeName, "source"], form) as StrikeSource | undefined
  if (role !== "Attack") {
    return null
  }
  return (
    <section aria-label="出手">
      <Form.Item label="出手" name={[...strikeName, "enabled"]} valuePropName="checked">
        <Switch aria-label="出手" size="small" />
      </Form.Item>
      {enabled === true ? (
        <Row gutter={16}>
          <Col span={5}>
            <Form.Item label="來源" name={[...strikeName, "source"]}>
              <Select aria-label="來源" options={sourceChoices} />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item
              label="倍率"
              name={[...strikeName, "percent"]}
              rules={[requiredNumber("倍率"), strikePercentRange]}
            >
              <InputNumber aria-label="倍率" min={0} addonAfter="%" style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item label="下數" name={[...strikeName, "hits"]} rules={[requiredNumber("下數")]}>
              <InputNumber
                aria-label="下數"
                min={1}
                max={20}
                precision={0}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
          <Col span={5}>
            <Form.Item label="傷害類型" name={[...strikeName, "damageType"]}>
              <Select aria-label="傷害類型" options={damageTypeChoices} />
            </Form.Item>
          </Col>
          {source !== undefined && isStatSource(source) ? (
            <Col span={4}>
              <Form.Item label="判定" name={[...strikeName, "judgedAs"]}>
                <Select aria-label="判定" options={judgedSideChoices} />
              </Form.Item>
            </Col>
          ) : null}
        </Row>
      ) : null}
    </section>
  )
}
