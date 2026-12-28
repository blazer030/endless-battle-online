import { describe, expect, it } from "vitest"
import type { LearnableSkill, SkillJob, SkillOverviewVo, SkillSlot } from "./skillOverview"
import {
  changedSlots,
  changeSkillFilter,
  openSkillPage,
  placeSkill,
  showSkillSlot,
  skillJobList,
  skillPageView,
} from "./skillPage"
import { draftsFrom, toSlotCommands } from "./skills"

const skill = (
  id: string,
  name: string,
  role: "攻擊" | "輔助",
  overrides: Partial<LearnableSkill> = {},
): LearnableSkill => ({
  id,
  name,
  slotType: "Active",
  timing: "BeforeAttack",
  description: "",
  icon: null,
  level: 1,
  maxLevel: 5,
  rows: [
    { kind: "Role", text: role },
    { kind: "Effect", text: "效果" },
  ],
  prerequisite: null,
  next: null,
  mastery: false,
  ...overrides,
})
const passive = (id: string, name: string, overrides: Partial<LearnableSkill> = {}) =>
  skill(id, name, "輔助", { slotType: "Passive", ...overrides })

const job = (jobId: string, jobName: string, tier: number, skills: LearnableSkill[]): SkillJob => ({
  jobId,
  jobName,
  tier,
  current: jobId === "warrior",
  skills,
})

const warrior = job("warrior", "戰士", 1, [
  skill("slash", "重斬", "攻擊", { level: 2 }),
  skill("shout", "戰吼", "輔助"),
  skill("unlearned", "未學", "攻擊", { level: 0 }),
  passive("wall", "鐵壁"),
  passive("unbowed", "不屈", { mastery: true, maxLevel: 1 }),
])
const thief = job("thief", "盜賊", 2, [skill("combo", "連擊", "攻擊"), passive("spirit", "鬥志")])

const overview = (
  slots: SkillSlot[] = [],
  jobs: SkillJob[] = [warrior, thief],
): SkillOverviewVo => ({ jobId: "warrior", jobs, skills: [], slots })

describe("placeSkill", () => {
  const placed = (slots: SkillSlot[], slot: 1 | 2 | 3 | 4 | 5, skillId: string) =>
    toSlotCommands(placeSkill(draftsFrom(overview(slots)), slot, skillId))

  it.each([
    [
      "replaces the skill in the slot",
      [{ slot: 1, skillId: "slash" }],
      1,
      "combo",
      [{ slot: 1, skillId: "combo" }],
    ],
    [
      "swaps with the skill's old slot",
      [
        { slot: 1, skillId: "slash" },
        { slot: 3, skillId: "combo" },
      ],
      1,
      "combo",
      [
        { slot: 1, skillId: "combo" },
        { slot: 3, skillId: "slash" },
      ],
    ],
    [
      "swaps passive slots too",
      [
        { slot: 4, skillId: "wall" },
        { slot: 5, skillId: "spirit" },
      ],
      4,
      "spirit",
      [
        { slot: 4, skillId: "spirit" },
        { slot: 5, skillId: "wall" },
      ],
    ],
    [
      "moves into an empty slot",
      [{ slot: 3, skillId: "combo" }],
      2,
      "combo",
      [{ slot: 2, skillId: "combo" }],
    ],
    ["fills an empty slot", [], 2, "combo", [{ slot: 2, skillId: "combo" }]],
  ] as const)("%s", (_, slots, slot, skillId, result) => {
    expect(placed([...slots], slot, skillId)).toEqual(result)
  })
})

describe("changedSlots", () => {
  it("lists the slots whose skill is new", () => {
    const before = draftsFrom(
      overview([
        { slot: 1, skillId: "slash" },
        { slot: 3, skillId: "combo" },
      ]),
    )

    expect(changedSlots(before, placeSkill(before, 1, "combo"))).toEqual([1, 3])
    expect(changedSlots(before, placeSkill(before, 2, "combo"))).toEqual([2, 3])
  })
})

describe("skillPageView", () => {
  const slots = [
    { slot: 1, skillId: "shield" },
    { slot: 3, skillId: "combo" },
  ]
  const withShield = [
    { ...warrior, skills: [skill("shield", "盾擊", "攻擊"), ...warrior.skills] },
    thief,
  ]
  const loaded = overview(slots, withShield)
  const names = (state = openSkillPage(1), from = loaded) =>
    skillPageView(from, state).groups.map(({ heading, cards }) => [
      heading,
      ...cards.map(({ name }) => name),
    ])

  it("shows the slot's skill and the other learned skills grouped by job", () => {
    const view = skillPageView(loaded, openSkillPage(1))

    expect(view.current).toMatchObject({ name: "盾擊", role: "攻擊", level: "Lv 1 / 5" })
    expect(view.groups).toEqual([
      {
        jobId: "warrior",
        heading: "戰士",
        cards: [
          expect.objectContaining({
            skillId: "slash",
            role: "攻擊",
            where: null,
            level: "Lv 2 / 5",
            frame: "Active",
          }),
          expect.objectContaining({ skillId: "shout", role: "輔助" }),
        ],
      },
      {
        jobId: "thief",
        heading: "盜賊",
        cards: [expect.objectContaining({ skillId: "combo", where: "欄位 3" })],
      },
    ])
    expect(view.emptyText).toBeNull()
  })

  it("filters by type and job without touching the slot's skill", () => {
    const support = changeSkillFilter(openSkillPage(1), { type: "輔助" })
    expect(names(support)).toEqual([["戰士", "戰吼"]])

    const supportOfThief = changeSkillFilter(support, { jobId: "thief" })
    const view = skillPageView(loaded, supportOfThief)
    expect(view.groups).toEqual([])
    expect(view.emptyText).toBe("沒有符合的技能")
    expect(view.current?.name).toBe("盾擊")
    expect(view.jobName).toBe("盜賊")
  })

  it("leaves the job heading out while one job is chosen", () => {
    expect(names(changeSkillFilter(openSkillPage(1), { jobId: "warrior" }))).toEqual([
      [null, "重斬", "戰吼"],
    ])
  })

  it("keeps the filters when the slot changes and resets them on opening", () => {
    const chosen = changeSkillFilter(openSkillPage(1), { jobId: "warrior" })

    expect(names(showSkillSlot(chosen, 2))).toEqual([[null, "盾擊", "重斬", "戰吼"]])
    expect(names(openSkillPage(2))).toHaveLength(2)
  })

  it("does not apply the type to a passive slot", () => {
    const attack = changeSkillFilter(openSkillPage(1), { type: "攻擊" })
    const view = skillPageView(loaded, showSkillSlot(attack, 4))

    expect(view.typed).toBe(false)
    expect(view.groups.flatMap(({ cards }) => cards.map(({ role }) => role))).toEqual([
      "被動",
      "被動",
      "被動",
    ])
    expect(skillPageView(loaded, showSkillSlot(attack, 1)).type).toBe("攻擊")
  })

  it("writes 奧義 in place of the level and keeps it last in its job", () => {
    const cards = skillPageView(loaded, openSkillPage(4)).groups[0].cards

    expect(cards.map(({ level, frame }) => [level, frame])).toEqual([
      ["Lv 1 / 5", "Passive"],
      ["奧義", "mastery"],
    ])
  })

  it.each([
    [1, [], [], "還沒有學過主動技能"],
    [4, [], [], "還沒有學過被動技能"],
    [
      1,
      [{ slot: 1, skillId: "slash" }],
      [job("warrior", "戰士", 1, [warrior.skills[0]])],
      "沒有其他學過的主動技能",
    ],
    [
      4,
      [{ slot: 4, skillId: "wall" }],
      [job("warrior", "戰士", 1, [warrior.skills[3]])],
      "沒有其他學過的被動技能",
    ],
  ] as const)("slot %i with nothing to offer reads %4$s", (slot, taken, jobs, text) => {
    const view = skillPageView(overview([...taken], [...jobs]), openSkillPage(slot))

    expect(view.emptyText).toBe(text)
  })

  // 沒有職業教的技能不在 jobs 裡：照樣是這一格的技能，摘要當成一條效果
  it("shows a slotted skill no job lists", () => {
    const view = skillPageView(
      {
        ...overview([{ slot: 1, skillId: "gift" }]),
        skills: [
          {
            id: "gift",
            name: "贈禮",
            slotType: "Active",
            timing: "BeforeAttack",
            description: "",
            icon: null,
            level: 1,
            maxLevel: 3,
            summary: "造成傷害",
            taughtByCurrentJob: false,
            prerequisite: null,
            next: null,
          },
        ],
      },
      openSkillPage(1),
    )

    expect(view.current).toMatchObject({ name: "贈禮", role: "主動", level: "Lv 1 / 3" })
    expect(view.current?.information.effects).toHaveLength(1)
  })
})

describe("skillJobList", () => {
  it("lists the jobs with a candidate for the slot, tier by tier", () => {
    const list = skillJobList(overview(), openSkillPage(1), null)

    expect(list.tier).toBe(1)
    expect(list.tabs.map(({ empty }) => empty)).toEqual([false, false, true, true, true])
    expect(list.rows).toEqual([
      { jobId: "warrior", name: "戰士", caption: "重斬、戰吼", selected: false },
    ])
    expect(skillJobList(overview(), openSkillPage(1), 2).rows).toEqual([
      { jobId: "thief", name: "盜賊", caption: "連擊", selected: false },
    ])
  })

  it("opens on the chosen job's tier", () => {
    const chosen = changeSkillFilter(openSkillPage(1), { jobId: "thief" })

    expect(skillJobList(overview(), chosen, null)).toMatchObject({
      tier: 2,
      rows: [{ jobId: "thief", selected: true }],
    })
  })

  it("leaves out a job whose only skill is already in the slot", () => {
    const list = skillJobList(overview([{ slot: 1, skillId: "combo" }]), openSkillPage(1), null)

    expect(list.tabs[1].empty).toBe(true)
  })
})
