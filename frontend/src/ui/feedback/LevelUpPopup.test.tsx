import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { LevelUpReport } from "../../game/battleEvents"
import { LevelUpPopup } from "./LevelUpPopup"

const report: LevelUpReport = {
  levelBefore: 9,
  levelAfter: 12,
  growth: { strength: 6, intelligence: 1, agility: 4, spirit: 2 },
  maxHealthPointsGrowth: 126,
  maxManaPointsGrowth: 18,
  jobId: "job-6",
  jobName: "戰士",
  proficiency: 1200,
  proficiencyLevelBefore: 1,
  proficiencyLevelAfter: 2,
  masterySkillName: null,
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 level-up-popup「Three levels that cross a proficiency level」
test("ShowsTheLevelsGrowthAndProficiency", () => {
  render(<LevelUpPopup report={report} onClose={vi.fn()} />)

  const popup = within(screen.getByRole("dialog", { name: "升級" }))
  expect(popup.getByRole("heading", { level: 3 })).toHaveTextContent("升級")
  expect(popup.getByLabelText("Lv 9 → 12")).toBeInTheDocument()
  for (const [label, value] of [
    ["力量", "+6"],
    ["智力", "+1"],
    ["敏捷", "+4"],
    ["精神", "+2"],
    ["HP 上限", "+126"],
    ["SP 上限", "+18"],
  ])
    expect(popup.getByText(label).parentElement).toHaveTextContent(`${label}${value}`)
  expect(popup.getByText("戰士熟練度")).toBeInTheDocument()
  expect(popup.getByText("獲得").parentElement).toHaveTextContent("獲得+1,200")
  expect(popup.getByText("等級").parentElement).toHaveTextContent("等級Lv 1 → Lv 2")
  expect(popup.queryByText("習得奧義")).not.toBeInTheDocument()
})

// 規格例子「proficiency section」的練滿那一列
test("ShowsTheMasterySkill", () => {
  render(
    <LevelUpPopup
      report={{
        ...report,
        proficiency: 400,
        proficiencyLevelBefore: 4,
        proficiencyLevelAfter: 5,
        masterySkillName: "不屈",
      }}
      onClose={vi.fn()}
    />,
  )

  const popup = within(screen.getByRole("dialog", { name: "升級" }))
  expect(popup.getByText("等級").parentElement).toHaveTextContent("等級Lv 4 → Max")
  expect(popup.getByText("習得奧義").parentElement).toHaveTextContent("習得奧義不屈")
})

// 這次加 0：整段不出
test("NoProficiencyHasNoSection", () => {
  render(
    <LevelUpPopup
      report={{ ...report, proficiency: 0, proficiencyLevelBefore: 5, proficiencyLevelAfter: 5 }}
      onClose={vi.fn()}
    />,
  )

  expect(screen.getByRole("dialog", { name: "升級" })).not.toHaveTextContent("熟練度")
})

// 規格「Confirm」
test("ConfirmCloses", async () => {
  const onClose = vi.fn()
  render(<LevelUpPopup report={report} onClose={onClose} />)

  fireEvent.click(screen.getByRole("button", { name: "確定" }))
  await act(async () => {
    await vi.runAllTimersAsync()
  })

  expect(onClose).toHaveBeenCalledTimes(1)
})
