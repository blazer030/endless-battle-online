import { DeleteOutlined } from "@ant-design/icons"
import { Button, Col, Form, Input, InputNumber, Row, Select, Space, Typography } from "antd"
import { useEffect } from "react"
import type { Rule } from "antd/es/form"
import type { NamePath } from "antd/es/form/interface"
import { skillRepository } from "../skills/skillRepository"
import { filterChoice, namedChoices } from "../shared/choices"
import { ContentFormModal, type ContentEditorState } from "../shared/ContentFormModal"
import { NumberField } from "../shared/fields"
import { useContentList } from "../shared/repository"
import { oneDecimalPlace, requiredNumber, requiredText } from "../shared/rules"
import { StatRangeGrid } from "../shared/StatFields"
import {
  contentStatChoices,
  contentStats,
  type ContentStatKey,
  type ContentStatValue,
} from "../shared/stats"
import {
  jobBonusKinds,
  jobBonusTargets,
  minimumBonusPercent,
  onlyKindOfBonusTarget,
  type JobBonusKind,
  type JobBonusTarget,
} from "./jobBonuses"
import { jobRepository } from "./jobRepository"
import {
  combatWeightRows,
  isAllowedWeight,
  maximumCombatWeight,
  maximumCriticalDamage,
  minimumCriticalDamage,
  newJobCombatWeights,
  newJobCriticalDamage,
  type CombatWeightKey,
  type JobCombatWeightsVo,
  type JobCriticalDamageVo,
} from "./jobCombatWeights"
import { JobVo, type JobDamageVo, type NormalAttack } from "./JobVo"

type JobFormValues = {
  id: string
  name: string
  tier: number
  // 空字串代表「無」
  parentJobId: string
  proficiencyLevelCosts: number[]
  proficiencyRequirements: { jobId: string; level: number }[]
  // 照等級由小到大，一級可以有多列
  proficiencyLevelBonuses: {
    level: number
    target: JobBonusTarget
    kind: JobBonusKind
    value: number
  }[]
  // 空字串代表「無」
  masterySkillId: string
  statRequirements: { stat: ContentStatValue; minimum: number }[]
  growth: { stat: ContentStatKey; minimum: number; maximum: number }[]
  mainStat: ContentStatValue
  healthGrowth: { minimum: number; maximum: number }
  manaGrowth: { minimum: number; maximum: number }
  startingHealthPoints: number | null
  startingManaPoints: number | null
  damage: JobDamageVo
  combatWeights: JobCombatWeightsVo
  criticalDamage: JobCriticalDamageVo
  bonuses: { target: JobBonusTarget; kind: JobBonusKind; value: number }[]
}

const blankJobValues: JobFormValues = {
  id: "",
  name: "",
  tier: 1,
  parentJobId: "",
  proficiencyLevelCosts: [4000, 6000, 9000, 13000, 18000],
  proficiencyRequirements: [],
  proficiencyLevelBonuses: Array.from({ length: 5 }, (_, index) => ({
    level: index + 1,
    target: "Strength" as const,
    kind: "Flat" as const,
    value: 0,
  })),
  masterySkillId: "",
  statRequirements: [],
  growth: contentStats.map(({ key }) => ({ stat: key, minimum: 0, maximum: 0 })),
  mainStat: "Strength",
  healthGrowth: { minimum: 0, maximum: 0 },
  manaGrowth: { minimum: 0, maximum: 0 },
  startingHealthPoints: null,
  startingManaPoints: null,
  damage: {
    physicalWeights: { strength: 0, intelligence: 0, agility: 0, spirit: 0 },
    magicWeights: { strength: 0, intelligence: 0, agility: 0, spirit: 0 },
    stability: 70,
    normalAttack: "Physical",
  },
  combatWeights: newJobCombatWeights,
  criticalDamage: newJobCriticalDamage,
  bonuses: [],
}

const jobToValues = (job: JobVo): JobFormValues => ({
  id: job.id,
  name: job.name,
  tier: job.tier,
  parentJobId: job.parentJobId ?? "",
  proficiencyLevelCosts: [...job.proficiencyLevelCosts],
  proficiencyRequirements: job.proficiencyRequirements.map((requirement) => ({ ...requirement })),
  proficiencyLevelBonuses: job.proficiencyLevelBonuses.map((bonus) => ({ ...bonus })),
  masterySkillId: job.masterySkillId ?? "",
  statRequirements: job.statRequirements.map((requirement) => ({ ...requirement })),
  growth: job.growth.map((row) => ({ ...row })),
  mainStat: job.mainStat,
  healthGrowth: { ...job.healthGrowth },
  manaGrowth: { ...job.manaGrowth },
  startingHealthPoints: job.startingHealthPoints,
  startingManaPoints: job.startingManaPoints,
  damage: {
    ...job.damage,
    physicalWeights: { ...job.damage.physicalWeights },
    magicWeights: { ...job.damage.magicWeights },
  },
  combatWeights: job.combatWeights,
  criticalDamage: job.criticalDamage,
  bonuses: job.bonuses.map((bonus) => ({ ...bonus })),
})

// 起始 HP／SP 只有初階職業有，高階職業一律存 null
const jobFromValues = (values: JobFormValues): JobVo => {
  const firstTier = values.tier === 1
  return JobVo.create({
    ...values,
    id: values.id.trim(),
    parentJobId: values.parentJobId === "" ? null : values.parentJobId,
    masterySkillId: values.masterySkillId === "" ? null : values.masterySkillId,
    startingHealthPoints: firstTier ? values.startingHealthPoints : null,
    startingManaPoints: firstTier ? values.startingManaPoints : null,
  })
}

const levelCostLabels = ["Lv 1", "Lv 2", "Lv 3", "Lv 4", "Lv 5"] as const
const levelChoices = levelCostLabels.map((label, index) => ({ value: index + 1, label }))

// 升到 Lv 1～5 各要的熟練度點數（不是累計值）
function LevelCostInputs() {
  return (
    <section aria-label="熟練度門檻">
      <Form.Item label="熟練度門檻（升到該級要的點數）">
        <Row gutter={[12, 8]}>
          {levelCostLabels.map((label, index) => (
            <Col key={label} flex="1">
              <Typography.Text
                type="secondary"
                style={{ display: "block", fontSize: 12, marginBottom: 2 }}
              >
                {label}
              </Typography.Text>
              <Form.Item
                name={["proficiencyLevelCosts", index]}
                noStyle
                rules={[requiredNumber(label)]}
              >
                <InputNumber aria-label={label} min={1} precision={0} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          ))}
        </Row>
      </Form.Item>
    </section>
  )
}

// 每列一個職業與需要的熟練度等級；職業不能是自己
function ProficiencyRequirementList({ choices }: { choices: ReturnType<typeof namedChoices> }) {
  return (
    <Form.List name="proficiencyRequirements">
      {(rows, { add, remove }) => (
        <Form.Item label="轉職條件">
          {rows.map((row, index) => (
            <Space key={row.key} align="start" style={{ display: "flex", marginBottom: 8 }}>
              <Form.Item
                name={[row.name, "jobId"]}
                noStyle
                rules={[{ required: true, message: "請選擇職業" }]}
              >
                <Select
                  aria-label={`條件職業 ${index + 1}`}
                  showSearch
                  filterOption={filterChoice}
                  options={choices}
                  style={{ width: 160 }}
                />
              </Form.Item>
              <Form.Item name={[row.name, "level"]} noStyle>
                <Select
                  aria-label={`條件等級 ${index + 1}`}
                  options={levelChoices}
                  style={{ width: 90 }}
                />
              </Form.Item>
              <Button
                aria-label={`刪除轉職條件 ${index + 1}`}
                icon={<DeleteOutlined />}
                onClick={() => remove(row.name)}
              />
            </Space>
          ))}
          <Button onClick={() => add({ level: 3 })}>新增轉職條件</Button>
        </Form.Item>
      )}
    </Form.List>
  )
}

function StatRequirementList() {
  return (
    <Form.List name="statRequirements">
      {(rows, { add, remove }) => (
        <Form.Item label="能力需求">
          {rows.map((row, index) => (
            <Space key={row.key} align="start" style={{ display: "flex", marginBottom: 8 }}>
              <Form.Item
                name={[row.name, "stat"]}
                noStyle
                rules={[{ required: true, message: "請選擇能力" }]}
              >
                <Select
                  aria-label={`能力 ${index + 1}`}
                  options={contentStatChoices}
                  style={{ width: 120 }}
                />
              </Form.Item>
              <Form.Item name={[row.name, "minimum"]} noStyle rules={[requiredNumber("能力需求")]}>
                <InputNumber
                  aria-label={`能力需求 ${index + 1}`}
                  precision={0}
                  min={0}
                  placeholder="最低"
                />
              </Form.Item>
              <Button
                aria-label={`刪除能力需求 ${index + 1}`}
                icon={<DeleteOutlined />}
                onClick={() => remove(row.name)}
              />
            </Space>
          ))}
          <Button onClick={() => add({ stat: "Strength" })}>新增能力需求</Button>
        </Form.Item>
      )}
    </Form.List>
  )
}

type BonusListName = "bonuses" | "proficiencyLevelBonuses"

// 補正方式：只接受一種方式的對象（暴擊傷害、持續傷害）選了就固定成那一種、不能改
function BonusKindSelect({
  name,
  list,
  index,
  label,
}: {
  name: NamePath
  list: BonusListName
  index: number
  label: string
}) {
  const form = Form.useFormInstance<JobFormValues>()
  const target: JobBonusTarget | undefined = Form.useWatch([list, index, "target"], form)
  const onlyKind = target === undefined ? undefined : onlyKindOfBonusTarget[target]
  useEffect(() => {
    if (onlyKind !== undefined && form.getFieldValue([list, index, "kind"]) !== onlyKind) {
      form.setFieldValue([list, index, "kind"], onlyKind)
    }
  }, [onlyKind, form, list, index])
  return (
    <Form.Item name={name} style={{ marginBottom: 0 }}>
      <Select
        aria-label={label}
        options={[...jobBonusKinds]}
        disabled={onlyKind !== undefined}
        style={{ width: 100 }}
      />
    </Form.Item>
  )
}

// 百分比最多一位小數、固定值是整數；不設 precision，多寫的位數要擋下而不是默默四捨五入
function BonusValueInput({
  name,
  list,
  index,
  label,
  rules = [],
}: {
  name: number
  list: BonusListName
  index: number
  label: string
  rules?: Rule[]
}) {
  return (
    <Form.Item
      name={[name, "value"]}
      style={{ marginBottom: 0 }}
      dependencies={[[list, name, "kind"]]}
      rules={[
        requiredNumber(label),
        ({ getFieldValue }) => {
          const kind: JobBonusKind = getFieldValue([list, name, "kind"])
          if (kind === "Percent") return oneDecimalPlace(label)
          return {
            validator: (_, value: number | null) =>
              typeof value !== "number" || Number.isInteger(value)
                ? Promise.resolve()
                : Promise.reject(new Error(`第 ${index + 1} 列的固定值必須是整數`)),
          }
        },
        ...rules,
      ]}
    >
      <InputNumber aria-label={`${label} ${index + 1}`} />
    </Form.Item>
  )
}

// 規則同後端 JobBonus.FindProblem：值不能是 0、百分比不低於 -100、同一個對象只能一列；錯誤寫出第幾列
function BonusList() {
  return (
    <Form.List name="bonuses">
      {(rows, { add, remove }) => (
        <Form.Item label="職業補正">
          {rows.map((row, index) => (
            <Space key={row.key} align="start" style={{ display: "flex", marginBottom: 8 }}>
              <Form.Item
                name={[row.name, "target"]}
                style={{ marginBottom: 0 }}
                rules={[
                  ({ getFieldValue }) => ({
                    validator: (_, target: JobBonusTarget) => {
                      const earlier: JobFormValues["bonuses"] = getFieldValue("bonuses") ?? []
                      return earlier.slice(0, index).some((bonus) => bonus?.target === target)
                        ? Promise.reject(new Error(`第 ${index + 1} 列的對象重複`))
                        : Promise.resolve()
                    },
                  }),
                ]}
              >
                <Select
                  aria-label={`補正對象 ${index + 1}`}
                  virtual={false}
                  options={[...jobBonusTargets]}
                  style={{ width: 140 }}
                />
              </Form.Item>
              <BonusKindSelect
                name={[row.name, "kind"]}
                list="bonuses"
                index={row.name}
                label={`補正方式 ${index + 1}`}
              />
              <BonusValueInput
                name={row.name}
                list="bonuses"
                index={index}
                label="補正值"
                rules={[
                  ({ getFieldValue }) => ({
                    validator: (_, value: number | null) => {
                      if (value === 0) {
                        return Promise.reject(new Error(`第 ${index + 1} 列的值不能是 0`))
                      }
                      const kind: JobBonusKind = getFieldValue(["bonuses", row.name, "kind"])
                      return kind === "Percent" && value !== null && value < minimumBonusPercent
                        ? Promise.reject(
                            new Error(`第 ${index + 1} 列的百分比不能低於 ${minimumBonusPercent}`),
                          )
                        : Promise.resolve()
                    },
                  }),
                ]}
              />
              <Button
                aria-label={`刪除補正 ${index + 1}`}
                icon={<DeleteOutlined />}
                onClick={() => remove(row.name)}
              />
            </Space>
          ))}
          <Button onClick={() => add({ target: "Strength", kind: "Percent", value: null })}>
            新增補正
          </Button>
        </Form.Item>
      )}
    </Form.List>
  )
}

// 熟練度獎勵：每列一個等級與獎勵，同一級可以有多列；改等級後照等級重排，列的順序就是存檔與 API 錯誤指的順序。
// 對象與方式的選項同職業補正
function LevelBonusList() {
  const form = Form.useFormInstance<JobFormValues>()
  const sortByLevel = () => {
    const rows: JobFormValues["proficiencyLevelBonuses"] =
      form.getFieldValue("proficiencyLevelBonuses")
    form.setFieldValue(
      "proficiencyLevelBonuses",
      rows.toSorted((left, right) => left.level - right.level),
    )
  }
  return (
    <Form.List name="proficiencyLevelBonuses">
      {(rows, { add, remove }, { errors }) => (
        <Form.Item label="熟練度獎勵">
          {rows.map((row, index) => (
            <Space key={row.key} align="start" style={{ display: "flex", marginBottom: 8 }}>
              <Form.Item name={[row.name, "level"]} style={{ marginBottom: 0 }}>
                <Select
                  aria-label={`等級獎勵等級 ${index + 1}`}
                  options={levelChoices}
                  onChange={sortByLevel}
                  style={{ width: 90 }}
                />
              </Form.Item>
              <Form.Item name={[row.name, "target"]} style={{ marginBottom: 0 }}>
                <Select
                  aria-label={`等級獎勵對象 ${index + 1}`}
                  virtual={false}
                  options={[...jobBonusTargets]}
                  style={{ width: 140 }}
                />
              </Form.Item>
              <BonusKindSelect
                name={[row.name, "kind"]}
                list="proficiencyLevelBonuses"
                index={row.name}
                label={`等級獎勵方式 ${index + 1}`}
              />
              <BonusValueInput
                name={row.name}
                list="proficiencyLevelBonuses"
                index={index}
                label="等級獎勵值"
              />
              <Button
                aria-label={`刪除等級獎勵 ${index + 1}`}
                icon={<DeleteOutlined />}
                onClick={() => remove(row.name)}
              />
            </Space>
          ))}
          <Button
            onClick={() =>
              add({ level: levelChoices.length, target: "Strength", kind: "Flat", value: null })
            }
          >
            新增熟練度獎勵
          </Button>
          <Form.ErrorList errors={errors} />
        </Form.Item>
      )}
    </Form.List>
  )
}

// 奧義：內容裡的技能，空選項代表沒有
function MasterySkillSelect() {
  const skills = useContentList(skillRepository).data ?? []
  return (
    <Form.Item name="masterySkillId" label="奧義">
      <Select
        showSearch
        filterOption={filterChoice}
        options={[{ value: "", label: "無", searchText: "無" }, ...namedChoices(skills)]}
      />
    </Form.Item>
  )
}

function GrowthTable() {
  return (
    <StatRangeGrid
      title="升級成長（最小～最大）"
      required
      rows={[
        ...contentStats.map(({ key, label }, index) => ({
          key,
          label,
          ariaLabel: label,
          minimumName: ["growth", index, "minimum"],
          maximumName: ["growth", index, "maximum"],
        })),
        {
          key: "maxHealthPoints",
          label: "HP",
          ariaLabel: "HP",
          minimumName: ["healthGrowth", "minimum"],
          maximumName: ["healthGrowth", "maximum"],
        },
        {
          key: "maxManaPoints",
          label: "SP",
          ariaLabel: "SP",
          minimumName: ["manaGrowth", "minimum"],
          maximumName: ["manaGrowth", "maximum"],
        },
      ]}
    />
  )
}

const damageRows = [
  { key: "physicalWeights", label: "物理傷害" },
  { key: "magicWeights", label: "魔法傷害" },
] as const

// 物理、魔法傷害各一列、四項能力各一欄（0 以上，可以有小數）；穩定度是傷害下限佔上限的百分比
function DamageSection() {
  return (
    <section aria-label="傷害">
      <Form.Item label="傷害">
        <WeightHeader />
        {damageRows.map((row) => (
          <Row key={row.key} gutter={[8, 4]} wrap={false} style={{ marginBottom: 4 }}>
            <Col flex="120px" style={{ lineHeight: "32px" }}>
              {row.label}
            </Col>
            {contentStats.map((stat) => {
              const label = `${row.label} ${stat.label}`
              return (
                <Col key={stat.key} flex="1">
                  <Form.Item
                    name={["damage", row.key, stat.key]}
                    noStyle
                    rules={[requiredNumber(label)]}
                  >
                    <InputNumber aria-label={label} min={0} step={0.1} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
              )
            })}
          </Row>
        ))}
        <Row gutter={12} style={{ marginTop: 8 }}>
          <Col span={6}>
            <Typography.Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 2 }}
            >
              穩定度
            </Typography.Text>
            <Form.Item name={["damage", "stability"]} noStyle rules={[requiredNumber("穩定度")]}>
              <InputNumber
                aria-label="穩定度"
                min={1}
                max={100}
                precision={0}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Typography.Text
              type="secondary"
              style={{ display: "block", fontSize: 12, marginBottom: 2 }}
            >
              普通攻擊
            </Typography.Text>
            <Form.Item
              name={["damage", "normalAttack"]}
              noStyle
              rules={[{ required: true, message: "請選擇普通攻擊" }]}
            >
              <Select aria-label="普通攻擊" options={normalAttackChoices} />
            </Form.Item>
          </Col>
        </Row>
      </Form.Item>
    </section>
  )
}

const normalAttackChoices: { value: NormalAttack; label: string }[] = [
  { value: "Physical", label: "物理" },
  { value: "Magic", label: "魔法" },
  { value: "Both", label: "兩面" },
]

// 權重表的欄名：四項能力
function WeightHeader() {
  return (
    <Row gutter={[8, 4]} wrap={false}>
      <Col flex="120px" />
      {contentStats.map(({ key, label }) => (
        <Col key={key} flex="1">
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {label}
          </Typography.Text>
        </Col>
      ))}
    </Row>
  )
}

// 十個戰鬥值與護甲各一列、四項能力各一欄（0～5，間隔 0.05）；護甲不能用的能力停用；兩個暴擊傷害（100～300%）
function CombatWeightsSection() {
  return (
    <section aria-label="戰鬥能力">
      <Form.Item label="戰鬥能力權重">
        <WeightHeader />
        {combatWeightRows.map((row) => (
          <Form.Item key={row.key} noStyle>
            <Row gutter={[8, 4]} wrap={false} style={{ marginBottom: 4 }}>
              <Col flex="120px" style={{ lineHeight: "32px" }}>
                {row.label}
              </Col>
              {contentStats.map((stat) => (
                <Col key={stat.key} flex="1">
                  <WeightInput
                    weightKey={row.key}
                    stat={stat.key}
                    label={`${row.label} ${stat.label}`}
                  />
                </Col>
              ))}
            </Row>
          </Form.Item>
        ))}
      </Form.Item>
      <Row gutter={12}>
        {(
          [
            ["physical", "物理暴擊傷害"],
            ["magic", "魔法暴擊傷害"],
          ] as const
        ).map(([key, label]) => (
          <Col key={key} span={8}>
            <Form.Item name={["criticalDamage", key]} label={label} rules={[requiredNumber(label)]}>
              <InputNumber
                aria-label={label}
                min={minimumCriticalDamage}
                max={maximumCriticalDamage}
                precision={0}
                suffix="%"
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
        ))}
      </Row>
    </section>
  )
}

function WeightInput({
  weightKey,
  stat,
  label,
}: {
  weightKey: CombatWeightKey
  stat: ContentStatKey
  label: string
}) {
  return (
    <Form.Item
      name={["combatWeights", weightKey, stat]}
      style={{ marginBottom: 0 }}
      rules={[requiredNumber(label)]}
    >
      <InputNumber
        aria-label={label}
        min={0}
        max={maximumCombatWeight}
        step={0.05}
        disabled={!isAllowedWeight(weightKey, stat)}
        style={{ width: "100%" }}
      />
    </Form.Item>
  )
}

function JobFields({ jobs, mode }: { jobs: readonly JobVo[]; mode: "edit" | "create" }) {
  const form = Form.useFormInstance<JobFormValues>()
  const id = Form.useWatch("id", form)
  const tier = Form.useWatch("tier", form)
  const otherJobs = namedChoices(jobs.filter((job) => job.id !== id))
  return (
    <>
      <Row gutter={16}>
        <Col span={8}>
          <Form.Item name="id" label="id" rules={[requiredText("id")]}>
            <Input disabled={mode === "edit"} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="name" label="名稱" rules={[requiredText("名稱")]}>
            <Input />
          </Form.Item>
        </Col>
        <Col span={8}>
          <NumberField name="tier" label="階級" min={1} />
        </Col>
        <Col span={8}>
          <Form.Item name="parentJobId" label="上級職業">
            <Select
              showSearch
              filterOption={filterChoice}
              options={[{ value: "", label: "無", searchText: "無" }, ...otherJobs]}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="mainStat" label="主能力">
            <Select options={contentStatChoices} />
          </Form.Item>
        </Col>
        {tier === 1 && (
          <>
            <Col span={8}>
              <NumberField name="startingHealthPoints" label="起始 HP" min={1} />
            </Col>
            <Col span={8}>
              <NumberField name="startingManaPoints" label="起始 SP" min={0} />
            </Col>
          </>
        )}
      </Row>
      <LevelCostInputs />
      <ProficiencyRequirementList choices={otherJobs} />
      <StatRequirementList />
      <GrowthTable />
      <DamageSection />
      <CombatWeightsSection />
      <BonusList />
      <LevelBonusList />
      <MasterySkillSelect />
    </>
  )
}

// 整個鍵的問題（例如護甲沒有權重）標在那一列第一個能用的能力上
const firstAllowedStat = (key: CombatWeightKey): ContentStatKey =>
  contentStats.find(({ key: stat }) => isAllowedWeight(key, stat))?.key ?? "strength"

const combatWeightFieldOf = (apiField: string): NamePath | null => {
  const match = /^combatWeights\.(\w+)(?:\.(\w+))?$/.exec(apiField)
  const row = combatWeightRows.find(({ key }) => key === match?.[1])
  if (match === null || row === undefined) return null
  const stat = contentStats.find(({ key }) => key === match[2])?.key ?? firstAllowedStat(row.key)
  return ["combatWeights", row.key, stat]
}

// API 的欄位路徑 → 表單欄位：等級獎勵的錯誤標在那一列的值上、缺等級標在整個清單，權重標在那一格
const jobFieldNameOf = (apiField: string): NamePath | null => {
  if (apiField === "masterySkillId") return ["masterySkillId"]
  if (apiField === "damage.normalAttack") return ["damage", "normalAttack"]
  if (apiField === "criticalDamage.physical" || apiField === "criticalDamage.magic") {
    return apiField.split(".")
  }
  if (apiField.startsWith("combatWeights.")) return combatWeightFieldOf(apiField)
  if (apiField === "proficiencyLevelBonuses") return ["proficiencyLevelBonuses"]
  const levelBonus = /^proficiencyLevelBonuses\[(\d+)\]$/.exec(apiField)
  return levelBonus === null ? null : ["proficiencyLevelBonuses", Number(levelBonus[1]), "value"]
}

// 技能清單讀不到時不能存檔，否則奧義選單少了依據
const useJobOptionError = () => useContentList(skillRepository).error

type Props = {
  state: ContentEditorState<JobVo>
  jobs: readonly JobVo[]
  onClose: () => void
}

export function JobFormModal({ state, jobs, onClose }: Props) {
  return (
    <ContentFormModal
      label="職業"
      state={state}
      onClose={onClose}
      repository={jobRepository}
      records={jobs}
      blankValues={blankJobValues}
      toValues={jobToValues}
      toVo={jobFromValues}
      fieldNameOf={jobFieldNameOf}
      useOptionError={useJobOptionError}
    >
      {(_form, mode) => <JobFields jobs={jobs} mode={mode} />}
    </ContentFormModal>
  )
}
