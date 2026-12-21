import { DeleteOutlined } from "@ant-design/icons"
import { Button, Checkbox, Col, Form, InputNumber, Row, Select } from "antd"
import { requiredNumber } from "../shared/rules"
import { OnHitEffectList } from "./SkillEffectFields"
import { skillBasisLabels } from "./skillLabels"
import {
  blankStrikeRow,
  hasChance,
  hasOpponentThreshold,
  modifierValueField,
  type ModifierRow,
  type SkillFormValues,
} from "./skillFormValues"
import {
  hasDamageType,
  isStatSource,
  judgedSideOf,
  strikeDamageTypes,
  strikeJudgedSides,
  strikeModifierKinds,
  strikeSources,
  type StrikeDamageType,
  type StrikeJudgedSide,
  type StrikeModifierKind,
  type StrikeSource,
} from "./SkillVo"

const sourceLabel = (source: StrikeSource) =>
  source === "NormalAttack"
    ? "普通攻擊"
    : source === "BothDamage"
      ? "物理與魔法傷害"
      : skillBasisLabels[source]

const sourceChoices = strikeSources.map((value) => ({ value, label: sourceLabel(value) }))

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

const modifierKindLabels: Record<StrikeModifierKind, string> = {
  DamageMultiplier: "傷害倍率",
  HitRate: "命中率",
  CriticalChance: "暴擊率",
  AlwaysHit: "必定命中",
  AlwaysCritical: "必定暴擊",
  IgnoreArmor: "無視護甲",
  DamagePerSkillPointSpent: "每消耗 1 SP 加傷害",
  TrueDamageShare: "一部分轉真實傷害",
}

// 這一筆能放的調整種類：照魔法判定的不給命中率與必定命中，真實傷害不給無視護甲與一部分轉真實傷害（與載入時相同）。
// 兩面與普通攻擊的一筆沒有傷害類型、也沒有固定的判定面，每一種都給；表單裡前一個來源留下的判定與類型不算數

const fittingModifierKinds = (
  source: StrikeSource,
  judgedAs: StrikeJudgedSide,
  damageType: StrikeDamageType,
) =>
  hasDamageType(source)
    ? strikeModifierKinds.filter(
        (kind) =>
          !(
            judgedSideOf(source, judgedAs) === "Magic" &&
            (kind === "HitRate" || kind === "AlwaysHit")
          ) && !(damageType === "True" && (kind === "IgnoreArmor" || kind === "TrueDamageShare")),
      )
    : strikeModifierKinds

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
  const timing = Form.useWatch("timing", form)
  const strikes = Form.useWatch(["levels", levelIndex, "strikes"], form) as unknown[] | undefined
  // 攻擊技能與普通攻擊命中後的技能才有出手
  if (role !== "Attack" && timing !== "AfterNormalAttackHit") {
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
      {/* 整份出手清單延後幾回合才落下；清空就是不延後 */}
      {(strikes?.length ?? 0) > 0 && (
        <Row gutter={16}>
          <Col span={5}>
            <Form.Item
              label="延後回合（可不填）"
              name={["levels", levelIndex, "strikeDelayRounds"]}
            >
              <InputNumber aria-label="延後回合" precision={0} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
        </Row>
      )}
    </section>
  )
}

// 照常出手時不寫 when；表單裡用這個值代表
const always = "Always"

const whenChoices = [
  { value: always, label: "照常出手" },
  { value: "AllPreviousStrikesHit", label: "前面全部命中才出手" },
  { value: "AllPreviousStrikesCritical", label: "前面全部暴擊才出手" },
]

type EntryProps = { levelIndex: number; rowName: number; index: number; onRemove: () => void }

// 出手清單的一筆；來源是能力時要選判定面
function StrikeEntryFields({ levelIndex, rowName, index, onRemove }: EntryProps) {
  const form = Form.useFormInstance<SkillFormValues>()
  const path = ["levels", levelIndex, "strikes", rowName]
  const source = Form.useWatch([...path, "source"], form) as StrikeSource | undefined
  const damageType = Form.useWatch([...path, "damageType"], form) as StrikeDamageType | undefined
  const judgedAs = Form.useWatch([...path, "judgedAs"], form) as StrikeJudgedSide | undefined
  const conditions = Form.useWatch(["levels", levelIndex, "conditions"], form) as
    unknown[] | undefined
  const fitting = fittingModifierKinds(
    source ?? "PhysicalDamage",
    judgedAs ?? "Physical",
    damageType ?? "Physical",
  )
  const label = `出手 ${index + 1}`
  return (
    <div role="group" aria-label={label}>
      <Row gutter={16} align="bottom">
        <Col span={5}>
          <Form.Item label="來源" name={[rowName, "source"]}>
            <Select aria-label="來源" options={sourceChoices} />
          </Form.Item>
        </Col>
        {/* 兩面各有一個倍率；換成其他來源時由 strikeFromRow 不送出。不用 preserve false：StrictMode 掛載兩次會清掉讀進來的值 */}
        {source === "BothDamage" ? (
          <>
            <Col span={4}>
              <Form.Item
                label="物理倍率"
                name={[rowName, "physicalPercent"]}
                rules={[requiredNumber("物理倍率"), strikePercentRange]}
              >
                <InputNumber aria-label="物理倍率" addonAfter="%" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item
                label="魔法倍率"
                name={[rowName, "magicPercent"]}
                rules={[requiredNumber("魔法倍率"), strikePercentRange]}
              >
                <InputNumber aria-label="魔法倍率" addonAfter="%" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </>
        ) : (
          <Col span={4}>
            <Form.Item
              label="倍率"
              name={[rowName, "percent"]}
              rules={[requiredNumber("倍率"), strikePercentRange]}
            >
              <InputNumber aria-label="倍率" addonAfter="%" style={{ width: "100%" }} />
            </Form.Item>
          </Col>
        )}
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
        {/* 普通攻擊照職業的普通攻擊算、兩面照各自那一面，沒有傷害類型與判定 */}
        {source !== undefined && !hasDamageType(source) ? null : (
          <Col span={4}>
            <Form.Item label="傷害類型" name={[rowName, "damageType"]}>
              <Select aria-label="傷害類型" options={damageTypeChoices} />
            </Form.Item>
          </Col>
        )}
        {/* 第一筆前面沒有出手，不能等 */}
        {index > 0 && (
          <Col span={5}>
            <Form.Item
              label="出手條件"
              name={[rowName, "when"]}
              getValueProps={(value: unknown) => ({ value: value ?? always })}
              normalize={(value: string) => (value === always ? undefined : value)}
            >
              <Select aria-label="出手條件" options={whenChoices} />
            </Form.Item>
          </Col>
        )}
        {source !== undefined && isStatSource(source) ? (
          <Col span={4}>
            <Form.Item label="判定" name={[rowName, "judgedAs"]}>
              <Select aria-label="判定" options={judgedSideChoices} />
            </Form.Item>
          </Col>
        ) : null}
        <Col flex="none">
          <Form.Item name={[rowName, "countsAsNormalAttack"]} valuePropName="checked" label=" ">
            <Checkbox aria-label="視為普通攻擊">視為普通攻擊</Checkbox>
          </Form.Item>
        </Col>
        <Col flex="none">
          <Form.Item>
            <Button aria-label={`移除${label}`} icon={<DeleteOutlined />} onClick={onRemove} />
          </Form.Item>
        </Col>
      </Row>
      <ModifierList path={path} rowName={rowName} fitting={fitting} />
      <OnHitEffectList
        strikePath={path}
        rowName={rowName}
        alwaysOn={(conditions?.length ?? 0) === 0}
      />
    </div>
  )
}

type ModifierListProps = {
  path: (string | number)[]
  rowName: number
  fitting: readonly StrikeModifierKind[]
}

// 這一筆的調整清單：同一種只能一列，已經用掉的與不適合這一筆的種類不給選
function ModifierList({ path, rowName, fitting }: ModifierListProps) {
  const form = Form.useFormInstance<SkillFormValues>()
  const rows = (Form.useWatch([...path, "modifiers"], form) as ModifierRow[] | undefined) ?? []
  const offered = (own?: StrikeModifierKind) =>
    fitting.filter((kind) => kind === own || !rows.some((row) => row?.kind === kind))
  return (
    <Form.List name={[rowName, "modifiers"]}>
      {(fields, { add, remove }) => (
        <Form.Item label="調整">
          {fields.map((field, index) => (
            <ModifierFields
              key={field.key}
              path={[...path, "modifiers", field.name]}
              rowName={field.name}
              label={`調整 ${index + 1}`}
              kinds={offered(rows[field.name]?.kind)}
              onRemove={() => remove(field.name)}
            />
          ))}
          {offered().length > 0 ? (
            <Button onClick={() => add({ kind: offered()[0] })}>新增調整</Button>
          ) : null}
        </Form.Item>
      )}
    </Form.List>
  )
}

type ModifierFieldsProps = {
  path: (string | number)[]
  rowName: number
  label: string
  kinds: readonly StrikeModifierKind[]
  onRemove: () => void
}

function ModifierFields({ path, rowName, label, kinds, onRemove }: ModifierFieldsProps) {
  // 路徑是動態組出來的，用不帶型別的表單（同 SkillEffectFields）
  const form = Form.useFormInstance()
  const kind = Form.useWatch([...path, "kind"], form) as StrikeModifierKind | undefined
  const valueField = kind === undefined ? null : modifierValueField(kind)
  return (
    <div role="group" aria-label={label}>
      <Row gutter={12} align="bottom">
        <Col span={6}>
          <Form.Item label="種類" name={[rowName, "kind"]}>
            <Select
              aria-label="種類"
              options={kinds.map((value) => ({ value, label: modifierKindLabels[value] }))}
              onChange={(next: StrikeModifierKind) =>
                form.setFieldValue(path, {
                  kind: next,
                  chance: hasChance(next)
                    ? (form.getFieldValue([...path, "chance"]) as number | null | undefined)
                    : undefined,
                })
              }
            />
          </Form.Item>
        </Col>
        {valueField === null ? null : (
          <Col span={5}>
            <Form.Item
              label={valueField === "percent" ? "百分比" : "百分點"}
              name={[rowName, valueField]}
              rules={[requiredNumber(valueField === "percent" ? "百分比" : "百分點")]}
            >
              <InputNumber
                aria-label={valueField === "percent" ? "百分比" : "百分點"}
                addonAfter="%"
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
        )}
        {kind !== undefined && hasOpponentThreshold(kind) && (
          <Col span={5}>
            <Form.Item label="對手 HP 低於（可不填）" name={[rowName, "opponentHitPointsBelow"]}>
              <InputNumber
                aria-label="對手 HP 低於"
                min={1}
                max={99}
                addonAfter="%"
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
        )}
        {kind !== undefined && hasOpponentThreshold(kind) && (
          <Col flex="none">
            <Form.Item
              name={[rowName, "opponentHitPointsShareAboveOwn"]}
              valuePropName="checked"
              label=" "
            >
              <Checkbox aria-label="對手 HP 比例高於自己">對手 HP 比例高於自己</Checkbox>
            </Form.Item>
          </Col>
        )}
        {kind !== undefined && !hasChance(kind) ? null : (
          <Col span={5}>
            <Form.Item label="機率（可不填）" name={[rowName, "chance"]}>
              <InputNumber
                aria-label="機率"
                min={1}
                max={100}
                precision={0}
                addonAfter="%"
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
        )}
        <Col flex="none">
          <Form.Item>
            <Button aria-label={`移除${label}`} icon={<DeleteOutlined />} onClick={onRemove} />
          </Form.Item>
        </Col>
      </Row>
    </div>
  )
}
