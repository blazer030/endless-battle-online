import { DeleteOutlined } from "@ant-design/icons"
import { Button, Checkbox, Col, Form, InputNumber, Row, Select } from "antd"
import type { ReactNode } from "react"
import { elementLabels, skillEffectElements, type SkillEffectElement } from "../shared/elements"
import { requiredNumber } from "../shared/rules"
import {
  defaultEffectRow,
  extendable as extendableKind,
  openable,
  stackable,
  withoutRounds,
  type EffectKind,
  type EffectMode,
  type Recipient,
} from "./skillEffectRows"
import { skillArmorLabels, skillBasisChoices } from "./skillLabels"
import {
  skillArmors,
  skillAttackKinds,
  skillResources,
  skillRoles,
  skillStatChoices,
  skillTargets,
  type SkillAttackKind,
  type SkillResource,
  type SkillRole,
  type SkillStat,
  type SkillTarget,
} from "./SkillVo"

const effectKindChoices: { value: EffectKind; label: string }[] = [
  { value: "StatChange", label: "能力增減" },
  { value: "BonusDamage", label: "追加傷害" },
  { value: "MultiHit", label: "連擊" },
  { value: "DamageReduction", label: "減傷" },
  { value: "Restore", label: "回復" },
  { value: "Stun", label: "暈眩" },
  { value: "Silence", label: "封鎖" },
  { value: "PercentDamage", label: "百分比傷害" },
  { value: "ElementAdvantage", label: "屬性剋制" },
  { value: "DamageOverTime", label: "持續傷害" },
  { value: "DamageOverTimeBoost", label: "強化持續傷害" },
  { value: "ReduceSkillPoints", label: "減少 SP" },
  { value: "AttackElement", label: "攻擊屬性" },
  { value: "DefenseElement", label: "防禦屬性" },
  { value: "RestoreOverTime", label: "每回合回復" },
  { value: "Endure", label: "撐住" },
  { value: "FreeSkillPoints", label: "不耗 SP" },
  { value: "ActsFirst", label: "必定先手" },
  { value: "BuffAmplify", label: "增益放大" },
  { value: "ResetCooldown", label: "重置冷卻" },
  { value: "ArmorIgnore", label: "無視護甲" },
  { value: "ReduceCooldown", label: "減少冷卻" },
  { value: "Reflect", label: "反射" },
  { value: "DamageCap", label: "傷害上限" },
  { value: "GuaranteedStrike", label: "必定命中暴擊" },
  { value: "Execute", label: "斬殺" },
  { value: "Cleanse", label: "解除減益" },
  { value: "Rescue", label: "低血回復" },
  { value: "CastAmplify", label: "施放時放大" },
  { value: "ArmorSubstitution", label: "改用另一種護甲" },
  { value: "DamageToSkillPoints", label: "傷害改扣 SP" },
  { value: "ShortenCooldown", label: "縮短冷卻" },
  { value: "NextHit", label: "下一擊" },
  { value: "PetAssist", label: "寵物補一下" },
  { value: "PetEntry", label: "寵物登場" },
  { value: "PetRestore", label: "替寵物回血" },
  { value: "PetAlwaysActs", label: "寵物必定行動" },
  { value: "PetRevive", label: "寵物回場" },
]

// 改用另一種護甲只用在物理與魔法傷害（真實傷害不看護甲）
const substitutedDamageChoices = [
  { value: "Physical", label: "物理" },
  { value: "Magic", label: "魔法" },
]

const armorChoices = skillArmors.map((value) => ({ value, label: skillArmorLabels[value] }))

// 回復與淨化給誰：我方是 HP 比例較低的一個（解除減益是有減益的一個）
const recipientChoices: { value: Recipient; label: string }[] = [
  { value: "Caster", label: "施放者" },
  { value: "Ally", label: "我方" },
]

const roleLabels: Record<SkillRole, string> = { Attack: "攻擊", Support: "輔助" }

const statLabels: Record<SkillStat, string> = {
  PhysicalDamage: "物理傷害",
  MagicDamage: "魔法傷害",
  PhysicalArmor: "物理護甲",
  MagicArmor: "魔法護甲",
  HitRate: "命中率",
  Evasion: "迴避率",
  PhysicalCriticalChance: "物理暴擊率",
  MagicCriticalChance: "魔法暴擊率",
  PhysicalCriticalDamage: "物理暴擊傷害",
  MagicCriticalDamage: "魔法暴擊傷害",
  EscapeRate: "逃跑率",
  SkillActivationChance: "技能發動機率",
  EntryRate: "寵物登場率",
  HitRating: "命中",
  EvasionRating: "迴避",
  PhysicalCriticalRating: "物理暴擊",
  MagicCriticalRating: "魔法暴擊",
  PhysicalCriticalResistanceRating: "物理暴擊抵抗",
  MagicCriticalResistanceRating: "魔法暴擊抵抗",
  MagicResistanceRating: "魔法抵抗",
  StatusResistanceRating: "異常狀態抵抗",
}

const targetLabels: Record<SkillTarget, string> = {
  Caster: "自己",
  Opponent: "對手",
  OwnSide: "自己與寵物",
  Pet: "寵物",
}

const attackKindLabels: Record<SkillAttackKind, string> = {
  Physical: "物理",
  Magic: "魔法",
  Any: "全部",
}

const resourceLabels: Record<SkillResource, string> = { HitPoints: "HP", SkillPoints: "SP" }

const modeLabels: Record<EffectMode, string> = {
  percent: "百分比",
  amount: "固定值",
  scaling: "依能力",
  percentOfDamage: "傷害的百分比",
  percentOfMaximum: "最大值的百分比",
}

const modeChoices = (modes: EffectMode[]) =>
  modes.map((value) => ({ value, label: modeLabels[value] }))

const statChoices = skillStatChoices.map((value) => ({ value, label: statLabels[value] }))

// 對象是寵物時能改的能力（與載入時相同）
const petStats: SkillStat[] = [
  "PhysicalDamage",
  "MagicDamage",
  "PhysicalArmor",
  "MagicArmor",
  "HitRating",
  "EvasionRating",
  "PhysicalCriticalRating",
  "MagicCriticalRating",
  "PhysicalCriticalResistanceRating",
  "MagicCriticalResistanceRating",
  "MagicResistanceRating",
  "StatusResistanceRating",
  "EntryRate",
]

const elementChoices = (random: boolean) =>
  skillEffectElements
    .filter((element) => random || element !== "Random")
    .map((value) => ({ value, label: value === "Random" ? "隨機" : elementLabels[value] }))

function Field({ span = 6, children }: { span?: number; children: ReactNode }) {
  return <Col span={span}>{children}</Col>
}

function RequiredNumber({
  name,
  label,
  aria,
  integer,
}: {
  name: (string | number)[]
  label: string
  aria: string
  integer?: boolean
}) {
  return (
    <Form.Item name={name} label={label} rules={[requiredNumber(label)]}>
      <InputNumber
        aria-label={aria}
        precision={integer ? 0 : undefined}
        style={{ width: "100%" }}
      />
    </Form.Item>
  )
}

function ScalingList({ rowName, label }: { rowName: number; label: string }) {
  return (
    <Col span={24}>
      <Form.List name={[rowName, "scaling"]}>
        {(rows, { add, remove }) => (
          <Form.Item label="依能力計算（基準 × 倍率）">
            {rows.map((row, index) => (
              <Row key={row.key} gutter={12} style={{ marginBottom: 8 }}>
                <Col span={8}>
                  <Form.Item name={[row.name, "basis"]} noStyle>
                    <Select
                      aria-label={`${label} 基準 ${index + 1}`}
                      options={skillBasisChoices}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name={[row.name, "ratio"]} noStyle rules={[requiredNumber("倍率")]}>
                    <InputNumber
                      aria-label={`${label} 倍率 ${index + 1}`}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </Col>
                <Col flex="none">
                  <Button
                    aria-label={`刪除${label} 基準 ${index + 1}`}
                    icon={<DeleteOutlined />}
                    onClick={() => remove(row.name)}
                  />
                </Col>
              </Row>
            ))}
            <Button
              aria-label={`新增${label} 基準`}
              onClick={() => add({ basis: "Strength", ratio: 1 })}
            >
              新增基準
            </Button>
          </Form.Item>
        )}
      </Form.List>
    </Col>
  )
}

// 發動時不寫 when；表單裡用這個值代表
const activation = "Activation"

const strikeTimingChoices = [
  { value: "AnyStrikeHit", label: "任一下命中" },
  { value: "AllStrikesHit", label: "全部命中" },
  { value: "AnyStrikeCritical", label: "任一下暴擊" },
]

const timingChoices = [{ value: activation, label: "發動時" }, ...strikeTimingChoices]

// 不需要觸發時不寫 trigger；表單裡用這個值代表
const untriggered = "None"

const evadedTriggerChoices = [
  { value: untriggered, label: "不需要" },
  { value: "Evaded", label: "迴避後" },
]

const normalAttackTriggerChoices = [
  { value: untriggered, label: "不需要" },
  { value: "NormalAttackHit", label: "普通攻擊命中後" },
]

const criticalHitTriggerChoices = [
  { value: untriggered, label: "不需要" },
  { value: "CriticalHit", label: "暴擊後" },
]

const triggerChoicesOf = (kind: EffectKind | undefined) =>
  kind === "ReduceCooldown"
    ? normalAttackTriggerChoices
    : kind === "Execute"
      ? criticalHitTriggerChoices
      : evadedTriggerChoices

// 不累加、不延長時不寫 stacking、extension；表單裡用這個值代表
const none = "None"

const stackingChoices = [
  { value: none, label: "不累加" },
  { value: "AttackHit", label: "每次攻擊命中" },
]

const extensionChoices = [
  { value: none, label: "不延長" },
  { value: "AttackSkillHit", label: "攻擊技能命中時" },
]

const noneAsEmpty = {
  getValueProps: (value: unknown) => ({ value: value ?? none }),
  normalize: (value: string) => (value === none ? undefined : value),
}

// 只能放在一級效果清單的種類，命中後的效果不給選
const levelOnlyKinds: EffectKind[] = [
  "MultiHit",
  "RestoreOverTime",
  "Endure",
  "FreeSkillPoints",
  "ActsFirst",
  "BuffAmplify",
  "ResetCooldown",
  "ArmorIgnore",
  "ReduceCooldown",
  "Reflect",
  "DamageCap",
  "GuaranteedStrike",
  "Execute",
  "Cleanse",
  "Rescue",
  "CastAmplify",
  "ArmorSubstitution",
  "DamageToSkillPoints",
  "ShortenCooldown",
  "NextHit",
  "DamageOverTimeBoost",
  "PetAssist",
  "PetEntry",
  "PetRestore",
  "PetAlwaysActs",
  "PetRevive",
]

const onHitKindChoices = effectKindChoices.filter(
  (choice) => !levelOnlyKinds.includes(choice.value),
)

// listPath 是這份效果清單在表單裡的完整路徑；label 是這一列的名稱（欄位的無障礙名稱都以它開頭）
type RowProps = {
  listPath: (string | number)[]
  rowName: number
  label: string
  onRemove: () => void
  onHit?: boolean
  // 這一級有出手時才選生效時機
  timing?: boolean
  // 這一級沒有發動條件（常駐）時才給能力增減累加
  alwaysOn?: boolean
  // 下一擊只給輔助技能有發動條件的一級；隨機屬性只給時機攻擊前的常駐一級（與載入時相同）
  nextHit?: boolean
  randomElement?: boolean
}

export function EffectRowFields({
  listPath,
  rowName,
  label,
  onRemove,
  onHit = false,
  timing = false,
  alwaysOn = false,
  nextHit = false,
  randomElement = false,
}: RowProps) {
  const form = Form.useFormInstance()
  const path = [...listPath, rowName]
  const kind = Form.useWatch([...path, "kind"], form) as EffectKind | undefined
  const mode = Form.useWatch([...path, "mode"], form) as EffectMode | undefined
  const target = Form.useWatch([...path, "target"], form) as SkillTarget | undefined
  const stacking = Form.useWatch([...path, "stacking", "trigger"], form) as string | undefined
  const extension = Form.useWatch([...path, "extension", "trigger"], form) as string | undefined
  const element = Form.useWatch([...path, "element"], form) as SkillEffectElement | undefined
  const stat = Form.useWatch([...path, "stat"], form) as SkillStat | undefined
  // 技能發動機率只能用百分比；作用在對手的只放在有發動條件的一級（與載入時相同）
  const skillChance = kind === "StatChange" && stat === "SkillActivationChance"
  // 寵物登場率只給對象是寵物的；對象是寵物時只列寵物能改的能力
  const onPet = kind === "StatChange" && target === "Pet"
  const offeredStats = statChoices.filter(
    (choice) =>
      (choice.value !== "SkillActivationChance" || !alwaysOn || target !== "Opponent") &&
      (choice.value !== "EntryRate" || target === "Pet") &&
      (!onPet || petStats.includes(choice.value)),
  )
  // HP 門檻給作用在自己身上的能力增減與減傷，觸發給作用在自己身上的能力增減、減少冷卻、必定命中暴擊與斬殺；
  // 開場回合給能力增減與暈眩；命中後的效果都沒有
  const onCaster = kind === "StatChange" && target === "Caster"
  const threshold = !onHit && (onCaster || kind === "DamageReduction")
  const trigger =
    !onHit &&
    (onCaster || kind === "ReduceCooldown" || kind === "GuaranteedStrike" || kind === "Execute")
  // 對象我方或寵物的能力增減不能延長、也沒有開場回合
  const ownSide = (kind === "StatChange" && target === "OwnSide") || onPet
  const opening = !onHit && !ownSide && kind !== undefined && openable(kind)
  const extendable = !onHit && !ownSide && kind !== undefined && extendableKind(kind)
  const stackableRow = !onHit && alwaysOn && stackable({ kind, target, stat, mode })
  const nestedNumber = (name: string[], text: string) => (
    <Field>
      <RequiredNumber name={[rowName, ...name]} label={text} aria={`${label} ${text}`} integer />
    </Field>
  )

  const number = (field: string, text: string, integer = false) => (
    <Field>
      <RequiredNumber
        name={[rowName, field]}
        label={text}
        aria={`${label} ${text}`}
        integer={integer}
      />
    </Field>
  )
  const attackKind = (
    <Field>
      <Form.Item name={[rowName, "attackKind"]} label="攻擊方式">
        <Select
          aria-label={`${label} 攻擊方式`}
          options={skillAttackKinds.map((value) => ({ value, label: attackKindLabels[value] }))}
        />
      </Form.Item>
    </Field>
  )
  const optionalChance = (
    <Field>
      <Form.Item name={[rowName, "chance"]} label="機率（可不填）">
        <InputNumber
          aria-label={`${label} 機率`}
          precision={0}
          min={0}
          max={100}
          style={{ width: "100%" }}
        />
      </Form.Item>
    </Field>
  )
  const recipient = (
    <Field>
      <Form.Item name={[rowName, "recipient"]} label="對象">
        <Select aria-label={`${label} 對象`} options={recipientChoices} />
      </Form.Item>
    </Field>
  )
  const modeSelect = (modes: EffectMode[]) => (
    <Field>
      <Form.Item name={[rowName, "mode"]} label="方式">
        <Select
          aria-label={`${label} 方式`}
          options={modeChoices(modes)}
          onChange={(next: EffectMode) => {
            if (next === "scaling" && !form.getFieldValue([...path, "scaling"])) {
              form.setFieldValue([...path, "scaling"], [{ basis: "Strength", ratio: 1 }])
            }
          }}
        />
      </Form.Item>
    </Field>
  )
  const optionalNumber = (field: string, text: string, aria: string, integer = false) => (
    <Field>
      <Form.Item name={[rowName, field]} label={text}>
        <InputNumber
          aria-label={`${label} ${aria}`}
          precision={integer ? 0 : undefined}
          style={{ width: "100%" }}
        />
      </Form.Item>
    </Field>
  )
  const optionalNestedNumber = (name: string[], text: string, aria: string, integer = false) => (
    <Field>
      <Form.Item name={[rowName, ...name]} label={text}>
        <InputNumber
          aria-label={`${label} ${aria}`}
          precision={integer ? 0 : undefined}
          style={{ width: "100%" }}
        />
      </Form.Item>
    </Field>
  )
  // 累加：觸發選了才有層數、回合與落空歸零
  const stackingFields = (
    <>
      <Field>
        <Form.Item name={[rowName, "stacking", "trigger"]} label="累加" {...noneAsEmpty}>
          <Select aria-label={`${label} 累加`} options={stackingChoices} />
        </Form.Item>
      </Field>
      {stacking !== undefined && (
        <>
          {nestedNumber(["stacking", "maximum"], "最多層數")}
          {optionalNestedNumber(["stacking", "rounds"], "累加回合（可不填）", "累加回合", true)}
          <Field>
            <Form.Item
              name={[rowName, "stacking", "resetOnMiss"]}
              valuePropName="checked"
              label=" "
            >
              <Checkbox aria-label={`${label} 落空時歸零`}>落空時歸零</Checkbox>
            </Form.Item>
          </Field>
        </>
      )}
    </>
  )
  const modeValue = () =>
    mode === "scaling" ? (
      <ScalingList rowName={rowName} label={label} />
    ) : mode ? (
      number(mode, modeLabels[mode])
    ) : null

  return (
    <div style={{ borderTop: "1px solid rgba(5, 5, 5, 0.06)", paddingTop: 12 }}>
      <Row gutter={12} align="bottom">
        <Field>
          <Form.Item name={[rowName, "kind"]} label="種類">
            <Select
              aria-label={`${label} 種類`}
              virtual={false}
              options={
                onHit
                  ? onHitKindChoices
                  : effectKindChoices.filter(
                      (choice) =>
                        (nextHit || choice.value !== "NextHit") &&
                        (alwaysOn || choice.value !== "DamageOverTimeBoost"),
                    )
              }
              onChange={(next: EffectKind) =>
                form.setFieldValue(
                  path,
                  defaultEffectRow(next, form.getFieldValue([...path, "rounds"]) as number),
                )
              }
            />
          </Form.Item>
        </Field>
        {kind === "StatChange" && (
          <>
            <Field>
              <Form.Item name={[rowName, "target"]} label="對象">
                <Select
                  aria-label={`${label} 對象`}
                  options={skillTargets
                    // 命中後的效果不能作用在寵物（與載入時相同）
                    .filter((value) => !onHit || value !== "Pet")
                    .map((value) => ({ value, label: targetLabels[value] }))}
                  onChange={(next: SkillTarget) => {
                    // 換到寵物時：能力不是寵物能改的改回物理傷害、依能力改回百分比
                    if (next === "Pet") {
                      const row = form.getFieldValue(path) as {
                        stat?: SkillStat
                        mode?: EffectMode
                        percent?: number | null
                      }
                      const stat = row.stat !== undefined && petStats.includes(row.stat)
                      form.setFieldValue(path, {
                        ...row,
                        ...(stat ? {} : { stat: "PhysicalDamage" }),
                        ...(row.mode === "scaling"
                          ? { mode: "percent", percent: row.percent ?? 0 }
                          : {}),
                      })
                    }
                  }}
                />
              </Form.Item>
            </Field>
            <Field>
              <Form.Item name={[rowName, "stat"]} label="能力">
                <Select
                  aria-label={`${label} 能力`}
                  virtual={false}
                  options={offeredStats}
                  onChange={(next: SkillStat) => {
                    // 登場率只能用固定值
                    if (next === "EntryRate") {
                      const row = form.getFieldValue(path) as { amount?: number | null }
                      form.setFieldValue(path, { ...row, mode: "amount", amount: row.amount ?? 0 })
                    }
                    if (next === "SkillActivationChance") {
                      const row = form.getFieldValue(path) as { percent?: number | null }
                      form.setFieldValue(path, {
                        ...row,
                        mode: "percent",
                        percent: row.percent ?? 0,
                        stacking: undefined,
                      })
                    }
                  }}
                />
              </Form.Item>
            </Field>
            {modeSelect(
              skillChance
                ? ["percent"]
                : onPet
                  ? stat === "EntryRate"
                    ? ["amount"]
                    : ["percent", "amount"]
                  : ["percent", "amount", "scaling"],
            )}
            {mode !== "scaling" && modeValue()}
            {!onPet && optionalChance}
            {stackableRow && stackingFields}
          </>
        )}
        {kind === "BonusDamage" && (
          <>
            {attackKind}
            {optionalChance}
          </>
        )}
        {kind === "MultiHit" && (
          <>
            {attackKind}
            {number("hits", "連擊次數", true)}
          </>
        )}
        {kind === "DamageReduction" && (
          <>
            {attackKind}
            {number("percent", "百分比")}
          </>
        )}
        {kind === "DamageOverTime" && onHit && (
          <>
            {optionalNestedNumber(
              ["layers", "perApplication"],
              "每次層數（可不填）",
              "每次層數",
              true,
            )}
            {optionalNestedNumber(["layers", "maximum"], "層數上限（可不填）", "層數上限", true)}
          </>
        )}
        {kind === "DamageOverTimeBoost" && (
          <>
            {optionalNumber("percent", "百分比（可不填）", "百分比")}
            <Field>
              <Form.Item
                name={[rowName, "critical"]}
                valuePropName="checked"
                label=" "
                normalize={(checked: boolean) => (checked ? true : undefined)}
              >
                <Checkbox aria-label={`${label} 暴擊`}>持續傷害可暴擊</Checkbox>
              </Form.Item>
            </Field>
          </>
        )}
        {kind === "Restore" && (
          <>
            <Field>
              <Form.Item name={[rowName, "resource"]} label="資源">
                <Select
                  aria-label={`${label} 資源`}
                  options={skillResources.map((value) => ({ value, label: resourceLabels[value] }))}
                />
              </Form.Item>
            </Field>
            {recipient}
            {modeSelect(["scaling", "percentOfDamage", "percentOfMaximum"])}
            {mode !== "scaling" && modeValue()}
            {mode === "percentOfDamage" &&
              optionalNumber("criticalMultiplier", "暴擊倍率（可不填）", "暴擊倍率")}
            {optionalNestedNumber(
              ["lowHitPoints", "below"],
              "低血 HP 低於（%，可不填）",
              "低血 HP 低於",
              true,
            )}
            {optionalNestedNumber(["lowHitPoints", "multiplier"], "低血倍率（可不填）", "低血倍率")}
          </>
        )}
        {kind === "RestoreOverTime" && (
          <>
            <Field>
              <Form.Item name={[rowName, "resource"]} label="資源">
                <Select
                  aria-label={`${label} 資源`}
                  options={skillResources.map((value) => ({ value, label: resourceLabels[value] }))}
                />
              </Form.Item>
            </Field>
            {recipient}
            {modeSelect(["scaling", "percentOfMaximum"])}
            {mode === "percentOfMaximum" && modeValue()}
            <Field>
              <Form.Item name={[rowName, "whileBuffed"]} valuePropName="checked" label=" ">
                <Checkbox aria-label={`${label} 有增益時才回復`}>有增益時才回復</Checkbox>
              </Form.Item>
            </Field>
          </>
        )}
        {kind === "CastAmplify" && (
          <>
            {number("chance", "機率", true)}
            {number("percent", "百分比")}
          </>
        )}
        {kind === "ArmorSubstitution" && (
          <>
            <Field>
              <Form.Item name={[rowName, "damageType"]} label="傷害類型">
                <Select aria-label={`${label} 傷害類型`} options={substitutedDamageChoices} />
              </Form.Item>
            </Field>
            <Field>
              <Form.Item name={[rowName, "armor"]} label="改用的護甲">
                <Select aria-label={`${label} 護甲`} options={armorChoices} />
              </Form.Item>
            </Field>
          </>
        )}
        {kind === "DamageToSkillPoints" && number("percent", "百分比")}
        {kind === "ShortenCooldown" && number("percent", "百分比", true)}
        {kind === "Cleanse" && (
          <>
            {recipient}
            {number("count", "個數", true)}
          </>
        )}
        {kind === "Rescue" && (
          <>
            {number("hitPointsBelow", "HP 低於", true)}
            {number("percentOfMaximumHitPoints", "回復最大 HP %")}
            {number("uses", "次數", true)}
          </>
        )}
        {kind === "Endure" && number("uses", "次數", true)}
        {kind === "BuffAmplify" && number("percent", "百分比")}
        {(kind === "Stun" || kind === "Silence") && number("chance", "機率", true)}
        {kind === "Silence" && (
          <>
            {optionalNestedNumber(
              ["chanceBonus", "opponentHitPointsAbove"],
              "加成對手 HP 高於（%，可不填）",
              "加成對手 HP 高於",
              true,
            )}
            {optionalNestedNumber(
              ["chanceBonus", "amount"],
              "加成機率（可不填）",
              "加成機率",
              true,
            )}
          </>
        )}
        {(kind === "PercentDamage" || kind === "ElementAdvantage") && number("percent", "百分比")}
        {kind === "ReduceSkillPoints" && (
          <>
            {modeSelect(["amount", "percentOfMaximum"])}
            {modeValue()}
          </>
        )}
        {(kind === "AttackElement" || kind === "DefenseElement") && (
          <Field>
            <Form.Item name={[rowName, "element"]} label="屬性">
              <Select
                aria-label={`${label} 屬性`}
                options={elementChoices(!onHit && randomElement)}
              />
            </Form.Item>
          </Field>
        )}
        {(kind === "AttackElement" || kind === "DefenseElement") && element === "Random" && (
          <Field>
            <Form.Item name={[rowName, "excludeDisadvantaged"]} valuePropName="checked" label=" ">
              <Checkbox aria-label={`${label} 排除劣勢屬性`}>排除劣勢屬性</Checkbox>
            </Form.Item>
          </Field>
        )}
        {kind === "ArmorIgnore" && (
          <>
            {number("percent", "百分比")}
            {stackingFields}
          </>
        )}
        {kind === "ReduceCooldown" && (
          <>
            <Field>
              <Form.Item name={[rowName, "role"]} label="技能種類">
                <Select
                  aria-label={`${label} 技能種類`}
                  options={skillRoles.map((value) => ({ value, label: roleLabels[value] }))}
                />
              </Form.Item>
            </Field>
            {number("amount", "減少", true)}
          </>
        )}
        {kind === "Reflect" && number("percent", "百分比")}
        {kind === "DamageCap" && number("percentOfMaximumHitPoints", "最大 HP %")}
        {kind === "GuaranteedStrike" && (
          <>
            <Field>
              <Form.Item name={[rowName, "alwaysHit"]} valuePropName="checked" label=" ">
                <Checkbox aria-label={`${label} 必定命中`}>必定命中</Checkbox>
              </Form.Item>
            </Field>
            <Field>
              <Form.Item name={[rowName, "alwaysCritical"]} valuePropName="checked" label=" ">
                <Checkbox aria-label={`${label} 必定暴擊`}>必定暴擊</Checkbox>
              </Form.Item>
            </Field>
          </>
        )}
        {kind === "Execute" && number("opponentHitPointsBelow", "對手 HP 低於")}
        {kind === "PetAssist" && (
          <>
            {number("percent", "百分比")}
            <Field>
              <Form.Item name={[rowName, "alwaysHit"]} valuePropName="checked" label=" ">
                <Checkbox aria-label={`${label} 必定命中`}>必定命中</Checkbox>
              </Form.Item>
            </Field>
            {optionalNestedNumber(
              ["bonus", "petHitPointsAbove"],
              "加成寵物 HP 高於（%，可不填）",
              "加成寵物 HP 高於",
              true,
            )}
            {optionalNestedNumber(["bonus", "percent"], "加成百分比（可不填）", "加成百分比")}
          </>
        )}
        {kind === "PetEntry" && (
          <Field>
            <Form.Item name={[rowName, "rolled"]} valuePropName="checked" label=" ">
              <Checkbox aria-label={`${label} 擲登場率`}>擲登場率</Checkbox>
            </Form.Item>
          </Field>
        )}
        {kind === "PetRestore" && number("percentOfMaximumHitPoints", "回復最大 HP %")}
        {kind === "PetRevive" && (
          <>
            {number("uses", "次數", true)}
            {number("percentOfMaximumHitPoints", "回場最大 HP %")}
          </>
        )}
        {kind === "NextHit" && (
          <>
            {optionalNumber("damagePercent", "傷害 %（可不填）", "傷害 %")}
            <Field>
              <Form.Item name={[rowName, "alwaysCritical"]} valuePropName="checked" label=" ">
                <Checkbox aria-label={`${label} 必定暴擊`}>必定暴擊</Checkbox>
              </Form.Item>
            </Field>
          </>
        )}
        {kind !== undefined && !withoutRounds(kind) && number("rounds", "回合", true)}
        {kind === "Reflect" && (
          <Field>
            <Form.Item
              name={[rowName, "restore", "percentOfMaximumHitPoints"]}
              label="每次反射回復最大 HP %（可不填）"
            >
              <InputNumber
                aria-label={`${label} 每次反射回復最大 HP %`}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Field>
        )}
        {extendable && (
          <>
            <Field>
              <Form.Item name={[rowName, "extension", "trigger"]} label="延長" {...noneAsEmpty}>
                <Select aria-label={`${label} 延長`} options={extensionChoices} />
              </Form.Item>
            </Field>
            {extension !== undefined && (
              <>
                {nestedNumber(["extension", "rounds"], "每次延長")}
                {nestedNumber(["extension", "maximum"], "最多延長")}
              </>
            )}
          </>
        )}
        {threshold &&
          optionalNumber("whileHitPointsBelow", "HP 低於（%，可不填）", "HP 低於", true)}
        {opening && optionalNumber("openingRounds", "開場回合（可不填）", "開場回合", true)}
        {trigger && (
          <Field>
            <Form.Item
              name={[rowName, "trigger"]}
              label="觸發"
              getValueProps={(value: unknown) => ({ value: value ?? untriggered })}
              normalize={(value: string) => (value === untriggered ? undefined : value)}
            >
              <Select aria-label={`${label} 觸發`} options={triggerChoicesOf(kind)} />
            </Form.Item>
          </Field>
        )}
        {timing && kind !== "DamageOverTimeBoost" && (
          <Field>
            <Form.Item
              name={[rowName, "when"]}
              label="生效時機"
              getValueProps={(value: unknown) => ({ value: value ?? activation })}
              normalize={(value: string) => (value === activation ? undefined : value)}
            >
              <Select
                aria-label={`${label} 生效時機`}
                options={kind === "ResetCooldown" ? strikeTimingChoices : timingChoices}
              />
            </Form.Item>
          </Field>
        )}
        <Col flex="none">
          <Form.Item>
            <Button aria-label={`刪除${label}`} icon={<DeleteOutlined />} onClick={onRemove} />
          </Form.Item>
        </Col>
        {(kind === "BonusDamage" ||
          kind === "DamageOverTime" ||
          (kind === "RestoreOverTime" && mode !== "percentOfMaximum")) && (
          <ScalingList rowName={rowName} label={label} />
        )}
        {(kind === "StatChange" || kind === "Restore") && mode === "scaling" && modeValue()}
      </Row>
    </div>
  )
}

// 出手一筆的命中後效果清單；rowName 是那一筆在出手清單裡的名稱，strikePath 是那一筆的完整路徑
// alwaysOn：這一級沒有發動條件（命中後也不給對手的技能發動機率）
export function OnHitEffectList({
  strikePath,
  rowName,
  alwaysOn,
}: {
  strikePath: (string | number)[]
  rowName: number
  alwaysOn: boolean
}) {
  return (
    <Form.List name={[rowName, "onHit"]}>
      {(rows, { add, remove }) => (
        <Form.Item label="命中後的效果">
          {rows.map((row, index) => (
            <EffectRowFields
              key={row.key}
              listPath={[...strikePath, "onHit"]}
              rowName={row.name}
              label={`命中後效果 ${index + 1}`}
              onRemove={() => remove(row.name)}
              onHit
              alwaysOn={alwaysOn}
            />
          ))}
          <Button onClick={() => add(defaultEffectRow("StatChange"))}>新增命中後的效果</Button>
        </Form.Item>
      )}
    </Form.List>
  )
}

export function EffectList({ levelIndex }: { levelIndex: number }) {
  const form = Form.useFormInstance()
  const role = Form.useWatch("role", form) as string | undefined
  const strikes = Form.useWatch(["levels", levelIndex, "strikes"], form) as unknown[] | undefined
  const conditions = Form.useWatch(["levels", levelIndex, "conditions"], form) as
    unknown[] | undefined
  const skillTiming = Form.useWatch("timing", form) as string | undefined
  const timing = role === "Attack" && (strikes?.length ?? 0) > 0
  const alwaysOn = (conditions?.length ?? 0) === 0
  return (
    <Form.List name={["levels", levelIndex, "effects"]}>
      {(rows, { add, remove }) => (
        <Form.Item label="效果">
          {rows.map((row, index) => (
            <EffectRowFields
              key={row.key}
              listPath={["levels", levelIndex, "effects"]}
              rowName={row.name}
              label={`效果 ${index + 1}`}
              onRemove={() => remove(row.name)}
              timing={timing}
              alwaysOn={alwaysOn}
              nextHit={role === "Support" && !alwaysOn}
              randomElement={alwaysOn && skillTiming === "BeforeAttack"}
            />
          ))}
          <Button onClick={() => add(defaultEffectRow("StatChange"))}>新增效果</Button>
        </Form.Item>
      )}
    </Form.List>
  )
}
