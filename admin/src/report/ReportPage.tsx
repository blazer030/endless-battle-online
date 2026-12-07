import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query"
import { Alert, App, Button, Popconfirm, Segmented, Space, Table, Tabs, Typography } from "antd"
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
  wearLevelTable,
  type ComparedRow,
  type MatchupMetric,
  type PivotTable,
  type SensitivityMetric,
} from "./compare"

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
  life: "生命",
  vitality: "體質",
  agility: "敏捷",
  charisma: "魅力",
  faith: "信仰",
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

function wearColumns(report: BalanceReport): ColumnsType<ComparedRow> {
  return [
    { key: "job", title: "職業", render: (_, row) => row.label[0] },
    { key: "stat", title: "能力", render: (_, row) => statLabels[row.label[1]] ?? row.label[1] },
    ...report.shopLevels.map((shopLevel) => ({
      key: `L${shopLevel}`,
      title: `L${shopLevel}`,
      render: (_: unknown, row: ComparedRow) => <Cell row={row} cellKey={String(shopLevel)} />,
    })),
  ]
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
  // 換選項時先留著上一份正式報告，分配方式的選項才不會在讀取中消失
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
  const officialReport =
    official.data && "report" in official.data ? official.data.report : undefined
  const draftReport = draft.data && "report" in draft.data ? draft.data.report : undefined
  const shown = draftReport ?? officialReport
  const statProfiles = officialReport?.assumptions.statProfiles ?? [statProfile]
  // 跟基準比時，畫面上的報告（有草稿是草稿）對基準；否則草稿對正式內容
  const against =
    compareWith === "baseline" && baselineReport
      ? baselineReport
      : draftReport
        ? officialReport
        : undefined

  return (
    <Space direction="vertical" style={{ width: "100%" }}>
      <Typography.Title level={4}>平衡報告</Typography.Title>
      <Segmented<BalanceSkillLevel>
        value={skillLevel}
        onChange={setSkillLevel}
        options={[
          { value: "Max", label: "技能最高級" },
          { value: "First", label: "技能 Lv1" },
        ]}
      />
      <Segmented<string>
        value={statProfile}
        onChange={setStatProfile}
        options={statProfiles.map((code) => ({ value: code, label: statProfileLabel(code) }))}
      />
      <Space wrap>
        <Segmented<"official" | "baseline">
          value={compareWith}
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
        >
          <Button loading={saving}>存成基準</Button>
        </Popconfirm>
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
      {shown && (
        <Tabs
          items={[
            {
              key: "matchups",
              label: "職業對照",
              children: (
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Segmented<MatchupMetric>
                    value={matchupMetric}
                    onChange={setMatchupMetric}
                    options={matchupMetrics.map((metric) => ({
                      value: metric,
                      label: matchupLabels[metric],
                    }))}
                  />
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
            {
              key: "wear",
              label: "穿戴等級",
              children: (
                <Table<ComparedRow>
                  rowKey="key"
                  size="small"
                  pagination={false}
                  dataSource={wearLevelTable(shown, against)}
                  columns={wearColumns(shown)}
                />
              ),
            },
          ]}
        />
      )}
    </Space>
  )
}
