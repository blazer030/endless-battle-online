import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"
import { comparedSkillInformation, skillInformation } from "../../game/skillInformation"
import type { SkillDetailRow } from "../../game/skillOverview"
import { SkillInformation } from "./SkillInformation"

const row = (kind: SkillDetailRow["kind"], text: string): SkillDetailRow => ({ kind, text })
const effects = (...texts: string[]) => texts.map((text) => row("Effect", text))
const facts = () => screen.getByTestId("skill-facts")
const lines = () => screen.getAllByTestId("skill-effect")
const marked = (element: HTMLElement, tag: "del" | "ins") =>
  [...element.querySelectorAll(tag)].map((mark) => mark.textContent)

test("SkillInformation_ChangedNumbers", () => {
  const heavyStrike = (points: number, percent: number) => [
    row("Trigger", "機率 100%"),
    row("Cost", `SP ${points}`),
    ...effects(`造成 ${percent}% 物理傷害`),
    row("Cooldown", "5 回合"),
  ]

  render(
    <SkillInformation
      information={comparedSkillInformation(heavyStrike(11, 164), heavyStrike(10, 156))}
    />,
  )

  expect(facts()).toHaveTextContent("機率 100%消耗 SP 10 → 11冷卻 5 回合")
  expect(marked(facts(), "del")).toEqual(["10"])
  expect(marked(facts(), "ins")).toEqual(["11"])
  expect(lines()[0]).toHaveTextContent(/^造成 156% → 164% 物理傷害$/)
})

test("SkillInformation_ANewEffect", () => {
  render(
    <SkillInformation
      information={comparedSkillInformation(
        effects("受到的物理傷害 -8%", "HP 低於 30% 時 受到的物理傷害 -8%"),
        effects("受到的物理傷害 -6%"),
      )}
    />,
  )

  expect(screen.queryByTestId("skill-facts")).toBeNull()
  expect(lines()[0]).toHaveTextContent(/^受到的物理傷害 -6% → -8%$/)
  expect(lines()[1]).toHaveTextContent(/^新HP 低於 30% 時 受到的物理傷害 -8%$/)
  expect(marked(lines()[1], "ins")).toEqual(["HP 低於 30% 時 受到的物理傷害 -8%"])
})

test("SkillInformation_ARemovedEffect", () => {
  render(
    <SkillInformation
      information={comparedSkillInformation(
        effects("造成 5 次 51% 物理傷害（視為普通攻擊）"),
        effects("造成 5 次 48% 物理傷害（視為普通攻擊）", "自己命中 -30%，1 回合"),
      )}
    />,
  )

  expect(lines()).toHaveLength(2)
  expect(marked(lines()[1], "del")).toEqual(["自己命中 -30%，1 回合"])
})

test("SkillInformation_ALevelAloneHasNoMarks", () => {
  render(<SkillInformation information={skillInformation(effects("必定命中"))} />)

  expect(lines()[0]).toHaveTextContent(/^必定命中$/)
  expect(marked(lines()[0], "ins")).toEqual([])
})
