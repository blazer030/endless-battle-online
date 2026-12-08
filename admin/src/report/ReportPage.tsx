import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  Alert,
  App,
  Button,
  Popconfirm,
  Segmented,
  Space,
  Spin,
  Table,
  Tabs,
  Typography,
} from "antd"
import type { ColumnsType } from "antd/es/table"
import { useState } from "react"
import {
  fetchBaseline,
  fetchReport,
  saveBaseline,
  type BalanceReport,
  type BalanceSkillLevel,
} from "../api/report"
import {
  matchupMetrics,
  matchupTable,
  sensitivityMetrics,
  sensitivityTable,
  type ComparedRow,
  type MatchupMetric,
  type PivotTable,
  type SensitivityMetric,
} from "./compare"
import { JobAbilitiesSection } from "./JobAbilitiesSection"

const matchupLabels: Record<MatchupMetric, string> = {
  winRate: "勝率",
  damagePerSecond: "每秒傷害",
  roundsSurvived: "能撐幾回合",
  expPerHour: "經驗／時",
}

const sensitivityLabels: Record<SensitivityMetric, string> = {
  damagePerSecondChange: "每秒傷害",
  roundsSurvivedChange: "能撐幾回合",
  winRateChange: "勝率",
}

const statLabels: Record<string, string> = {
  strength: "力量",
  intelligence: "智力",
  agility: "敏捷",
  spirit: "精神",
}

function Cell({ row, cellKey }: { row: ComparedRow; cellKey: string }) {
  const cell = row.cells.find((candidate) => candidate.key === cellKey)
  if (!cell) return null
  if (cell.before !== undefined) {
    return (
      <Typography.Text type="warning" strong data-changed>
        {`${cell.before} → ${cell.value}`}
      </Typography.Text>
    )
  }
  return cell.best ? <Typography.Text strong>{cell.value}</Typography.Text> : cell.value
}

function pivotColumns(table: PivotTable, labels: string[]): ColumnsType<ComparedRow> {
  return [
    ...labels.map((title, index) => ({
      key: `label${index}`,
      title,
      fixed: index === 0 ? ("left" as const) : undefined,
      render: (_: unknown, row: ComparedRow) => row.label[index],
    })),
    ...table.columns.map((column) => ({
      key: column.key,
      title: statLabels[column.label] ?? column.label,
      render: (_: unknown, row: ComparedRow) => <Cell row={row} cellKey={column.key} />,
    })),
  ]
}

function PivotView({ table, labels }: { table: PivotTable; labels: string[] }) {
  return (
    <Table<ComparedRow>
      rowKey="key"
      size="small"
      pagination={false}
      scroll={{ x: "max-content" }}
      dataSource={table.rows}
      columns={pivotColumns(table, labels)}
    />
  )
}

// balanced 顯示「平均」，其餘是「偏＋能力名稱」
const statProfileLabel = (code: string) =>
  code === "balanced" ? "平均" : `偏${statLabels[code] ?? code}`

type Assumptions = BalanceReport["assumptions"]

// 指標的一句說明；場數、時數從報告的假設取
const matchupExplanations = (assumptions: Assumptions): Record<MatchupMetric, string> => ({
  winRate: `對該地區的每隻怪各打 ${assumptions.duelsPerMonster} 場，每場都從滿 HP、滿 SP 開始，贏的比例。`,
  damagePerSecond: "對怪物造成的傷害合計 ÷ 戰鬥秒數合計。",
  roundsSurvived: "最大 HP ÷ 平均每回合損失的 HP。∞ 表示完全沒損血。",
  expPerHour: `連續冒險 ${assumptions.simulatedHours} 小時（包含倒下後住宿的時間）平均每小時拿到的經驗。`,
})

const sensitivityExplanation = (assumptions: Assumptions) =>
  `把平均分配的參考角色某一項能力加 ${Math.round(assumptions.statIncrease * 100)}%，看結果變多少，取各地區平均。接近 0 表示那項能力對這個職業幾乎沒有用；數字很小時可能只是抽樣誤差。`

const Hint = ({ children }: { children: string }) => (
  <Typography.Text type="secondary">{children}</Typography.Text>
)

// 基準的存檔時間一律以 UTC 顯示到分鐘
const savedAtText = (savedAt: string) =>
  `${new Date(savedAt).toISOString().slice(0, 16).replace("T", " ")} UTC`

// 草稿與正式內容的報告：有草稿時顯示草稿的數字，和正式內容不同的格子標成「正式 → 草稿」
export function ReportPage() {
  const [skillLevel, setSkillLevel] = useState<BalanceSkillLevel>("Max")
  const [statProfile, setStatProfile] = useState("balanced")
  const [matchupMetric, setMatchupMetric] = useState<MatchupMetric>("winRate")
  const [sensitivityMetric, setSensitivityMetric] =
    useState<SensitivityMetric>("damagePerSecondChange")
  const [compareWith, setCompareWith] = useState<"official" | "baseline">("official")
  const [saving, setSaving] = useState(false)
  const queryClient = useQueryClient()
  const { message } = App.useApp()
  // 換選項時先留著上一份正式報告，分配方式的選項才不會在讀取中消失（見下面 officialReport）
  const official = useQuery({
    queryKey: ["admin", "report", "Official", skillLevel, statProfile],
    queryFn: () => fetchReport("Official", skillLevel, statProfile),
    placeholderData: keepPreviousData,
  })
  const draft = useQuery({
    queryKey: ["admin", "report", "Draft", skillLevel, statProfile],
    queryFn: () => fetchReport("Draft", skillLevel, statProfile),
  })

  const baseline = useQuery({
    queryKey: ["admin", "report", "baseline", skillLevel, statProfile],
    queryFn: () => fetchBaseline(skillLevel, statProfile),
    retry: false,
  })

  const savedBaseline =
    baseline.data && "baseline" in baseline.data ? baseline.data.baseline : undefined
  const baselineReport = savedBaseline?.report

  // 只存正式內容；每一種技能等級與分配方式的基準都重新讀
  const save = async () => {
    setSaving(true)
    try {
      await saveBaseline()
      await queryClient.invalidateQueries({ queryKey: ["admin", "report", "baseline"] })
    } catch {
      void message.error("存成基準失敗")
    } finally {
      setSaving(false)
    }
  }
  const latestOfficial =
    official.data && "report" in official.data ? official.data.report : undefined
  // 上一個選項的報告只拿來維持分配方式的選項；新的報告回來前當成還沒有報告，不拿它來比
  const officialReport = official.isPlaceholderData ? undefined : latestOfficial
  const draftReport = draft.data && "report" in draft.data ? draft.data.report : undefined
  const shown = draftReport ?? officialReport
  const statProfiles = latestOfficial?.assumptions.statProfiles ?? [statProfile]
  // 這個技能等級與分配方式沒有基準時，對照一律顯示並使用「正式內容」
  const comparing = compareWith === "baseline" && baselineReport ? "baseline" : "official"
  // 跟基準比時，畫面上的報告（有草稿是草稿）對基準；否則草稿對正式內容
  const against =
    comparing === "baseline" ? baselineReport : draftReport ? officialReport : undefined

  return (
    <Space direction="vertical" style={{ width: "100%" }}>
      <Typography.Title level={4}>平衡報告</Typography.Title>
      <Hint>
        用一個固定的參考角色去打每個地區的怪，比較各職業的強弱。參考角色不穿裝備，同一個地區所有職業的能力值相同，差別只來自職業本身與它的技能。
      </Hint>
      <Segmented<BalanceSkillLevel>
        value={skillLevel}
        onChange={setSkillLevel}
        options={[
          { value: "Max", label: "技能最高級" },
          { value: "First", label: "技能 Lv1" },
        ]}
      />
      <Space wrap>
        <Segmented<string>
          value={statProfile}
          onChange={setStatProfile}
          options={statProfiles.map((code) => ({ value: code, label: statProfileLabel(code) }))}
        />
        <Hint>參考角色的能力怎麼分配：平均，或把一半的點數放在某一項。</Hint>
      </Space>
      <Space wrap>
        <Segmented<"official" | "baseline">
          value={comparing}
          onChange={setCompareWith}
          options={[
            { value: "official", label: "正式內容" },
            { value: "baseline", label: "基準", disabled: !baselineReport },
          ]}
        />
        <Popconfirm
          title="把正式內容的報告存成基準？現有的基準會被蓋掉"
          okText="儲存"
          cancelText="取消"
          onConfirm={save}
          disabled={saving}
        >
          <Button loading={saving} disabled={saving}>
            存成基準
          </Button>
        </Popconfirm>
        {saving && <Hint>存基準約需兩分鐘</Hint>}
        <Hint>
          正式內容：有草稿時，標出草稿跟正式內容不同的格子。基準：跟之前存下來的報告比，格子顯示「基準
          → 現在」。
        </Hint>
        {savedBaseline && (
          <Typography.Text type="secondary">{`基準存於 ${savedAtText(savedBaseline.savedAt)}`}</Typography.Text>
        )}
      </Space>
      {draft.data && "missing" in draft.data && (
        <Alert type="info" message="沒有草稿，顯示正式內容的報告" />
      )}
      {draft.data && "error" in draft.data && <Alert type="error" message={draft.data.error} />}
      {/* 沒有基準（404）不算錯誤；讀取失敗時「基準」選項維持停用 */}
      {baseline.isError && <Alert type="error" message="基準讀取失敗" />}
      {(official.isFetching || draft.isFetching) && (
        <Space>
          <Spin size="small" />
          <Hint>計算中，約需十幾秒</Hint>
        </Space>
      )}
      {shown && (
        <Tabs
          items={[
            {
              key: "matchups",
              label: "職業對照",
              children: (
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Hint>
                    一列是一個地區，一欄是一個職業，每列最高的加粗。能力總點數是參考角色各項能力的總和，由該地區的推薦等級換算。
                  </Hint>
                  <Space wrap>
                    <Segmented<MatchupMetric>
                      value={matchupMetric}
                      onChange={setMatchupMetric}
                      options={matchupMetrics.map((metric) => ({
                        value: metric,
                        label: matchupLabels[metric],
                      }))}
                    />
                    <Hint>{matchupExplanations(shown.assumptions)[matchupMetric]}</Hint>
                  </Space>
                  <PivotView
                    table={matchupTable(shown, matchupMetric, against)}
                    labels={["地區", "能力總點數"]}
                  />
                </Space>
              ),
            },
            {
              key: "sensitivities",
              label: "能力敏感度",
              children: (
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Hint>{sensitivityExplanation(shown.assumptions)}</Hint>
                  <Segmented<SensitivityMetric>
                    value={sensitivityMetric}
                    onChange={setSensitivityMetric}
                    options={sensitivityMetrics.map((metric) => ({
                      value: metric,
                      label: sensitivityLabels[metric],
                    }))}
                  />
                  <PivotView
                    table={sensitivityTable(shown, sensitivityMetric, against)}
                    labels={["職業"]}
                  />
                </Space>
              ),
            },
          ]}
        />
      )}
      <JobAbilitiesSection />
    </Space>
  )
}
