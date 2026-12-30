import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ConfigProvider } from "antd"
import zhTW from "antd/locale/zh_TW"
import { StrictMode, useState } from "react"
import { expect } from "vitest"
import { mockFetch, type FetchCall } from "../../test/fetchMock"
import { jobs } from "../jobs/testData"
import type { SkillVo } from "./SkillVo"
import type { SkillDto } from "./SkillConverter"
import { SkillFormModal } from "./SkillFormModal"
import { skillRepository } from "./skillRepository"

// 清單與路由由 SkillListPage 測。這裡直接打開實際的編輯表單，讀寫仍走技能 API。
export async function openSkillForm(
  list: readonly SkillDto[],
  routes: Record<string, unknown> = {},
  { strictMode = false, id = list[0]!.id, level = 1 } = {},
) {
  const calls = mockFetch({
    "GET /admin/content/skills": list,
    "GET /admin/content/jobs": jobs,
    "PUT /admin/content/skills/skill-1": { exists: true, valid: true, error: null },
    ...routes,
  })
  const skills = await skillRepository.list()
  const record = skills.find((skill) => skill.id === id)
  if (!record) throw new Error(`沒有技能 ${id}`)
  function Editor({ skills, record }: { skills: SkillVo[]; record: SkillVo }) {
    const [open, setOpen] = useState(true)
    return (
      <SkillFormModal
        skills={skills}
        state={open ? { mode: "edit", record } : null}
        onClose={() => setOpen(false)}
      />
    )
  }

  const editor = (
    <ConfigProvider locale={zhTW} button={{ autoInsertSpace: false }}>
      <QueryClientProvider client={new QueryClient()}>
        <Editor skills={skills} record={record} />
      </QueryClientProvider>
    </ConfigProvider>
  )
  render(strictMode ? <StrictMode>{editor}</StrictMode> : editor)
  const dialog = await screen.findByRole("dialog", { name: `編輯技能：${id}` })
  if (level > 1) {
    await userEvent.click(await within(dialog).findByText(`第 ${level} 級`))
  }
  return { dialog, calls, level: await within(dialog).findByTestId("active-level") }
}

export const lastSkillPut = (calls: FetchCall[]) =>
  calls.filter((call) => call.method === "PUT").at(-1)?.body as SkillDto

export async function saveSkill(dialog: HTMLElement, calls: FetchCall[]) {
  const footer = dialog.querySelector<HTMLElement>(".ant-modal-footer")!
  await userEvent.click(within(footer).getByRole("button", { name: "儲存" }))
  await waitFor(() => expect(lastSkillPut(calls)).toBeDefined())
}
