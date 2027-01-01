import { DeleteOutlined } from "@ant-design/icons"
import { Button, Checkbox, Col, Form, Input, InputNumber, Row, Select, Space } from "antd"
import { filterChoice, namedChoices } from "../shared/choices"
import { ContentFormModal, type ContentEditorState } from "../shared/ContentFormModal"
import { contentElements, elementLabels } from "../shared/elements"
import { DropList } from "../shared/DropList"
import { DecimalField, NumberField } from "../shared/fields"
import { oneDecimalPlace, requiredText, skillLevelRule } from "../shared/rules"
import { itemRepository } from "../items/itemRepository"
import { missionRepository } from "../missions/missionRepository"
import { skillRepository } from "../skills/skillRepository"
import type { SkillVo } from "../skills/SkillVo"
import { useContentList } from "../shared/repository"
import {
  blankMonsterValues,
  monsterFromValues,
  monsterToValues,
  type MonsterFormValues,
} from "./monsterFormValues"
import { monsterRepository } from "./monsterRepository"
import type { MonsterVo } from "./MonsterVo"
import {
  defaultHatchable,
  defaultRarity,
  hatchableLabel,
  monsterRarities,
  rarityLabels,
} from "./rarity"

const combatFields: readonly (readonly [keyof MonsterFormValues, string])[] = [
  ["hitPoints", "HP"],
  ["skillPoints", "SP"],
  ["physicalDamage", "物理傷害"],
  ["magicDamage", "魔法傷害"],
  ["physicalArmor", "物理護甲"],
  ["magicArmor", "魔法護甲"],
  ["strength", "力量"],
  ["intelligence", "智力"],
  ["agility", "敏捷"],
  ["spirit", "精神"],
]

// 可選的戰鬥欄位：留白就不寫進內容檔，戰鬥用預設值
const optionalCombatFields: readonly (readonly [
  keyof MonsterFormValues,
  string,
  number,
  number?,
])[] = [
  ["hit", "命中", 0],
  ["evasion", "迴避", 0],
  ["stability", "穩定度", 1, 100],
  ["armorPenetration", "穿甲", 0],
  ["physicalCritical", "物理暴擊", 0],
  ["magicCritical", "魔法暴擊", 0],
  ["physicalCriticalResistance", "物理暴擊抵抗", 0],
  ["magicCriticalResistance", "魔法暴擊抵抗", 0],
  ["magicResistance", "魔法抵抗", 0],
  ["statusResistance", "異常狀態抵抗", 0],
]

// 穩定度與穿甲不隨等級放大，只收整數；其他可以寫一位小數
const isWhole = (name: keyof MonsterFormValues) =>
  name === "stability" || name === "armorPenetration"

function SkillRow({
  rowName,
  index,
  skills,
  onRemove,
}: {
  rowName: number
  index: number
  skills: readonly SkillVo[]
  onRemove: () => void
}) {
  const form = Form.useFormInstance<MonsterFormValues>()
  return (
    <Space align="start" style={{ display: "flex", marginBottom: 8 }}>
      <Form.Item
        name={[rowName, "skillId"]}
        noStyle
        rules={[{ required: true, message: "請選擇技能" }]}
      >
        <Select
          aria-label={`技能 ${index + 1}`}
          showSearch
          filterOption={filterChoice}
          options={namedChoices(skills)}
          style={{ width: 240 }}
        />
      </Form.Item>
      <Form.Item
        name={[rowName, "level"]}
        dependencies={[["skills", rowName, "skillId"]]}
        style={{ marginBottom: 0 }}
        rules={[
          { required: true, message: "請填寫等級" },
          skillLevelRule(skills, () => form.getFieldValue(["skills", rowName, "skillId"])),
        ]}
      >
        <InputNumber
          aria-label={`技能等級 ${index + 1}`}
          precision={0}
          min={1}
          placeholder="等級"
        />
      </Form.Item>
      <Form.Item
        name={[rowName, "activationRate"]}
        noStyle
        rules={[{ required: true, message: "請填寫發動率" }]}
      >
        <InputNumber
          aria-label={`發動率 ${index + 1}`}
          precision={0}
          min={1}
          max={100}
          placeholder="發動率"
        />
      </Form.Item>
      <Button aria-label={`刪除技能 ${index + 1}`} icon={<DeleteOutlined />} onClick={onRemove} />
    </Space>
  )
}

function SkillList() {
  const skills = useContentList(skillRepository).data ?? []
  return (
    <Form.List name="skills">
      {(rows, { add, remove }) => (
        <Form.Item label="技能（技能、等級、發動率）">
          {rows.map((row, index) => (
            <SkillRow
              key={row.key}
              rowName={row.name}
              index={index}
              skills={skills}
              onRemove={() => remove(row.name)}
            />
          ))}
          <Button onClick={() => add({ level: 1, activationRate: 10 })}>新增技能</Button>
        </Form.Item>
      )}
    </Form.List>
  )
}

const starNumbers = [1, 2, 3, 4, 5]

// 各星的設定（表單欄位 stars）：一顆星最多一份，那一星改用這裡的掉落
function StarSettingsList() {
  const form = Form.useFormInstance<MonsterFormValues>()
  const settings = Form.useWatch("stars", form) ?? []
  const used = settings.map(({ star }) => star)
  const unused = starNumbers.filter((star) => !used.includes(star))
  return (
    <Form.List name="stars">
      {(rows, { add, remove }) => (
        <Form.Item
          label="各星的設定"
          extra="有設定的星數只掉這裡列的，上面的掉落在那一星不會生效；兩邊都要掉的，每一星都要加。"
        >
          {rows.map((row, index) => (
            <div
              key={row.key}
              role="group"
              aria-label={`星數設定 ${index + 1}`}
              style={{ marginBottom: 16, paddingLeft: 12, borderLeft: "2px solid #d9d9d9" }}
            >
              <Space align="start" style={{ display: "flex", marginBottom: 8 }}>
                <Form.Item name={[row.name, "star"]} noStyle>
                  <Select
                    aria-label="星數"
                    options={starNumbers
                      .filter((star) => unused.includes(star) || star === used[index])
                      .map((star) => ({ value: star, label: `${star} 星` }))}
                    style={{ width: 100 }}
                  />
                </Form.Item>
                <Button
                  aria-label={`刪除星數設定 ${index + 1}`}
                  icon={<DeleteOutlined />}
                  onClick={() => remove(row.name)}
                />
              </Space>
              <DropList name={[row.name, "drops"]} />
            </div>
          ))}
          <Button
            disabled={unused.length === 0}
            onClick={() => add({ star: unused[0], drops: [] })}
          >
            新增星數設定
          </Button>
        </Form.Item>
      )}
    </Form.List>
  )
}

const rarityOptions = [
  { value: "", label: "依出現率" },
  ...monsterRarities.map((rarity) => ({ value: rarity, label: rarityLabels[rarity] })),
]

const hatchOptions = [
  { value: "", label: "預設" },
  { value: "yes", label: "可以" },
  { value: "no", label: "不可以" },
]

// 旁邊顯示欄位留在第一個選項時遊戲用的值；任務怪不能孵，可孵化鎖在「不可以」
function RarityFields() {
  const form = Form.useFormInstance<MonsterFormValues>()
  const encounterRate = Form.useWatch("encounterRate", form) ?? 0
  const missionId = Form.useWatch("exclusiveMissionId", form) ?? ""
  return (
    <Row gutter={16}>
      <Col span={8}>
        <Form.Item name="rarity" label="稀有度" extra={rarityLabels[defaultRarity(encounterRate)]}>
          <Select options={rarityOptions} />
        </Form.Item>
      </Col>
      <Col span={8}>
        {missionId === "" ? (
          <Form.Item name="hatchable" label="可孵化" extra={hatchableLabel(defaultHatchable(null))}>
            <Select options={hatchOptions} />
          </Form.Item>
        ) : (
          <Form.Item label="可孵化" extra={hatchableLabel(false)}>
            <Select aria-label="可孵化" disabled value="no" options={hatchOptions} />
          </Form.Item>
        )}
      </Col>
    </Row>
  )
}

function MonsterFields({ mode }: { mode: "edit" | "create" }) {
  const form = Form.useFormInstance<MonsterFormValues>()
  const isNpc = Form.useWatch("isNpc", form)
  const missions = useContentList(missionRepository).data ?? []

  return (
    <>
      <Row gutter={16}>
        <Col span={8}>
          <Form.Item name="id" label="id" rules={[requiredText("id")]}>
            <Input disabled={mode === "edit"} />
          </Form.Item>
        </Col>
        <Col span={10}>
          <Form.Item name="name" label="名稱" rules={[requiredText("名稱")]}>
            <Input />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item name="isNpc" valuePropName="checked" style={{ marginTop: 30 }}>
            <Checkbox>NPC</Checkbox>
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={24}>
          <Form.Item name="exclusiveMissionId" label="限定任務">
            <Select
              showSearch
              filterOption={filterChoice}
              options={[
                { value: "", label: "無", searchText: "無" },
                ...namedChoices(
                  missions
                    .filter((mission) => !mission.daily)
                    .map((mission) => ({ id: mission.id, name: mission.title })),
                ),
              ]}
            />
          </Form.Item>
        </Col>
      </Row>
      <RarityFields />
      {isNpc ? (
        <Row gutter={16}>
          <Col span={6}>
            <NumberField name="encounterRate" label="遇敵率" />
          </Col>
          <Col span={18}>
            <Form.Item name="npcMessage" label="遭遇訊息">
              <Input.TextArea autoSize={{ minRows: 1, maxRows: 4 }} />
            </Form.Item>
          </Col>
        </Row>
      ) : (
        <>
          <Row gutter={16}>
            <Col span={6}>
              <NumberField name="encounterRate" label="遇敵率" />
            </Col>
            <Col span={6}>
              <Form.Item name="element" label="屬性">
                <Select
                  options={contentElements.map((element) => ({
                    value: element,
                    label: elementLabels[element],
                  }))}
                />
              </Form.Item>
            </Col>
            {combatFields.map(([name, label]) => (
              <Col key={name} span={6}>
                <DecimalField name={name} label={label} />
              </Col>
            ))}
            <Col span={6}>
              <DecimalField name="experience" label="經驗" min={0} />
            </Col>
            <Col span={6}>
              <DecimalField name="money" label="金錢" min={0} />
            </Col>
            {optionalCombatFields.map(([name, label, min, max]) => (
              <Col key={name} span={6}>
                <Form.Item
                  name={name}
                  label={label}
                  rules={isWhole(name) ? [] : [oneDecimalPlace(label)]}
                >
                  <InputNumber
                    precision={isWhole(name) ? 0 : undefined}
                    min={min}
                    max={max}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>
            ))}
          </Row>
          <DropList />
          <StarSettingsList />
          <SkillList />
        </>
      )}
    </>
  )
}

function useMonsterOptionError() {
  const items = useContentList(itemRepository)
  const skills = useContentList(skillRepository)
  const missions = useContentList(missionRepository)
  return items.error ?? skills.error ?? missions.error
}

type Props = {
  state: ContentEditorState<MonsterVo>
  monsters: readonly MonsterVo[]
  onClose: () => void
}

export function MonsterFormModal({ state, monsters, onClose }: Props) {
  return (
    <ContentFormModal
      label="怪物"
      state={state}
      onClose={onClose}
      repository={monsterRepository}
      records={monsters}
      blankValues={blankMonsterValues}
      toValues={monsterToValues}
      toVo={monsterFromValues}
      useOptionError={useMonsterOptionError}
    >
      {(_form, mode) => <MonsterFields mode={mode} />}
    </ContentFormModal>
  )
}
