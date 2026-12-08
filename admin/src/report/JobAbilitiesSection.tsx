import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { Alert, InputNumber, Space, Spin, Table, Typography } from "antd"
import type { ColumnsType } from "antd/es/table"
import { useState } from "react"
import { fetchJobAbilities, type BaseStatInputs, type JobAbilities } from "../api/report"
import { breakdownLines, statLabels } from "./jobAbilities"

const statKeys = ["strength", "intelligence", "agility", "spirit"] as const

// 同後端 JobAbilitiesService 的範圍
const minimumStat = 0
const maximumStat = 99_999
const defaultStat = 100

type NumberColumn = Exclude<keyof JobAbilities, "jobId" | "name" | "breakdown">

const valueColumns: readonly { key: NumberColumn; title: string }[] = [
  { key: "tier", title: "階" },
  { key: "physicalDamage", title: "物理傷害" },
  { key: "magicDamage", title: "魔法傷害" },
  { key: "stability", title: "穩定度" },
  { key: "hit", title: "命中" },
  { key: "evasion", title: "迴避" },
  { key: "physicalCritical", title: "物理暴擊" },
  { key: "magicCritical", title: "魔法暴擊" },
  { key: "physicalCriticalResistance", title: "物理暴擊抵抗" },
  { key: "magicCriticalResistance", title: "魔法暴擊抵抗" },
  { key: "magicResistance", title: "魔法抵抗" },
  { key: "statusResistance", title: "異常狀態抵抗" },
  { key: "physicalArmor", title: "物理護甲" },
  { key: "magicArmor", title: "魔法護甲" },
  { key: "physicalCriticalDamage", title: "物理暴擊傷害" },
  { key: "magicCriticalDamage", title: "魔法暴擊傷害" },
]

const columns: ColumnsType<JobAbilities> = [
  { key: "name", title: "職業", dataIndex: "name", fixed: "left" },
  ...valueColumns.map(({ key, title }) => ({ key, title, dataIndex: key })),
]

const BreakdownList = ({ job }: { job: JobAbilities }) => (
  <ul aria-label={`${job.name}的帳目`} style={{ margin: 0 }}>
    {breakdownLines(job.breakdown).map((line) => (
      <li key={line}>{line}</li>
    ))}
  </ul>
)

// 平衡報告的「職業能力對照」：同一份能力在每個職業下的數值，不含裝備與熟練度獎勵、套職業補正
export function JobAbilitiesSection() {
  const [inputs, setInputs] = useState<Record<keyof BaseStatInputs, number | null>>({
    strength: defaultStat,
    intelligence: defaultStat,
    agility: defaultStat,
    spirit: defaultStat,
  })
  const { strength, intelligence, agility, spirit } = inputs
  // 有空著的輸入時不重新請求，表格留著上一份
  const stats =
    strength !== null && intelligence !== null && agility !== null && spirit !== null
      ? { strength, intelligence, agility, spirit }
      : null
  const abilities = useQuery({
    queryKey: ["admin", "job-abilities", stats],
    queryFn: () => fetchJobAbilities(stats!),
    enabled: stats !== null,
    placeholderData: keepPreviousData,
  })

  return (
    <section aria-label="職業能力對照">
      <Space direction="vertical" style={{ width: "100%" }}>
        <Typography.Title level={5}>職業能力對照</Typography.Title>
        <Typography.Text type="secondary">
          同一份能力在每個職業下的數值：不穿裝備、不含熟練度獎勵，套該職業的補正。展開一列看每個數值怎麼算出來。
        </Typography.Text>
        <Space wrap>
          {statKeys.map((key) => (
            <Space key={key}>
              <Typography.Text>{statLabels[key]}</Typography.Text>
              <InputNumber<number>
                aria-label={statLabels[key]}
                min={minimumStat}
                max={maximumStat}
                precision={0}
                value={inputs[key]}
                onChange={(value) => setInputs((current) => ({ ...current, [key]: value }))}
              />
            </Space>
          ))}
          {abilities.isFetching && <Spin size="small" />}
        </Space>
        {abilities.isError && <Alert type="error" message="職業能力對照讀取失敗" />}
        <Table<JobAbilities>
          rowKey="jobId"
          size="small"
          pagination={false}
          scroll={{ x: "max-content" }}
          dataSource={abilities.data ?? []}
          columns={columns}
          expandable={{ expandedRowRender: (job) => <BreakdownList job={job} /> }}
        />
      </Space>
    </section>
  )
}
