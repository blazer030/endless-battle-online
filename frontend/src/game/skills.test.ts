import { describe, expect, it } from "vitest"
import {
  clearSlot,
  draftsFrom,
  equipSkill,
  slotSave,
  slotFailureText,
  equippedSummary,
  jobReasonText,
  proficiencyPercent,
  setSlot,
  skillRail,
  slotSheet,
  slotReasonText,
  toSlotCommands,
  validateLoadout,
} from "./skills"
import type { SlotDraft, SlotNumber } from "./skills"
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
  summary: "機率 40%｜消耗 SP 5｜自己物攻 +1%，3 回合",
  taughtByCurrentJob: true,
  prerequisite: null,
  next: null,
  ...overrides,
})

const overview: SkillOverviewVo = {
  jobId: "warrior",
  skillPoints: 0,
  jobs: [],
  skills: [
    skill({}),
    skill({ id: "iron-skin", name: "硬甲", slotType: "Passive", summary: "常駐｜自己物防 +1%" }),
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

  // 主動欄顯示裝入技能目前等級的效果文字；空欄、未學與被動欄沒有
  it("equippedSummary_ShowsTheSkillsCurrentSummary", () => {
    expect(equippedSummary(drafts, overview, 1)).toBe("機率 40%｜消耗 SP 5｜自己物攻 +1%，3 回合")
    expect(equippedSummary(setSlot(drafts, 2, "heal"), overview, 2)).toBe(
      "HP 低於 50%｜消耗 SP 5｜回復 HP 智力×100%，1 回合｜冷卻 4 回合",
    )
    expect(equippedSummary(setSlot(drafts, 2, "war-cry"), overview, 2)).toBeNull()
    expect(equippedSummary(drafts, overview, 3)).toBeNull()
    expect(equippedSummary(drafts, overview, 4)).toBeNull()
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

  it("proficiencyPercent_FloorsAndCapsAtHundred", () => {
    expect(proficiencyPercent(-5)).toBe(0)
    expect(proficiencyPercent(0)).toBe(0)
    expect(proficiencyPercent(3499)).toBe(99)
    expect(proficiencyPercent(3500)).toBe(100)
    expect(proficiencyPercent(99999)).toBe(100)
  })

  it("reasonTexts_TranslateCodesToChinese", () => {
    expect(jobReasonText("SAME_JOB")).toBe("已是目前職業")
    expect(jobReasonText("LEVEL_TOO_LOW")).toBe("等級不足")
    expect(jobReasonText("PARENT_PROFICIENCY_TOO_LOW")).toBe("前置職業熟練度不足")
    expect(jobReasonText("STAT_TOO_LOW:vitality")).toBe("體質不足")
    expect(slotReasonText("DUPLICATE_SKILL")).toBe("同一技能不能裝在兩個欄位")
    expect(slotReasonText("ACTIVE_IN_PASSIVE_SLOT")).toBe("被動欄只能放被動技能")
    expect(slotReasonText("somethingNew")).toBe("somethingNew")
  })
})

const learnable = (overrides: Partial<LearnableSkill>): LearnableSkill => ({
  id: "burst",
  name: "爆氣",
  slotType: "Active",
  timing: "BeforeAttack",
  description: "提升物攻",
  icon: null,
  level: 1,
  maxLevel: 5,
  rows: [
    { kind: "Trigger", text: "機率 40%" },
    { kind: "Cost", text: "SP 5" },
    { kind: "Effect", text: "物攻 +1%" },
  ],
  prerequisite: null,
  next: null,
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
      skillPoints: 0,
      skills: [
        learnable({ id: "burst", name: "爆氣", level: 3 }),
        learnable({ id: "ruin", name: "破滅一擊", level: 2, maxLevel: 10 }),
        learnable({ id: "unlearned", name: "未學", level: 0 }),
      ],
    },
    {
      jobId: "job-6",
      jobName: "狂戰士",
      tier: 2,
      current: true,
      skillPoints: 3,
      skills: [
        learnable({ id: "thirst", name: "嗜血" }),
        learnable({ id: "thunder", name: "正義火雷", slotType: "Passive", rows: [] }),
      ],
    },
  ],
})

describe("skillRail", () => {
  it("shows two characters of each slotted skill and 空 for an empty slot", () => {
    const rail = skillRail(
      railOverview([
        { slot: 1, skillId: "burst" },
        { slot: 2, skillId: "ruin" },
      ]),
    )

    expect(rail.map((seal) => seal.text)).toEqual(["爆氣", "破滅", "空", "空", "空"])
  })

  it("gives a filled seal a tooltip with the name, level and condition", () => {
    const [first, second] = skillRail(railOverview([{ slot: 1, skillId: "burst" }]))

    expect(first.tooltip).toEqual({ name: "爆氣", level: "Lv 3", condition: "發動率 30%" })
    expect(second.tooltip).toBeNull()
  })

  it("leaves every seal blank when the overview cannot be read", () => {
    expect(skillRail(null).map((seal) => [seal.text, seal.tooltip])).toEqual(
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
            seal: "破滅",
            name: "破滅一擊",
            level: "Lv 2/10",
            description: "提升物攻",
            trigger: "機率 40%",
            cost: "SP 5",
            where: "欄位 2",
          },
        ],
      },
      { jobName: "狂戰士", cards: [expect.objectContaining({ name: "嗜血", where: null })] },
    ])
    expect(sheet.emptyText).toBeNull()
  })

  it.each([
    [4, [{ slot: 4, skillId: "thunder" }], "欄位 4・被動", "沒有其他學過的被動技能"],
    [4, [], "欄位 4・被動", null],
    [1, [{ slot: 1, skillId: "burst" }], "欄位 1・主動", null],
  ])("titles slot %i and writes the empty text", (slot, slots, title, emptyText) => {
    const sheet = slotSheet(railOverview(slots), slot as SlotNumber)

    expect([sheet.title, sheet.emptyText]).toEqual([title, emptyText])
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
