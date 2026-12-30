import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ConfigProvider } from "antd"
import zhTW from "antd/locale/zh_TW"
import { useState } from "react"
import { MemoryRouter } from "react-router"
import { afterEach, describe, expect, it, vi } from "vitest"
import { App } from "../../App"
import { chooseOption, findOption, visibleOptions } from "../../test/antd"
import { mockFetch, respond, type FetchCall } from "../../test/fetchMock"
import { ContentParseError } from "../shared/parse"
import { JobConverter, type JobDto } from "./JobConverter"
import { skills } from "../skills/testData"
import { JobFormModal } from "./JobFormModal"
import type { JobVo } from "./JobVo"
import { jobRepository } from "./jobRepository"
import { jobDto, jobs } from "./testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const savedStatus = { exists: true, valid: true, error: null }

function mockJobs(routes: Record<string, unknown> = {}): FetchCall[] {
  return mockFetch({
    "GET /admin/content/jobs": jobs,
    "GET /admin/content/skills": skills,
    "GET /admin/draft": { exists: false, valid: true, error: null },
    "PUT /admin/content/jobs/job-6": savedStatus,
    "PUT /admin/content/jobs/job-7": savedStatus,
    "PUT /admin/content/jobs/job-10": savedStatus,
    ...routes,
  })
}

function renderJobs(routes: Record<string, unknown> = {}): FetchCall[] {
  const calls = mockJobs(routes)
  render(
    <MemoryRouter initialEntries={["/jobs"]}>
      <App />
    </MemoryRouter>,
  )
  return calls
}

async function openEdit(id: string) {
  const idCell = await screen.findByText(id, { selector: "td" })
  const row = idCell.closest("tr")!
  await userEvent.click(within(row).getByRole("button", { name: "編輯" }))
  return screen.findByRole("dialog", { name: `編輯職業：${id}` })
}

// 職業清單和編輯入口另有測試。重複新增列的案例直接掛載實際表單，仍透過 API 讀寫。
async function openJobForm(id: string) {
  const calls = mockJobs()
  const records = await jobRepository.list()
  const record = records.find((job) => job.id === id)
  if (!record) throw new Error(`沒有職業 ${id}`)

  function Editor({ job }: { job: JobVo }) {
    const [open, setOpen] = useState(true)
    return (
      <JobFormModal
        jobs={records}
        state={open ? { mode: "edit", record: job } : null}
        onClose={() => setOpen(false)}
      />
    )
  }

  render(
    <ConfigProvider locale={zhTW} button={{ autoInsertSpace: false }}>
      <QueryClientProvider client={new QueryClient()}>
        <Editor job={record} />
      </QueryClientProvider>
    </ConfigProvider>,
  )
  const dialog = await screen.findByRole("dialog", { name: `編輯職業：${id}` })
  return { dialog, calls }
}

// 職業表單還有熟練度獎勵等多組清單，只在指定欄位找新增按鈕與列。
async function listFields(dialog: HTMLElement, label: string) {
  const heading = await within(dialog).findByText(label, { selector: "label" })
  return within(heading.closest<HTMLElement>(".ant-form-item")!)
}

async function saveJob(dialog: HTMLElement) {
  const footer = dialog.querySelector<HTMLElement>(".ant-modal-footer")!
  await userEvent.click(within(footer).getByRole("button", { name: "儲存" }))
}

const lastPut = (calls: FetchCall[]) =>
  calls.filter((call) => call.method === "PUT").at(-1)?.body as JobDto

describe("JobConverter", () => {
  it("reports the path of a missing growth value", () => {
    const dto = jobDto({ growth: { ...jobDto().growth, agility: { minimum: 1 } as never } })

    expect(() => JobConverter.toVo(dto, "jobs[0]")).toThrow(ContentParseError)
    expect(() => JobConverter.toVo(dto, "jobs[0]")).toThrow("jobs[0].growth.agility.maximum")
  })

  it("keeps every field through toVo and toDto", () => {
    const dto = jobDto({
      parentJobId: "job-6",
      proficiencyLevelCosts: [3000, 6000, 9000, 13000, 18000],
      proficiencyRequirements: [
        { jobId: "job-6", level: 3 },
        { jobId: "job-7", level: 2 },
      ],
      statRequirements: [{ stat: "Agility", minimum: 5 }],
      bonuses: [{ target: "PhysicalArmor", kind: "Flat", value: 20 }],
    })

    expect(JobConverter.toDto(JobConverter.toVo(dto))).toEqual(dto)
  })
})

describe("JobListPage", () => {
  it("shows the parent job by name and filters by tier", async () => {
    renderJobs()
    const berserker = await screen.findByRole("row", { name: /job-10/ })
    expect(within(berserker).getByText("戰士")).toBeInTheDocument()

    await chooseOption(screen.getByRole("combobox", { name: "階級" }), "2 階")

    expect(screen.getByRole("row", { name: /job-10/ })).toBeInTheDocument()
    expect(screen.queryByRole("row", { name: /job-7/ })).not.toBeInTheDocument()
  })

  it("does not offer the job itself as its parent", async () => {
    renderJobs()
    const dialog = await openEdit("job-10")

    await userEvent.click(within(dialog).getByRole("combobox", { name: "上級職業" }))

    await waitFor(() => expect(visibleOptions()).toContain("戰士"))
    expect(visibleOptions()).toContain("無")
    expect(visibleOptions()).toContain("術士")
    expect(visibleOptions()).not.toContain("劍士")
  })

  it("sends the edited growth and leaves the other stats unchanged", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")
    const minimum = within(dialog).getByLabelText("力量最小")
    const maximum = within(dialog).getByLabelText("力量最大")

    await userEvent.clear(minimum)
    await userEvent.type(minimum, "2")
    await userEvent.clear(maximum)
    await userEvent.type(maximum, "4")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls)).toEqual({
      ...jobDto(),
      growth: { ...jobDto().growth, strength: { minimum: 2, maximum: 4 } },
    })
  })

  // 規格「Edit a job's HP growth and main stat」
  it("sends the edited HP growth and main stat", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")
    const minimum = within(dialog).getByLabelText("HP最小")
    const maximum = within(dialog).getByLabelText("HP最大")

    await userEvent.clear(minimum)
    await userEvent.type(minimum, "45")
    await userEvent.clear(maximum)
    await userEvent.type(maximum, "65")
    await chooseOption(within(dialog).getByRole("combobox", { name: "主能力" }), "敏捷")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).growth.maxHealthPoints).toEqual({ minimum: 45, maximum: 65 })
    expect(lastPut(calls).mainStat).toBe("Agility")
  })

  const damageSection = (dialog: HTMLElement) =>
    within(dialog).getByRole("region", { name: "傷害" })

  const setDamage = async (dialog: HTMLElement, label: string, value: string) => {
    const input = within(damageSection(dialog)).getByLabelText(label)
    await userEvent.clear(input)
    await userEvent.type(input, value)
  }

  // 規格「Edit a job's damage settings」：只改物理的力量權重與穩定度，其他傷害設定（含魔法權重）不變
  it("JobForm_EditsDamageSettings", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")

    await setDamage(dialog, "物理傷害 力量", "1.3")
    await setDamage(dialog, "穩定度", "80")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    const damage = jobDto().damage
    expect(lastPut(calls).damage).toEqual({
      ...damage,
      physicalWeights: { ...damage.physicalWeights, strength: 1.3 },
      stability: 80,
    })
  })

  // 規格 admin-console「Changing a job's normal attack」：兩面的職業改成物理，其他傷害設定不變
  it("JobForm_ChangesTheNormalAttack", async () => {
    const calls = renderJobs({ "PUT /admin/content/jobs/job-15": savedStatus })
    const dialog = await openEdit("job-15")

    await chooseOption(
      within(damageSection(dialog)).getByRole("combobox", { name: "普通攻擊" }),
      "物理",
    )
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    const fighter = jobs.find((job) => job.id === "job-15")!
    expect(lastPut(calls).damage).toEqual({ ...fighter.damage, normalAttack: "Physical" })
  })

  // 規格 admin-console「A side without damage cannot be chosen」：存檔被拒時，普通攻擊旁顯示檢查失敗
  it("JobForm_ShowsTheRefusedNormalAttack", async () => {
    const calls = renderJobs({
      "PUT /admin/content/jobs/job-15": respond(400, {
        field: "damage.normalAttack",
        message: "指到的面權重不能全是 0",
      }),
    })
    const dialog = await openEdit("job-15")

    await setDamage(dialog, "魔法傷害 智力", "0")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).damage).toMatchObject({
      magicWeights: { strength: 0, intelligence: 0, agility: 0, spirit: 0 },
      normalAttack: "Both",
    })
    const choice = within(damageSection(dialog)).getByRole("combobox", { name: "普通攻擊" })
    await waitFor(() =>
      expect(choice.closest(".ant-form-item")).toHaveTextContent("指到的面權重不能全是 0"),
    )
  })

  // 規格「The two sides are independent」；也沒有加乘欄位
  it("JobForm_SavesIndependentSides", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")

    await setDamage(dialog, "物理傷害 敏捷", "0.4")
    await setDamage(dialog, "魔法傷害 敏捷", "0")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).damage.physicalWeights.agility).toBe(0.4)
    expect(lastPut(calls).damage.magicWeights.agility).toBe(0)
    expect(within(damageSection(dialog)).queryByLabelText(/加乘/)).not.toBeInTheDocument()
  })

  it("edits the starting HP and SP of a first-tier job only", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")
    const health = within(dialog).getByLabelText("起始 HP")

    await userEvent.clear(health)
    await userEvent.type(health, "380")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).startingHealthPoints).toBe(380)
  })

  it("hides the starting HP and SP of a higher-tier job", async () => {
    renderJobs()
    const dialog = await openEdit("job-10")

    expect(within(dialog).queryByLabelText("起始 HP")).not.toBeInTheDocument()
    expect(within(dialog).queryByLabelText("起始 SP")).not.toBeInTheDocument()
  })

  it("chooses a parent job and adds a stat requirement", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-10")

    await chooseOption(within(dialog).getByRole("combobox", { name: "上級職業" }), "術士")
    await userEvent.click(within(dialog).getByRole("button", { name: "新增能力需求" }))
    await chooseOption(within(dialog).getByRole("combobox", { name: "能力 1" }), "敏捷")
    await userEvent.type(within(dialog).getByLabelText("能力需求 1"), "5")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)?.parentJobId).toBe("job-7"))
    expect(lastPut(calls).statRequirements).toEqual([{ stat: "Agility", minimum: 5 }])
  })

  it("sends null when the parent job is cleared", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-10")

    await chooseOption(within(dialog).getByRole("combobox", { name: "上級職業" }), "無")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).parentJobId).toBeNull()
  })

  const addBonus = async (
    dialog: HTMLElement,
    row: number,
    target: string,
    kind: string,
    value: string,
  ) => {
    const bonuses = await listFields(dialog, "職業補正")
    await userEvent.click(bonuses.getByRole("button", { name: "新增補正" }))
    await chooseOption(await bonuses.findByRole("combobox", { name: `補正對象 ${row}` }), target)
    await chooseOption(await bonuses.findByRole("combobox", { name: `補正方式 ${row}` }), kind)
    const input = await bonuses.findByLabelText(`補正值 ${row}`)
    await userEvent.clear(input)
    await userEvent.type(input, value)
  }

  // 規格「Add a bonus and save」
  it("JobForm_AddsABonus", async () => {
    const { dialog, calls } = await openJobForm("job-6")

    await addBonus(dialog, 1, "力量", "百分比", "10")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).bonuses).toEqual([{ target: "Strength", kind: "Percent", value: 10 }])
  })

  // 規格「Duplicate target is refused」：不送出，標出第二列
  it("JobForm_RefusesADuplicateTarget", async () => {
    const { dialog, calls } = await openJobForm("job-6")

    await addBonus(dialog, 1, "力量", "百分比", "10")
    await addBonus(dialog, 2, "力量", "固定值", "5")
    await saveJob(dialog)

    expect(await within(dialog).findByText("第 2 列的對象重複")).toBeInTheDocument()
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
  })

  it("JobForm_RefusesAZeroValueAndAPercentBelowMinusHundred", async () => {
    const { dialog, calls } = await openJobForm("job-6")

    await addBonus(dialog, 1, "力量", "固定值", "0")
    await addBonus(dialog, 2, "迴避", "百分比", "-101")
    await saveJob(dialog)

    expect(await within(dialog).findByText("第 1 列的值不能是 0")).toBeInTheDocument()
    expect(await within(dialog).findByText("第 2 列的百分比不能低於 -100")).toBeInTheDocument()
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
  })

  // 規格 Example「bonuses survive a round trip」
  it("JobForm_KeepsTheBonusesWhenSavedUnchanged", async () => {
    const { dialog, calls } = await openJobForm("job-7")

    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).bonuses).toEqual([
      { target: "Intelligence", kind: "Percent", value: 15 },
      { target: "Spirit", kind: "Percent", value: -10 },
    ])
  })

  // 規格「Edit a job's proficiency requirements」：劍士加一列術士 Lv 2
  it("JobForm_SavesProficiencyRequirements", async () => {
    const { dialog, calls } = await openJobForm("job-10")

    const requirements = await listFields(dialog, "轉職條件")
    await userEvent.click(requirements.getByRole("button", { name: "新增轉職條件" }))
    await chooseOption(await requirements.findByRole("combobox", { name: "條件職業 2" }), "術士")
    await chooseOption(await requirements.findByRole("combobox", { name: "條件等級 2" }), "Lv 2")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).proficiencyRequirements).toEqual([
      { jobId: "job-6", level: 3 },
      { jobId: "job-7", level: 2 },
    ])
  })

  // 規格「Edit a job's level costs」：戰士 Lv 1 改 3,000，其他四級不變
  it("JobForm_SavesLevelCosts", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")
    const firstLevel = within(dialog).getByLabelText("Lv 1")

    await userEvent.clear(firstLevel)
    await userEvent.type(firstLevel, "3000")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).proficiencyLevelCosts).toEqual([3000, 6000, 9000, 13000, 18000])
  })

  const strengthTen = (level: number) => ({ level, target: "Strength", kind: "Flat", value: 10 })

  // 規格 admin-console「Saving level bonuses」：Lv 3 那一列改成敏捷、百分比、1.5，其他列不變
  it("JobForm_SavesLevelBonuses", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")

    await chooseOption(within(dialog).getByRole("combobox", { name: "等級獎勵對象 3" }), "敏捷")
    await chooseOption(within(dialog).getByRole("combobox", { name: "等級獎勵方式 3" }), "百分比")
    const value = within(dialog).getByRole("spinbutton", { name: "等級獎勵值 3" })
    await userEvent.clear(value)
    await userEvent.type(value, "1.5")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).proficiencyLevelBonuses).toEqual([
      strengthTen(1),
      strengthTen(2),
      { level: 3, target: "Agility", kind: "Percent", value: 1.5 },
      strengthTen(4),
      strengthTen(5),
    ])
  })

  // 值的格式：百分比最多一位小數、固定值是整數；補正與熟練度獎勵同一套
  it.each([
    ["百分比", "1.25", "補正值最多寫到小數一位"],
    ["固定值", "1.5", "第 1 列的固定值必須是整數"],
  ])("JobForm_RejectsAValueWithTooManyDecimals %s %s", async (kind, value, message) => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")

    await addBonus(dialog, 1, "力量", kind, value)
    await saveJob(dialog)

    expect(await within(dialog).findByText(message)).toBeInTheDocument()
    expect(lastPut(calls)).toBeUndefined()
  })

  // 「A refusal from the API for either field SHALL be shown at that field」：缺等級的錯誤沒有指哪一列，標在清單底下
  it("JobForm_ShowsAMissingLevelAtTheLevelBonuses", async () => {
    const message = "等級獎勵必須每個等級都有，缺 Lv 5"
    renderJobs({
      "PUT /admin/content/jobs/job-6": respond(400, { field: "proficiencyLevelBonuses", message }),
    })
    const dialog = await openEdit("job-6")

    await userEvent.click(within(dialog).getByRole("button", { name: "刪除等級獎勵 5" }))
    await saveJob(dialog)

    const add = within(dialog).getByRole("button", { name: "新增熟練度獎勵" })
    await waitFor(() => expect(add.closest(".ant-form-item")).toHaveTextContent(message))
  })

  // 規格 admin-console「Adding a second bonus to a level」：新增一列 Lv 5 智力 +2%，送出六筆、最後兩筆是 Lv 5
  it("JobForm_AddsASecondBonusToALevel", async () => {
    const { dialog, calls } = await openJobForm("job-6")
    const bonuses = await listFields(dialog, "熟練度獎勵")

    await userEvent.click(bonuses.getByRole("button", { name: "新增熟練度獎勵" }))
    await chooseOption(await bonuses.findByRole("combobox", { name: "等級獎勵等級 6" }), "Lv 5")
    await chooseOption(bonuses.getByRole("combobox", { name: "等級獎勵對象 6" }), "智力")
    await chooseOption(bonuses.getByRole("combobox", { name: "等級獎勵方式 6" }), "百分比")
    await userEvent.type(bonuses.getByRole("spinbutton", { name: "等級獎勵值 6" }), "2")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).proficiencyLevelBonuses).toEqual([
      ...[1, 2, 3, 4, 5].map(strengthTen),
      { level: 5, target: "Intelligence", kind: "Percent", value: 2 },
    ])
  })

  // 同一條需求「in ascending order of level」：把第一列改成 Lv 5 再存，照等級排；刪掉的列不送
  it("JobForm_SavesLevelBonusesInOrderOfLevel", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")

    await userEvent.click(within(dialog).getByRole("button", { name: "刪除等級獎勵 5" }))
    await chooseOption(within(dialog).getByRole("combobox", { name: "等級獎勵等級 1" }), "Lv 5")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).proficiencyLevelBonuses).toEqual([2, 3, 4, 5].map(strengthTen))
  })

  // 規格 admin-console「Clearing the mastery skill」：選「無」存成 null；選單列出內容裡的技能名稱
  it("JobForm_ClearsTheMasterySkill", async () => {
    const calls = renderJobs({
      "GET /admin/content/jobs": [jobDto({ masterySkillId: "skill-2" })],
    })
    const dialog = await openEdit("job-6")
    const mastery = within(dialog).getByRole("combobox", { name: "奧義" })

    await userEvent.click(mastery)
    await waitFor(() => expect(visibleOptions()).toEqual(["無", "爆氣", "鐵壁", "連擊"]))
    await userEvent.click(await findOption("無"))
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).masterySkillId).toBeNull()
  })

  // API 拒絕時，錯誤顯示在對應的欄位底下
  it.each([
    ["masterySkillId", "奧義 skill-2 不能列在 job-skills", "奧義"],
    ["proficiencyLevelBonuses[1]", "等級獎勵第 2 筆的值不能是 0", "等級獎勵值 2"],
  ])("JobForm_ShowsTheRefusalOf %s At The Field", async (field, message, label) => {
    renderJobs({
      "PUT /admin/content/jobs/job-6": respond(400, { field, message }),
    })
    const dialog = await openEdit("job-6")

    await saveJob(dialog)

    const input = within(dialog).getByLabelText(label)
    await waitFor(() => expect(input.closest(".ant-form-item")).toHaveTextContent(message))
  })

  // ── 戰鬥能力權重與暴擊傷害（規格 admin-console「The job form edits combat weights」）──
  const weightSection = (dialog: HTMLElement) =>
    within(dialog).getByRole("region", { name: "戰鬥能力" })

  const setWeight = async (dialog: HTMLElement, label: string, value: string) => {
    const input = within(weightSection(dialog)).getByLabelText(label)
    await userEvent.clear(input)
    await userEvent.type(input, value)
  }

  // Scenario「Editing a weight」：命中改成力量 0.3＋敏捷 0.7，其他權重不變；護甲不能用的能力停用
  it("JobForm_EditsCombatWeights", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")
    expect(within(weightSection(dialog)).getByLabelText("物理護甲 智力")).toBeDisabled()
    expect(within(weightSection(dialog)).getByLabelText("魔法護甲 敏捷")).toBeDisabled()

    await setWeight(dialog, "命中 力量", "0.3")
    await setWeight(dialog, "命中 敏捷", "0.7")
    await setWeight(dialog, "物理暴擊傷害", "170")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).combatWeights).toEqual({
      ...jobDto().combatWeights,
      hit: { strength: 0.3, intelligence: 0, agility: 0.7, spirit: 0 },
    })
    expect(lastPut(calls).criticalDamage).toEqual({ physical: 170, magic: 130 })
  })

  // Scenario「A new job starts with the default weights」：物理暴擊抵抗只有力量 1、魔法暴擊只有智力 1
  it("JobForm_NewJobStartsWithTheDefaultWeights", async () => {
    renderJobs()
    await screen.findByRole("row", { name: /job-6\b/ })
    await userEvent.click(screen.getByRole("button", { name: "新增" }))
    const dialog = await screen.findByRole("dialog")

    const valuesOf = (row: string) =>
      ["力量", "智力", "敏捷", "精神"].map(
        (stat) =>
          (within(weightSection(dialog)).getByLabelText(`${row} ${stat}`) as HTMLInputElement)
            .value,
      )
    expect(valuesOf("物理暴擊抵抗")).toEqual(["1.00", "0.00", "0.00", "0.00"])
    expect(valuesOf("魔法暴擊")).toEqual(["0.00", "1.00", "0.00", "0.00"])
  })

  // Scenario「A new job cannot be saved without base armor」：新職業的預設權重沒有護甲，API 拒絕後標在物理護甲
  it("JobForm_NewJobWithoutBaseArmorShowsTheRefusal", async () => {
    const calls = renderJobs({
      "POST /admin/content/jobs": respond(400, {
        field: "combatWeights.physicalArmor",
        message: "physicalArmor 至少要有一個權重大於 0",
      }),
    })
    await screen.findByRole("row", { name: /job-6\b/ })
    await userEvent.click(screen.getByRole("button", { name: "新增" }))
    const dialog = await screen.findByRole("dialog")
    await userEvent.type(within(dialog).getByLabelText("id"), "job-99")
    await userEvent.type(within(dialog).getByLabelText("名稱"), "新職業")
    await userEvent.type(within(dialog).getByLabelText("起始 HP"), "300")
    await userEvent.type(within(dialog).getByLabelText("起始 SP"), "50")
    for (const row of [1, 2, 3, 4, 5]) {
      const value = within(dialog).getByLabelText(`等級獎勵值 ${row}`)
      await userEvent.clear(value)
      await userEvent.type(value, "5")
    }
    await saveJob(dialog)

    await waitFor(() => expect(calls.some((call) => call.method === "POST")).toBe(true))
    const posted = calls.find((call) => call.method === "POST")?.body as JobDto
    expect(posted.combatWeights.physicalArmor).toEqual({
      strength: 0,
      intelligence: 0,
      agility: 0,
      spirit: 0,
    })
    expect(posted.combatWeights.hit).toEqual({
      strength: 0,
      intelligence: 0,
      agility: 1,
      spirit: 0,
    })
    expect(posted.combatWeights.magicResistance).toEqual({
      strength: 0,
      intelligence: 0,
      agility: 0,
      spirit: 1,
    })
    expect(posted.criticalDamage).toEqual({ physical: 150, magic: 130 })
    const input = within(weightSection(dialog)).getByLabelText("物理護甲 力量")
    await waitFor(() =>
      expect(input.closest(".ant-form-item")).toHaveTextContent("至少要有一個權重大於 0"),
    )
  })

  // 持續傷害只接受百分比：選了就把方式固定成百分比（熟練度獎勵的列，原本是固定值）
  it("JobForm_DamageOverTimeTargetFixesTheKindToPercent", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")

    await chooseOption(within(dialog).getByRole("combobox", { name: "等級獎勵對象 5" }), "持續傷害")
    expect(within(dialog).getByRole("combobox", { name: "等級獎勵方式 5" })).toBeDisabled()
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).proficiencyLevelBonuses.at(-1)).toEqual({
      level: 5,
      target: "DamageOverTime",
      kind: "Percent",
      value: 10,
    })
  })

  // 暴擊傷害只接受固定值：選了就把方式固定成固定值
  it("JobForm_CriticalDamageTargetFixesTheKindToFlat", async () => {
    const calls = renderJobs()
    const dialog = await openEdit("job-6")

    await userEvent.click(within(dialog).getByRole("button", { name: "新增補正" }))
    await chooseOption(within(dialog).getByRole("combobox", { name: "補正對象 1" }), "物理暴擊傷害")
    expect(within(dialog).getByRole("combobox", { name: "補正方式 1" })).toBeDisabled()
    const value = within(dialog).getByLabelText("補正值 1")
    await userEvent.type(value, "10")
    await saveJob(dialog)

    await waitFor(() => expect(lastPut(calls)).toBeDefined())
    expect(lastPut(calls).bonuses).toEqual([
      { target: "PhysicalCriticalDamage", kind: "Flat", value: 10 },
    ])
  })

  it("JobForm_HasNoUnlockLevelOrRequiredProficiencyInput", async () => {
    renderJobs()
    const dialog = await openEdit("job-10")

    expect(within(dialog).queryByLabelText("解鎖等級")).not.toBeInTheDocument()
    expect(within(dialog).queryByLabelText("所需熟練度")).not.toBeInTheDocument()
    expect(within(dialog).getAllByRole("combobox", { name: /^條件職業/ })).toHaveLength(1)
  })

  it("JobList_SummarisesTheProficiencyRequirements", async () => {
    renderJobs()
    const berserker = await screen.findByRole("row", { name: /job-10/ })
    const header = screen.getByRole("columnheader", { name: "轉職條件" })
    const column = [...header.parentElement!.children].indexOf(header)

    expect(within(berserker).getAllByRole("cell")[column]).toHaveTextContent("戰士 Lv 3")
    expect(screen.queryByRole("columnheader", { name: "解鎖等級" })).not.toBeInTheDocument()
  })

  it("JobList_ShowsHowManyBonusesEachJobHas", async () => {
    renderJobs()
    const sorcerer = await screen.findByRole("row", { name: /job-7/ })
    const header = screen.getByRole("columnheader", { name: "補正" })
    const column = [...header.parentElement!.children].indexOf(header)

    expect(within(sorcerer).getAllByRole("cell")[column]).toHaveTextContent("2")
  })
})
