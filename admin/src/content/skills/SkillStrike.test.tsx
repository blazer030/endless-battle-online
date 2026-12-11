import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { chooseOption } from "../../test/antd"
import { respond } from "../../test/fetchMock"
import { lastSkillPut, openSkillEdit, renderSkillPage, saveSkill } from "../../test/skillTestPage"
import type { SkillDto } from "./SkillConverter"
import { skillDto, skillLevel } from "./testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const attackSkill = (levels = [skillLevel(1), skillLevel(2)]) => [
  skillDto({ role: "Attack", maxLevel: levels.length, levels }),
]

const strike: NonNullable<SkillDto["levels"][number]["strike"]> = {
  source: "PhysicalDamage",
  percent: 150,
  hits: 1,
  damageType: "True",
}

// 每一級都掛載著，只顯示目前這一級
const activeLevel = (dialog: HTMLElement) => within(dialog).getByTestId("active-level")

const showLevel = async (dialog: HTMLElement, level: number) => {
  await userEvent.click(within(dialog).getByText(`第 ${level} 級`))
  return activeLevel(dialog)
}

const setNumber = async (level: HTMLElement, label: string, value: string) => {
  const input = within(level).getByLabelText(label)
  await userEvent.clear(input)
  await userEvent.type(input, value)
}

describe("skill level strike", () => {
  // 規格 admin-console「Giving a level a strike」
  it("SkillForm_SavesTheStrikeOfEachLevel", async () => {
    const calls = renderSkillPage(attackSkill())
    const dialog = await openSkillEdit()

    const first = await showLevel(dialog, 1)
    await userEvent.click(within(first).getByRole("switch", { name: "出手" }))
    await setNumber(first, "倍率", "150")
    await setNumber(first, "下數", "1")
    await chooseOption(within(first).getByRole("combobox", { name: "傷害類型" }), "真實")
    const second = await showLevel(dialog, 2)
    await userEvent.click(within(second).getByRole("switch", { name: "出手" }))
    await saveSkill(dialog, calls)

    const levels = lastSkillPut(calls).levels
    expect(levels[0]!.strike).toEqual(strike)
    expect(levels[1]!.strike).toEqual({
      source: "PhysicalDamage",
      percent: 100,
      hits: 1,
      damageType: "Physical",
    })
  })

  // 規格 admin-console「A stat source asks for the judged side」
  it("SkillForm_StatSourceAsksForTheJudgedSide", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strike })]))
    const dialog = await openSkillEdit()
    const level = activeLevel(dialog)
    expect(within(level).queryByRole("combobox", { name: "判定" })).not.toBeInTheDocument()

    await chooseOption(within(level).getByRole("combobox", { name: "來源" }), "精神")
    await chooseOption(within(level).getByRole("combobox", { name: "判定" }), "魔法")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strike).toEqual({
      ...strike,
      source: "Spirit",
      judgedAs: "Magic",
    })
  })

  // 規格 skill-strikes「A level with a strike needs no effect」：開啟出手後可以把效果刪到一個不剩
  it("SkillForm_SavesAStrikeOnlyLevel", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1)]))
    const dialog = await openSkillEdit()
    const level = activeLevel(dialog)

    await userEvent.click(within(level).getByRole("switch", { name: "出手" }))
    await userEvent.click(within(level).getByRole("button", { name: "刪除效果 1" }))
    await saveSkill(dialog, calls)

    const saved = lastSkillPut(calls).levels[0]!
    expect(saved.effects).toEqual([])
    expect(saved.strike).toBeDefined()
  })

  // 倍率不能超過 10000（與載入時相同）：填 10001 不送出
  it("SkillForm_RefusesAPercentOver10000", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strike })]))
    const dialog = await openSkillEdit()

    await setNumber(activeLevel(dialog), "倍率", "10001")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() =>
      expect(
        within(activeLevel(dialog)).getByLabelText("倍率").closest(".ant-form-item"),
      ).toHaveTextContent("倍率不能超過 10000"),
    )
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
  })

  // 倍率必須大於 0：填 0 不送出
  it("SkillForm_RefusesAZeroPercent", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strike })]))
    const dialog = await openSkillEdit()

    await setNumber(activeLevel(dialog), "倍率", "0")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() =>
      expect(
        within(activeLevel(dialog)).getByLabelText("倍率").closest(".ant-form-item"),
      ).toHaveTextContent("倍率必須大於 0"),
    )
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
  })

  it("SkillForm_OffersNoStrikeForASupportSkill", async () => {
    renderSkillPage([skillDto({ role: "Support" })])
    const dialog = await openSkillEdit()

    expect(within(dialog).queryByRole("switch", { name: "出手" })).not.toBeInTheDocument()
  })

  it("SkillForm_SwitchedOffLevelHasNoStrike", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strike })]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(activeLevel(dialog)).getByRole("switch", { name: "出手" }))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]).not.toHaveProperty("strike")
  })

  // 規格 admin-console「A strike on only some levels is refused」：顯示載入時的訊息
  it("SkillForm_ShowsTheRefusedStrike", async () => {
    const message = "技能 skill-1 的出手設定（strike）必須每一級都有或都沒有"
    const calls = renderSkillPage(attackSkill(), {
      "PUT /admin/content/skills/skill-1": respond(400, { field: "levels", message }),
    })
    const dialog = await openSkillEdit()

    await userEvent.click(within(activeLevel(dialog)).getByRole("switch", { name: "出手" }))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[1]).not.toHaveProperty("strike")
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(message))
  })
})
