import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, it, vi } from "vitest"
import { respond } from "../../test/fetchMock"
import { openSkillEdit, renderSkillPage } from "../../test/skillTestPage"
import { skills } from "../skills/testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const message = "skills.json 無法轉換成紀錄（$[0].element）"
const invalidDraft = respond(409, { reason: "invalidDraft", error: message, changedFiles: [] })

it("shows the draft error when the list cannot be read", async () => {
  renderSkillPage(invalidDraft)

  expect(await screen.findByText(message)).toBeInTheDocument()
  expect(screen.queryByText(/失敗：409/)).not.toBeInTheDocument()
})

it("shows the draft error when a save is refused", async () => {
  renderSkillPage(skills, { "PUT /admin/content/skills/skill-1": invalidDraft })
  const dialog = await openSkillEdit()

  await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

  expect(await within(dialog).findByText(message)).toBeInTheDocument()
})
