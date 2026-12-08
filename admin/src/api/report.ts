import type { components } from "./schema"
import { AdminApiError, request } from "./request"

export type BalanceReport = components["schemas"]["BalanceReport"]
export type BalanceSkillLevel = components["schemas"]["BalanceSkillLevel"]
export type ReportSource = components["schemas"]["ReportSource"]

// 草稿不存在或沒有通過檢查時，回傳原因而不是報告
export type ReportOutcome = { report: BalanceReport } | { missing: true } | { error: string }

// statProfile 是報告 assumptions.statProfiles 裡的代碼
export async function fetchReport(
  source: ReportSource,
  skillLevel: BalanceSkillLevel,
  statProfile: string,
): Promise<ReportOutcome> {
  try {
    return {
      report: await request<BalanceReport>("/admin/reports", {
        method: "POST",
        body: JSON.stringify({ source, skillLevel, statProfile }),
      }),
    }
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 404) {
      return { missing: true }
    }
    if (error instanceof AdminApiError && error.status === 409) {
      return { error: refusalMessage(error.body) }
    }
    throw error
  }
}

export type ReportBaseline = components["schemas"]["ReportBaseline"]
type BaselineSaved = components["schemas"]["BaselineSaved"]

// 沒存過基準、或基準裡沒有這一種分配方式時回傳 missing，不當成錯誤
export type BaselineOutcome = { baseline: ReportBaseline } | { missing: true }

export async function fetchBaseline(
  skillLevel: BalanceSkillLevel,
  statProfile: string,
): Promise<BaselineOutcome> {
  const query = new URLSearchParams({ skillLevel, statProfile })
  try {
    return {
      baseline: await request<ReportBaseline>(`/admin/reports/baseline?${query.toString()}`),
    }
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 404) {
      return { missing: true }
    }
    throw error
  }
}

// 把正式內容的報告存成基準，回傳存檔時間
export async function saveBaseline(): Promise<string> {
  const saved = await request<BaselineSaved>("/admin/reports/baseline", { method: "PUT" })
  return saved.savedAt
}

function refusalMessage(body: unknown): string {
  return typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string"
    ? body.error
    : "草稿沒有通過檢查"
}

export type JobAbilities = components["schemas"]["JobAbilitiesResponse"]

export type BaseStatInputs = {
  strength: number
  intelligence: number
  agility: number
  spirit: number
}

// 同一份自己的能力在每個職業下的數值與帳目，照內容順序
export async function fetchJobAbilities(stats: BaseStatInputs): Promise<JobAbilities[]> {
  const query = new URLSearchParams({
    strength: String(stats.strength),
    intelligence: String(stats.intelligence),
    agility: String(stats.agility),
    spirit: String(stats.spirit),
  })
  return request<JobAbilities[]>(`/admin/balance/job-abilities?${query.toString()}`)
}
