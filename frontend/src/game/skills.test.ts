import { describe, expect, it } from "vitest"
import {
  clearSlot,
  draftsFrom,
  equipSkill,
  slotSave,
  slotFailureText,
  jobReasonText,
  setSlot,
  skillRail,
  slotSheet,
  toSlotCommands,
  validateLoadout,
} from "./skills"
import type { SlotDraft, SlotNumber } from "./skills"
import { skillInformation } from "./skillInformation"
import type { LearnableSkill, Skill, SkillOverviewVo } from "./skillOverview"

const skill = (overrides: Partial<Skill>): Skill => ({
  id: "burst",
  name: "爆氣",
  slotType: "Active",
  timing: "BeforeAttack",
  description: "",
  icon: null,
  level: 1,
  maxLevel: 5,
  summary: "機率 40%｜消耗 SP 5｜自己物理傷害 +1%，3 回合",
  taughtByCurrentJob: true,
  prerequisite: null,
  next: null,
  ...overrides,
})

const overview: SkillOverviewVo = {
  jobId: "warrior",
  jobs: [],
  skills: [
    skill({}),
    skill({
      id: "iron-skin",
      name: "硬甲",
      slotType: "Passive",
      summary: "常駐｜自己物理護甲 +1%",
    }),
    skill({
      id: "heal",
      name: "治癒",
      summary: "HP 低於 50%｜消耗 SP 5｜回復 HP 智力×100%，1 回合｜冷卻 4 回合",
    }),
    skill({
      id: "combo",
      name: "連擊",
      level: 3,
      summary: "機率 60%｜消耗 SP 11｜物理連擊 4 次，3 回合",
    }),
    skill({ id: "swift-shadow", name: "急影", slotType: "Passive", summary: "常駐｜自己速度 +1%" }),
    skill({ id: "war-cry", name: "未學", level: 0, summary: null }),
  ],
  slots: [
    { slot: 1, skillId: "burst" },
    { slot: 4, skillId: "iron-skin" },
  ],
}

const drafts = draftsFrom(overview)
const draftOf = (all: SlotDraft[], slot: number) => all.find((draft) => draft.slot === slot)

describe("skills", () => {
  it("draftsFrom_FillsFiveSlotsWithEmptyOnes", () => {
    expect(drafts).toEqual([
      { slot: 1, skillId: "burst" },
      { slot: 2, skillId: null },
      { slot: 3, skillId: null },
      { slot: 4, skillId: "iron-skin" },
      { slot: 5, skillId: null },
    ])
  })

  it("setSlot_AndClearSlot_ChangeOnlyThatSlot", () => {
    const set = setSlot(drafts, 2, "combo")
    expect(draftOf(set, 2)).toEqual({ slot: 2, skillId: "combo" })
    expect(draftOf(set, 1)).toBe(draftOf(drafts, 1))

    const cleared = clearSlot(set, 1)
    expect(draftOf(cleared, 1)).toEqual({ slot: 1, skillId: null })
  })

  it("toSlotCommands_SendsOnlyFilledSlots", () => {
    expect(toSlotCommands(drafts)).toEqual([
      { slot: 1, skillId: "burst" },
      { slot: 4, skillId: "iron-skin" },
    ])
  })

  it("validateLoadout_AcceptsTheServerLoadout", () => {
    expect(validateLoadout(drafts, overview)).toEqual([])
  })

  it("validateLoadout_SkillsOfOtherJobsAreAllowedInBothSlotKinds", () => {
    expect(validateLoadout(setSlot(drafts, 2, "combo"), overview)).toEqual([])
    expect(validateLoadout(setSlot(drafts, 5, "swift-shadow"), overview)).toEqual([])
  })

  it("validateLoadout_ReportsTheBackendCodes", () => {
    const cases: [SlotDraft[], string[]][] = [
      [setSlot(drafts, 2, "burst"), ["DUPLICATE_SKILL"]],
      [setSlot(drafts, 5, "combo"), ["ACTIVE_IN_PASSIVE_SLOT"]],
      [setSlot(drafts, 2, "iron-skin"), ["PASSIVE_IN_ACTIVE_SLOT", "DUPLICATE_SKILL"]],
      [setSlot(drafts, 3, "war-cry"), ["NOT_LEARNED"]],
      [setSlot(drafts, 3, "unknown"), ["NOT_LEARNED"]],
      [[...drafts, { slot: 1, skillId: "combo" }], ["DUPLICATE_SLOT"]],
    ]
    for (const [loadout, reasons] of cases)
      expect(validateLoadout(loadout, overview)).toEqual(reasons)
  })

  it("reasonTexts_TranslateCodesToChinese", () => {
    expect(jobReasonText("SAME_JOB")).toBe("已是目前職業")
    expect(jobReasonText("STAT_TOO_LOW:spirit")).toBe("精神不足")
    expect(slotFailureText(["DUPLICATE_SKILL"])).toBe("同一技能不能裝在兩個欄位")
    expect(slotFailureText(["ACTIVE_IN_PASSIVE_SLOT"])).toBe("被動欄只能放被動技能")
  })
})

const learnable = (overrides: Partial<LearnableSkill>): LearnableSkill => ({
  id: "burst",
  name: "爆氣",
  slotType: "Active",
  timing: "BeforeAttack",
  description: "提升物理傷害",
  icon: null,
  level: 1,
  maxLevel: 5,
  rows: [
    { kind: "Trigger", text: "機率 40%" },
    { kind: "Cost", text: "SP 5" },
    { kind: "Effect", text: "物理傷害 +1%" },
  ],
  prerequisite: null,
  next: null,
  mastery: false,
  ...overrides,
})

const railOverview = (slots: { slot: number; skillId: string }[]): SkillOverviewVo => ({
  ...overview,
  skills: [
    skill({ id: "burst", name: "爆氣", level: 3, summary: "發動率 30%" }),
    skill({ id: "ruin", name: "破滅一擊", level: 2, summary: "發動率 20%" }),
    skill({ id: "thirst", name: "嗜血", level: 1, summary: "發動率 10%" }),
    skill({ id: "thunder", name: "正義火雷", slotType: "Passive", summary: "常駐" }),
  ],
  slots,
  jobs: [
    {
      jobId: "job-1",
      jobName: "戰士",
      tier: 1,
      current: false,
      skills: [
        learnable({ id: "burst", name: "爆氣", level: 3 }),
        learnable({ id: "ruin", name: "破滅一擊", level: 2, maxLevel: 10 }),
        learnable({ id: "unlearned", name: "未學", level: 0 }),
      ],
    },
    {
      jobId: "job-6",
      jobName: "劍士",
      tier: 2,
      current: true,
      skills: [
        learnable({ id: "thirst", name: "嗜血" }),
        learnable({ id: "thunder", name: "正義火雷", slotType: "Passive", rows: [] }),
      ],
    },
  ],
})

describe("skillRail", () => {
  it("names each slotted seal after its skill and an empty seal 空", () => {
    const rail = skillRail(
      railOverview([
        { slot: 1, skillId: "burst" },
        { slot: 2, skillId: "ruin" },
      ]),
    )

    expect(rail.map((seal) => seal.label)).toEqual(["爆氣", "破滅一擊", "空", "空", "空"])
    expect(rail.map((seal) => seal.iconKey)).toEqual(["burst", "ruin", null, null, null])
  })

  // 規格 adventure-screen「Tooltip shows the skill information」：讀職業底下同一招的數值列
  it("gives a filled seal a tooltip with the name, level and skill information", () => {
    const [first, second] = skillRail(railOverview([{ slot: 1, skillId: "burst" }]))

    expect(first.tooltip).toEqual({
      name: "爆氣",
      level: "Lv 3",
      information: skillInformation(learnable({}).rows ?? []),
    })
    expect(first.mastery).toBe(false)
    expect(second.tooltip).toBeNull()
  })

  // 學過、但沒有職業教的技能不在 jobs 裡：把摘要當成一條效果
  it("falls back to the summary for a skill no job teaches", () => {
    const loaded = { ...railOverview([{ slot: 1, skillId: "burst" }]), jobs: [] }

    expect(skillRail(loaded)[0].tooltip?.information).toEqual(
      skillInformation([{ kind: "Effect", text: "發動率 30%" }]),
    )
  })

  it("leaves every seal blank when the overview cannot be read", () => {
    expect(skillRail(null).map((seal) => [seal.label, seal.tooltip])).toEqual(
      Array.from({ length: 5 }, () => ["", null]),
    )
  })
})

describe("slotSheet", () => {
  const loaded = railOverview([
    { slot: 1, skillId: "burst" },
    { slot: 2, skillId: "ruin" },
  ])

  it("lists the other learned skills of the slot type grouped by job", () => {
    const sheet = slotSheet(loaded, 1)

    expect(sheet.title).toBe("欄位 1・主動")
    expect(sheet.current?.name).toBe("爆氣")
    expect(sheet.groups).toEqual([
      {
        jobName: "戰士",
        cards: [
          {
            skillId: "ruin",
            iconKey: "ruin",
            name: "破滅一擊",
            level: "Lv 2/10",
            role: null,
            information: skillInformation(learnable({}).rows ?? []),
            where: "欄位 2",
            mastery: false,
          },
        ],
      },
      { jobName: "劍士", cards: [expect.objectContaining({ name: "嗜血", where: null })] },
    ])
    expect(sheet.emptyText).toBeNull()
  })

  // 規格「The role tag on the cards」：被動沒有
  it("tags active skills with their role", () => {
    const role = { kind: "Role" as const, text: "攻擊" }
    const roleIn = (slot: SlotNumber, slotType: "Active" | "Passive") => {
      const [job] = railOverview([]).jobs
      const skills = [learnable({ slotType, rows: [role] })]
      const sheet = slotSheet({ ...railOverview([]), jobs: [{ ...job, skills }] }, slot)
      return sheet.groups[0].cards[0].role
    }

    expect(roleIn(1, "Active")).toBe("攻擊")
    expect(roleIn(4, "Passive")).toBeNull()
  })

  it.each([
    [4, [{ slot: 4, skillId: "thunder" }], "欄位 4・被動", "沒有其他學過的被動技能"],
    [4, [], "欄位 4・被動", null],
    [1, [{ slot: 1, skillId: "burst" }], "欄位 1・主動", null],
  ])("titles slot %i and writes the empty text", (slot, slots, title, emptyText) => {
    const sheet = slotSheet(railOverview(slots), slot as SlotNumber)

    expect([sheet.title, sheet.emptyText]).toEqual([title, emptyText])
  })

  // 規格 skill-learning「Skill overview includes mastered mastery skills」：總覽裡已會的奧義（Lv 1／1）可以裝
  it("SlotSheet_OffersAMasteredMasterySkill", () => {
    const base = railOverview([])
    const withMastery: SkillOverviewVo = {
      ...base,
      jobs: [
        {
          ...base.jobs[0],
          skills: [
            ...base.jobs[0].skills,
            learnable({
              id: "unbowed",
              name: "不屈",
              slotType: "Passive",
              maxLevel: 1,
              mastery: true,
            }),
          ],
        },
        base.jobs[1],
      ],
    }

    const sheet = slotSheet(withMastery, 5)

    // 規格 adventure-screen「Mastery skills in the skill slot sheet and the skill rail」：在所屬職業那組最後、「奧義」章取代等級
    const warriorCards = sheet.groups.find((group) => group.jobName === "戰士")?.cards ?? []
    expect(warriorCards.at(-1)).toEqual(
      expect.objectContaining({ skillId: "unbowed", name: "不屈", level: "奧義", mastery: true }),
    )
    expect(warriorCards.slice(0, -1).every((card) => !card.mastery)).toBe(true)
  })

  // 奧義只在 jobs 裡：存檔前的檢查與技能列都要認得它
  it("SlotSave_AcceptsAMasteredMasterySkill", () => {
    const base = railOverview([])
    const withMastery: SkillOverviewVo = {
      ...base,
      jobs: [
        {
          ...base.jobs[0],
          skills: [
            learnable({
              id: "unbowed",
              name: "不屈",
              slotType: "Passive",
              maxLevel: 1,
              mastery: true,
            }),
          ],
        },
      ],
    }

    expect(slotSave(equipSkill(draftsFrom(withMastery), 5, "unbowed"), withMastery)).toEqual({
      ok: true,
      commands: [{ slot: 5, skillId: "unbowed" }],
    })
    expect(slotSave(equipSkill(draftsFrom(withMastery), 1, "unbowed"), withMastery)).toEqual({
      ok: false,
      reasons: ["PASSIVE_IN_ACTIVE_SLOT"],
    })
    const slotted = { ...withMastery, slots: [{ slot: 5, skillId: "unbowed" }] }
    expect(skillRail(slotted)[4]).toEqual({
      slot: 5,
      skillId: "unbowed",
      label: "不屈",
      iconKey: "unbowed",
      mastery: true,
      tooltip: {
        name: "不屈",
        level: "奧義",
        information: skillInformation(learnable({}).rows ?? []),
      },
    })
  })

  it("says nothing was learned when the slot is also empty", () => {
    const noPassive: SkillOverviewVo = {
      ...railOverview([]),
      jobs: [{ ...railOverview([]).jobs[0] }],
    }
    const onlyPassive: SkillOverviewVo = {
      ...railOverview([{ slot: 4, skillId: "thunder" }]),
      jobs: [{ ...railOverview([]).jobs[1], skills: [] }],
    }

    expect(slotSheet(noPassive, 4).emptyText).toBe("還沒有學過被動技能")
    expect(slotSheet(onlyPassive, 1).emptyText).toBe("還沒有學過主動技能")
  })
})

describe("equipSkill", () => {
  const loaded = railOverview([
    { slot: 1, skillId: "burst" },
    { slot: 2, skillId: "ruin" },
  ])

  it("moves a skill from its old slot", () => {
    const moved = equipSkill(draftsFrom(loaded), 1, "ruin")

    expect(slotSave(moved, loaded)).toEqual({ ok: true, commands: [{ slot: 1, skillId: "ruin" }] })
  })

  it("refuses a loadout the server would refuse", () => {
    const wrong = equipSkill(draftsFrom(loaded), 1, "thunder")

    expect(slotSave(wrong, loaded)).toEqual({ ok: false, reasons: ["PASSIVE_IN_ACTIVE_SLOT"] })
  })

  it("empties the slot when unequipping", () => {
    expect(slotSave(clearSlot(draftsFrom(loaded), 1), loaded)).toEqual({
      ok: true,
      commands: [{ slot: 2, skillId: "ruin" }],
    })
  })
})

describe("slotFailureText", () => {
  it("uses the first known reason and otherwise says the connection failed", () => {
    expect(slotFailureText(null)).toBe("連線失敗")
    expect(slotFailureText(["somethingNew", "NOT_LEARNED"])).toBe("尚未學會這個技能")
    expect(slotFailureText(["somethingNew"])).toBe("連線失敗")
  })
})
