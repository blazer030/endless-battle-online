import { waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { chooseOption, findOption, visibleOptions } from "../../test/antd"
import { readOfficialContent } from "../../test/officialContent"
import { SkillConverter, type SkillDto } from "./SkillConverter"
import { skillFromValues, skillToValues } from "./skillFormValues"
import { lastSkillPut, openSkillEdit, renderSkillPage, saveSkill } from "../../test/skillTestPage"
import { skillsOfEveryShape } from "./skillsOfEveryShape"
import { skillDto, skillLevel } from "./testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const skillWith = (effects: unknown[]) => [
  skillDto({ maxLevel: 1, levels: [skillLevel(1, { effects: effects as never })] }),
]

// 沒有發動條件（常駐）的一級：能力增減的累加只在這種級給
const alwaysOnWith = (effects: unknown[]) => [
  skillDto({
    maxLevel: 1,
    levels: [skillLevel(1, { conditions: [], effects: effects as never })],
  }),
]

const attackSkillWith = (effects: unknown[]) => [
  skillDto({
    role: "Attack",
    maxLevel: 1,
    levels: [
      skillLevel(1, {
        cooldown: 3,
        effects: effects as never,
        strikes: [{ source: "PhysicalDamage", percent: 150, damageType: "Physical" }],
      }),
    ],
  }),
]

const statChange = {
  kind: "StatChange",
  target: "Caster",
  stat: "PhysicalDamage",
  percent: 5,
  rounds: 3,
}

const effectFields = (dialog: HTMLElement) => [
  ...new Set(
    [...dialog.querySelectorAll('[aria-label^="效果 1 "]')].map((element) =>
      element.getAttribute("aria-label")!.replace("效果 1 ", ""),
    ),
  ),
]

const setNumber = async (dialog: HTMLElement, label: string, value: string) => {
  const input = within(dialog).getByLabelText(label)
  await userEvent.clear(input)
  await userEvent.type(input, value)
}

describe("skill level effects", () => {
  it.each([
    [
      "能力增減",
      [
        "種類",
        "對象",
        "能力",
        "方式",
        "百分比",
        "機率",
        "回合",
        "延長",
        "HP 低於",
        "觸發",
        "開場回合",
      ],
    ],
    ["追加傷害", ["種類", "攻擊方式", "基準 1", "倍率 1", "機率", "回合", "延長"]],
    ["連擊", ["種類", "攻擊方式", "連擊次數", "回合", "延長"]],
    ["減傷", ["種類", "攻擊方式", "百分比", "回合", "延長", "HP 低於"]],
    [
      "回復",
      [
        "種類",
        "資源",
        "對象",
        "方式",
        "基準 1",
        "倍率 1",
        "低血 HP 低於",
        "低血倍率",
        "回合",
        "延長",
      ],
    ],
    ["暈眩", ["種類", "機率", "回合", "延長", "開場回合"]],
    ["封鎖", ["種類", "機率", "加成對手 HP 高於", "加成機率", "回合", "延長"]],
    ["百分比傷害", ["種類", "百分比", "回合", "延長"]],
    ["屬性剋制", ["種類", "百分比", "回合", "延長"]],
    ["持續傷害", ["種類", "基準 1", "倍率 1", "回合", "延長"]],
    ["減少 SP", ["種類", "方式", "固定值", "回合", "延長"]],
    ["攻擊屬性", ["種類", "屬性", "回合", "延長"]],
    ["防禦屬性", ["種類", "屬性", "回合", "延長"]],
    [
      "每回合回復",
      ["種類", "資源", "對象", "方式", "基準 1", "倍率 1", "有增益時才回復", "回合", "延長"],
    ],
    ["撐住", ["種類", "次數", "回合", "延長"]],
    ["不耗 SP", ["種類", "回合", "延長"]],
    ["必定先手", ["種類", "回合", "延長"]],
    ["增益放大", ["種類", "百分比", "回合", "延長"]],
    ["無視護甲", ["種類", "百分比", "累加"]],
    ["減少冷卻", ["種類", "技能種類", "減少", "觸發"]],
    ["必定命中暴擊", ["種類", "必定命中", "必定暴擊", "觸發"]],
    ["斬殺", ["種類", "對手 HP 低於", "觸發"]],
    ["解除減益", ["種類", "對象", "個數"]],
    ["低血回復", ["種類", "HP 低於", "回復最大 HP %", "次數"]],
    ["施放時放大", ["種類", "機率", "百分比"]],
    ["改用另一種護甲", ["種類", "傷害類型", "護甲", "回合"]],
    ["傷害改扣 SP", ["種類", "百分比", "回合"]],
    ["縮短冷卻", ["種類", "百分比"]],
  ])("shows only the fields of %s", async (kindLabel, fields) => {
    renderSkillPage(skillWith([{ kind: "Silence", chance: 10, rounds: 1 }]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), kindLabel)

    await waitFor(() => expect(effectFields(dialog).toSorted()).toEqual(fields.toSorted()))
  })

  it("sends only kind, chance and rounds after changing StatChange to Silence", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "封鎖")

    expect(effectFields(dialog).toSorted()).toEqual(
      ["種類", "機率", "加成對手 HP 高於", "加成機率", "回合", "延長"].toSorted(),
    )
    await setNumber(dialog, "效果 1 機率", "25")
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "Silence", chance: 25, rounds: 3 },
    ])
  })

  // 規格 combat-stat-weights「Skills change battle ratings, not base stats」：能力增減只能選戰鬥值，不能選四項能力
  it("changes a battle rating and offers no base stat", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    const stat = within(dialog).getByRole("combobox", { name: "效果 1 能力" })
    await userEvent.click(stat)
    expect(visibleOptions()).not.toContain("敏捷")
    expect(visibleOptions()).not.toContain("精神")
    await userEvent.click(await findOption("魔法暴擊抵抗"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { ...statChange, stat: "MagicCriticalResistanceRating" },
    ])
  })

  it("sends scaling and no percent after switching StatChange to scaling", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 方式" }), "依能力")
    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 基準 1" }), "智力")
    await setNumber(dialog, "效果 1 倍率 1", "1.5")
    await userEvent.click(within(dialog).getByRole("button", { name: "新增效果 1 基準" }))
    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 基準 2" }), "等級")
    await setNumber(dialog, "效果 1 倍率 2", "2")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      {
        kind: "StatChange",
        target: "Caster",
        stat: "PhysicalDamage",
        scaling: [
          { basis: "Intelligence", ratio: 1.5 },
          { basis: "Level", ratio: 2 },
        ],
        rounds: 3,
      },
    ])
  })

  it("drops the optional chance when it is cleared", async () => {
    const calls = renderSkillPage(skillWith([{ ...statChange, chance: 50 }]))
    const dialog = await openSkillEdit()

    await userEvent.clear(within(dialog).getByLabelText("效果 1 機率"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([statChange])
  })

  it("adds and removes an effect", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增效果" }))
    await userEvent.click(within(dialog).getByRole("button", { name: "刪除效果 1" }))
    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "封鎖")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "Silence", chance: 100, rounds: 0 },
    ])
  })

  it("copies the effects into a new level without sharing them with the previous one", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()
    const maxLevel = within(dialog).getByLabelText("等級上限")

    await userEvent.clear(maxLevel)
    await userEvent.type(maxLevel, "2")
    await userEvent.tab()
    await userEvent.click(within(dialog).getByText("第 2 級"))
    await setNumber(within(dialog).getByTestId("active-level"), "效果 1 回合", "9")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([statChange])
    expect(lastSkillPut(calls).levels[1].effects).toEqual([{ ...statChange, rounds: 9 }])
  })
})

// tier-one-job-skills 的新零件（規格 admin-console「The skill form edits the tier-one parts」）
// 規格 admin-console「The skill form edits the ally parts」：回復、每回合回復與解除減益可以選對象是施放者或我方
describe("skill level effects of the ally parts", () => {
  const restore = {
    kind: "Restore",
    resource: "HitPoints",
    scaling: [{ basis: "Intelligence", ratio: 3 }],
    rounds: 0,
  }

  // 規格「Turn a restore to the ally」
  it("turns a restore to the ally and previews its text", async () => {
    const toAlly = { ...restore, target: "Ally" }
    const calls = renderSkillPage(skillWith([restore]), {
      "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
        effects:
          JSON.stringify(body.level.effects) === JSON.stringify([toAlly])
            ? "回復我方 HP 較低者的 HP 智力×300%"
            : "回復 HP 智力×300%",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 對象" }), "我方")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "回復我方 HP 較低者的 HP 智力×300%",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([toAlly])
  })

  // 規格「Turn it back」：留在施放者時不帶 target
  it.each([
    [{ ...restore, target: "Ally" }],
    [
      {
        kind: "RestoreOverTime",
        resource: "HitPoints",
        percentOfMaximum: 5,
        rounds: 3,
        target: "Ally",
      },
    ],
    [{ kind: "Cleanse", count: 1, rounds: 0, target: "Ally" }],
  ])("turns %o back to the caster", async (effect) => {
    const calls = renderSkillPage(skillWith([effect]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 對象" }), "施放者")
    await saveSkill(dialog, calls)

    const onCaster = Object.fromEntries(Object.entries(effect).filter(([key]) => key !== "target"))
    expect(lastSkillPut(calls).levels[0].effects).toEqual([onCaster])
  })

  it("keeps the ally of a cleanse unchanged", async () => {
    const cleanse = { kind: "Cleanse", count: 1, rounds: 0, target: "Ally" }
    const calls = renderSkillPage(skillWith([cleanse]))
    const dialog = await openSkillEdit()

    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([cleanse])
  })
})

describe("skill level effects of the tier-one parts", () => {
  // 規格「Setting a low-HP condition」：鐵壁第 5 級第二筆減傷的 HP 門檻 30 → 40，其他不變
  it("sets the low-HP threshold of 鐵壁 and changes nothing else", async () => {
    const wall = officialSkills().find((skill) => skill.id === "skill-702")!
    const calls = renderSkillPage([wall])
    const dialog = await openSkillEdit("skill-702")

    await userEvent.click(within(dialog).getByText("第 5 級"))
    const level = within(dialog).getByTestId("active-level")
    expect(within(level).getByLabelText("效果 2 HP 低於")).toHaveValue("30")
    await setNumber(level, "效果 2 HP 低於", "40")
    await saveSkill(dialog, calls)

    const expected = structuredClone(wall) as unknown as {
      levels: { effects: Record<string, unknown>[] }[]
    }
    expected.levels[4].effects[1].whileHitPointsBelow = 40
    expect(lastSkillPut(calls)).toEqual(expected)
  })

  it("drops the low-HP threshold when it is cleared", async () => {
    const calls = renderSkillPage(skillWith([{ ...statChange, whileHitPointsBelow: 30 }]))
    const dialog = await openSkillEdit()

    await userEvent.clear(within(dialog).getByLabelText("效果 1 HP 低於"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([statChange])
  })

  // 開場回合不分對象（規格 tier-two-assassin 的開場回合）
  it("offers no low-HP threshold or trigger for an effect on the opponent", async () => {
    renderSkillPage(skillWith([{ ...statChange, target: "Opponent" }]))
    const dialog = await openSkillEdit()

    await waitFor(() =>
      expect(effectFields(dialog).toSorted()).toEqual(
        ["種類", "對象", "能力", "方式", "百分比", "機率", "回合", "延長", "開場回合"].toSorted(),
      ),
    )
  })

  it("drops the hidden threshold and trigger after moving the effect to the opponent", async () => {
    const calls = renderSkillPage(
      skillWith([{ ...statChange, whileHitPointsBelow: 30, trigger: "Evaded" }]),
    )
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 對象" }), "對手")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([{ ...statChange, target: "Opponent" }])
  })

  it("sets the evasion trigger", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 觸發" }), "迴避後")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([{ ...statChange, trigger: "Evaded" }])
  })

  it("clears the evasion trigger", async () => {
    const calls = renderSkillPage(skillWith([{ ...statChange, trigger: "Evaded" }]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 觸發" }), "不需要")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([statChange])
  })

  it("sets the critical multiplier of a restore by damage", async () => {
    const restore = { kind: "Restore", resource: "SkillPoints", percentOfDamage: 2, rounds: 0 }
    const calls = renderSkillPage(skillWith([restore]))
    const dialog = await openSkillEdit()

    await setNumber(dialog, "效果 1 暴擊倍率", "2")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([{ ...restore, criticalMultiplier: 2 }])
  })

  it("sets the uses of an endure", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "撐住")
    await setNumber(dialog, "效果 1 次數", "2")
    await setNumber(dialog, "效果 1 回合", "0")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([{ kind: "Endure", uses: 2, rounds: 0 }])
  })

  it("saves a reset of the cooldown with only its timing", async () => {
    const calls = renderSkillPage(attackSkillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "重置冷卻")
    await waitFor(() =>
      expect(effectFields(dialog).toSorted()).toEqual(["種類", "生效時機"].toSorted()),
    )
    await chooseOption(
      within(dialog).getByRole("combobox", { name: "效果 1 生效時機" }),
      "任一下暴擊",
    )
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "ResetCooldown", when: "AnyStrikeCritical" },
    ])
  })

  it("offers none of the level-only kinds after a hit", async () => {
    renderSkillPage(attackSkillWith([statChange]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增命中後的效果" }))
    await userEvent.click(within(dialog).getByRole("combobox", { name: "命中後效果 1 種類" }))

    const offered = visibleOptions()
    for (const kind of [
      "連擊",
      "每回合回復",
      "撐住",
      "不耗 SP",
      "必定先手",
      "增益放大",
      "重置冷卻",
    ]) {
      expect(offered).not.toContain(kind)
    }
  })
})

describe("skill level effects of the swordsman parts", () => {
  // 規格 admin-console「Add a stacking armor ignore」
  it("saves a stacking armor ignore", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "無視護甲")
    await setNumber(dialog, "效果 1 百分比", "2")
    await chooseOption(
      within(dialog).getByRole("combobox", { name: "效果 1 累加" }),
      "每次攻擊命中",
    )
    await setNumber(dialog, "效果 1 最多層數", "5")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "ArmorIgnore", percent: 2, stacking: { trigger: "AttackHit", maximum: 5 } },
    ])
  })

  // 規格 admin-console「Add a stacking armor ignore」：預覽顯示後台產生的文字
  it("previews the text of the stacking armor ignore", async () => {
    const ignore = {
      kind: "ArmorIgnore",
      percent: 2,
      stacking: { trigger: "AttackHit", maximum: 5 },
    }
    const calls = renderSkillPage(skillWith([statChange]), {
      "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
        effects:
          JSON.stringify(body.level.effects) === JSON.stringify([ignore])
            ? "每次攻擊命中 再無視 2% 護甲（最多 5 層）"
            : "其他",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "無視護甲")
    await setNumber(dialog, "效果 1 百分比", "2")
    await chooseOption(
      within(dialog).getByRole("combobox", { name: "效果 1 累加" }),
      "每次攻擊命中",
    )
    await setNumber(dialog, "效果 1 最多層數", "5")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "每次攻擊命中 再無視 2% 護甲（最多 5 層）",
      ),
    )
    expect(calls.filter((call) => call.method === "POST").at(-1)?.body).toMatchObject({
      role: "Support",
      timing: "BeforeAttack",
    })
  })

  it("previews the problem of a broken part", async () => {
    renderSkillPage(skillWith([statChange]), {
      "POST /admin/content/skills/preview": {
        effects: null,
        problem: "第 1 級的 percent 必須大於 0",
      },
    })
    const dialog = await openSkillEdit()

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "第 1 級的 percent 必須大於 0",
      ),
    )
  })

  it("drops the stacking when it is turned off", async () => {
    const ignore = {
      kind: "ArmorIgnore",
      percent: 2,
      stacking: { trigger: "AttackHit", maximum: 5 },
    }
    const calls = renderSkillPage(skillWith([ignore]))
    const dialog = await openSkillEdit()

    expect(within(dialog).getByLabelText("效果 1 最多層數")).toHaveValue("5")
    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 累加" }), "不累加")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([{ kind: "ArmorIgnore", percent: 2 }])
  })

  it("saves a cooldown reduction triggered by a normal attack hit", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "減少冷卻")
    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 技能種類" }), "輔助")
    await setNumber(dialog, "效果 1 減少", "2")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "ReduceCooldown", role: "Support", amount: 2, trigger: "NormalAttackHit" },
    ])
  })

  it("sets the extension of a lasting effect", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(
      within(dialog).getByRole("combobox", { name: "效果 1 延長" }),
      "攻擊技能命中時",
    )
    await setNumber(dialog, "效果 1 每次延長", "1")
    await setNumber(dialog, "效果 1 最多延長", "2")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { ...statChange, extension: { trigger: "AttackSkillHit", rounds: 1, maximum: 2 } },
    ])
  })

  it("clears the extension", async () => {
    const extension = { trigger: "AttackSkillHit", rounds: 1, maximum: 2 }
    const calls = renderSkillPage(skillWith([{ ...statChange, extension }]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 延長" }), "不延長")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([statChange])
  })

  it("offers no extension after a hit", async () => {
    renderSkillPage(
      skillWith([]).map((skill) => ({
        ...skill,
        role: "Attack" as const,
        levels: skill.levels.map((level) => ({
          ...level,
          strikes: [
            {
              source: "PhysicalDamage" as const,
              percent: 100,
              damageType: "Physical" as const,
              onHit: [statChange as never],
            },
          ],
        })),
      })),
    )
    const dialog = await openSkillEdit()

    await waitFor(() =>
      expect(within(dialog).getByLabelText("命中後效果 1 回合")).toBeInTheDocument(),
    )
    expect(within(dialog).queryByRole("combobox", { name: "命中後效果 1 延長" })).toBeNull()
  })
})

describe("skill level effects of the knight parts", () => {
  const reflect = { kind: "Reflect", percent: 57, rounds: 4 }

  // 規格 admin-console「Set the restore of a reflection」
  it("sets the restore of a reflection", async () => {
    const calls = renderSkillPage(skillWith([reflect]))
    const dialog = await openSkillEdit()

    await setNumber(dialog, "效果 1 每次反射回復最大 HP %", "3")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { ...reflect, restore: { percentOfMaximumHitPoints: 3 } },
    ])
  })

  it("drops the restore when it is cleared", async () => {
    const calls = renderSkillPage(
      skillWith([{ ...reflect, restore: { percentOfMaximumHitPoints: 3 } }]),
    )
    const dialog = await openSkillEdit()

    await userEvent.clear(within(dialog).getByLabelText("效果 1 每次反射回復最大 HP %"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([reflect])
  })

  it("saves a reflection chosen from the kinds", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "反射")
    await setNumber(dialog, "效果 1 百分比", "30")
    await setNumber(dialog, "效果 1 回合", "2")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "Reflect", percent: 30, rounds: 2 },
    ])
    expect(within(dialog).queryByRole("combobox", { name: "效果 1 延長" })).toBeNull()
  })

  // 規格 admin-console「Add a damage cap」：存成 { kind: DamageCap, percentOfMaximumHitPoints: 25 }，預覽顯示後台產生的文字
  it("saves and previews a damage cap", async () => {
    const cap = { kind: "DamageCap", percentOfMaximumHitPoints: 25 }
    const calls = renderSkillPage(skillWith([statChange]), {
      "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
        effects:
          JSON.stringify(body.level.effects) === JSON.stringify([cap])
            ? "單次受到的傷害不超過最大 HP 的 25%"
            : "其他",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "傷害上限")
    await setNumber(dialog, "效果 1 最大 HP %", "25")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "單次受到的傷害不超過最大 HP 的 25%",
      ),
    )
    expect(within(dialog).queryByLabelText("效果 1 回合")).toBeNull()
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([cap])
  })

  it("offers neither knight part after a hit", async () => {
    renderSkillPage(attackSkillWith([statChange]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增命中後的效果" }))
    await userEvent.click(within(dialog).getByRole("combobox", { name: "命中後效果 1 種類" }))

    const offered = visibleOptions()
    expect(offered).not.toContain("反射")
    expect(offered).not.toContain("傷害上限")
  })
})

describe("skill level effects of the assassin parts", () => {
  const opening = (stat: string) => ({
    kind: "StatChange",
    target: "Opponent",
    stat,
    percent: -15,
    rounds: 0,
    openingRounds: 3,
  })

  // 規格 admin-console「Lengthen the opening of 奇襲」：兩個效果的開場回合 3 → 4，預覽顯示產生的文字
  it("lengthens the opening rounds and previews the text", async () => {
    const calls = renderSkillPage(skillWith([opening("HitRating"), opening("EvasionRating")]), {
      "POST /admin/content/skills/preview": (body: {
        level: { effects: { openingRounds?: number }[] }
      }) => ({
        effects: body.level.effects.every((effect) => effect.openingRounds === 4)
          ? "開場 4 回合 對手命中 -15%、開場 4 回合 對手迴避 -15%"
          : "其他",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit()

    await setNumber(dialog, "效果 1 開場回合", "4")
    await setNumber(dialog, "效果 2 開場回合", "4")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "開場 4 回合 對手命中 -15%",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { ...opening("HitRating"), openingRounds: 4 },
      { ...opening("EvasionRating"), openingRounds: 4 },
    ])
  })

  it("drops the opening rounds when they are cleared", async () => {
    const calls = renderSkillPage(
      skillWith([{ kind: "Stun", chance: 100, rounds: 0, openingRounds: 1 }]),
    )
    const dialog = await openSkillEdit()

    await userEvent.clear(within(dialog).getByLabelText("效果 1 開場回合"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "Stun", chance: 100, rounds: 0 },
    ])
  })

  // 規格 admin-console「Add an execution」：常駐一級加上 15 的斬殺，存成帶 trigger CriticalHit 的效果，預覽顯示產生的文字
  it("saves and previews an execution", async () => {
    const execute = {
      kind: "Execute",
      opponentHitPointsBelow: 15,
      rounds: 0,
      trigger: "CriticalHit",
    }
    const calls = renderSkillPage(skillWith([statChange]), {
      "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
        effects:
          JSON.stringify(body.level.effects) === JSON.stringify([execute])
            ? "暴擊後對手 HP 低於 15% 時直接擊倒"
            : "其他",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "斬殺")
    await setNumber(dialog, "效果 1 對手 HP 低於", "15")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "暴擊後對手 HP 低於 15% 時直接擊倒",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([execute])
  })

  // 規格 admin-console「Change the low-HP heal of 聖光」：命中後回復的低血倍率 2 → 3，預覽顯示產生的文字
  it("changes the low-HP multiplier of a restore and previews the text", async () => {
    const restore = (multiplier: number) => ({
      kind: "Restore",
      resource: "HitPoints",
      percentOfDamage: 22,
      rounds: 0,
      lowHitPoints: { below: 50, multiplier },
    })
    const calls = renderSkillPage(
      [
        skillDto({
          role: "Attack",
          maxLevel: 1,
          levels: [
            skillLevel(1, {
              effects: [],
              strikes: [
                {
                  source: "MagicDamage",
                  percent: 142,
                  damageType: "Magic",
                  onHit: [restore(2) as never],
                },
              ],
            }),
          ],
        }),
      ],
      {
        "POST /admin/content/skills/preview": (body: {
          level: { strikes: { onHit: unknown[] }[] }
        }) => ({
          effects:
            JSON.stringify(body.level.strikes[0].onHit) === JSON.stringify([restore(3)])
              ? "回復 HP 傷害×22%（HP 低於 50% 時 ×3）"
              : "其他",
          problem: null,
        }),
      },
    )
    const dialog = await openSkillEdit()

    expect(within(dialog).getByLabelText("命中後效果 1 低血 HP 低於")).toHaveValue("50")
    await setNumber(dialog, "命中後效果 1 低血倍率", "3")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "回復 HP 傷害×22%（HP 低於 50% 時 ×3）",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].strikes![0].onHit).toEqual([restore(3)])
  })

  // 低血加倍兩格清空就不寫
  it("drops the low-HP heal when it is cleared", async () => {
    const calls = renderSkillPage(
      skillWith([
        {
          kind: "Restore",
          resource: "HitPoints",
          percentOfMaximum: 10,
          rounds: 0,
          lowHitPoints: { below: 50, multiplier: 2 },
        },
      ]),
    )
    const dialog = await openSkillEdit()

    await userEvent.clear(within(dialog).getByLabelText("效果 1 低血 HP 低於"))
    await userEvent.clear(within(dialog).getByLabelText("效果 1 低血倍率"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "Restore", resource: "HitPoints", percentOfMaximum: 10, rounds: 0 },
    ])
  })

  // 缺陷：只清空低血倍率時整個低血加倍被丟掉、存檔成功；現在照樣送出（倍率 0），由後端回 400
  it("sends the low-HP heal when only one field is cleared", async () => {
    const calls = renderSkillPage(
      skillWith([
        {
          kind: "Restore",
          resource: "HitPoints",
          percentOfMaximum: 10,
          rounds: 0,
          lowHitPoints: { below: 50, multiplier: 2 },
        },
      ]),
    )
    const dialog = await openSkillEdit()

    await userEvent.clear(within(dialog).getByLabelText("效果 1 低血倍率"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      {
        kind: "Restore",
        resource: "HitPoints",
        percentOfMaximum: 10,
        rounds: 0,
        lowHitPoints: { below: 50, multiplier: 0 },
      },
    ])
  })

  // 後端的低血門檻是整數：輸入小數時存成整數，倍率照樣可以有小數
  it("sends a whole number for the low-HP threshold", async () => {
    const calls = renderSkillPage(
      skillWith([
        {
          kind: "Restore",
          resource: "HitPoints",
          percentOfMaximum: 10,
          rounds: 0,
          lowHitPoints: { below: 50, multiplier: 2 },
        },
      ]),
    )
    const dialog = await openSkillEdit()

    await setNumber(dialog, "效果 1 低血 HP 低於", "30.4")
    await setNumber(dialog, "效果 1 低血倍率", "1.5")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      {
        kind: "Restore",
        resource: "HitPoints",
        percentOfMaximum: 10,
        rounds: 0,
        lowHitPoints: { below: 30, multiplier: 1.5 },
      },
    ])
  })

  // 規格 admin-console「Change the share of 默禱」：每回合回復照最大值 2% → 3%，預覽顯示產生的文字
  it("changes the share of a restore over rounds and previews the text", async () => {
    const restore = (percentOfMaximum: number) => ({
      kind: "RestoreOverTime",
      resource: "SkillPoints",
      percentOfMaximum,
      rounds: 0,
    })
    const calls = renderSkillPage(
      [
        skillDto({
          maxLevel: 1,
          levels: [skillLevel(1, { conditions: [], costs: [], effects: [restore(2) as never] })],
        }),
      ],
      {
        "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
          effects:
            JSON.stringify(body.level.effects) === JSON.stringify([restore(3)])
              ? "每回合回復 SP 最大值×3%"
              : "其他",
          problem: null,
        }),
      },
    )
    const dialog = await openSkillEdit()

    await setNumber(dialog, "效果 1 最大值的百分比", "3")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "每回合回復 SP 最大值×3%",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([restore(3)])
  })

  // 每回合回復改回依能力：存成 scaling，不留最大值的百分比
  it("switches a restore over rounds back to scaling", async () => {
    const calls = renderSkillPage(
      skillWith([
        { kind: "RestoreOverTime", resource: "SkillPoints", percentOfMaximum: 2, rounds: 3 },
      ]),
    )
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 方式" }), "依能力")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      {
        kind: "RestoreOverTime",
        resource: "SkillPoints",
        scaling: [{ basis: "Strength", ratio: 1 }],
        rounds: 3,
      },
    ])
  })

  // 規格 admin-console「Add a rescue」：常駐一級加上 25、40、1 次的低血回復，預覽顯示產生的文字
  it("saves and previews a rescue", async () => {
    const rescue = {
      kind: "Rescue",
      hitPointsBelow: 25,
      percentOfMaximumHitPoints: 40,
      uses: 1,
      rounds: 0,
    }
    const calls = renderSkillPage(
      [skillDto({ maxLevel: 1, levels: [skillLevel(1, { conditions: [], costs: [] })] })],
      {
        "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
          effects:
            JSON.stringify(body.level.effects) === JSON.stringify([rescue])
              ? "HP 低於 25% 時回復最大 HP 的 40%（每場 1 次）"
              : "其他",
          problem: null,
        }),
      },
    )
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "低血回復")
    await setNumber(dialog, "效果 1 HP 低於", "25")
    await setNumber(dialog, "效果 1 回復最大 HP %", "40")
    await setNumber(dialog, "效果 1 次數", "1")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "HP 低於 25% 時回復最大 HP 的 40%（每場 1 次）",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([rescue])
  })

  // 規格 admin-console「Add a cleanse」：有發動條件的一級加上 2 個的解除減益，預覽顯示產生的文字
  it("saves and previews a cleanse", async () => {
    const cleanse = { kind: "Cleanse", count: 2, rounds: 0 }
    const calls = renderSkillPage(skillWith([statChange]), {
      "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
        effects:
          JSON.stringify(body.level.effects) === JSON.stringify([cleanse])
            ? "解除自己身上 2 個減益"
            : "其他",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "解除減益")
    await setNumber(dialog, "效果 1 個數", "2")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent("解除自己身上 2 個減益"),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([cleanse])
  })

  // 新增的斬殺預設門檻 15（0 存不進去）
  it("starts a new execution at 15", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "斬殺")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "Execute", opponentHitPointsBelow: 15, rounds: 0, trigger: "CriticalHit" },
    ])
  })

  // 必定命中與必定暴擊各自可以取消；觸發預設迴避後
  it("saves a guaranteed strike with only the critical", async () => {
    const calls = renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(
      within(dialog).getByRole("combobox", { name: "效果 1 種類" }),
      "必定命中暴擊",
    )
    await userEvent.click(within(dialog).getByLabelText("效果 1 必定命中"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      {
        kind: "GuaranteedStrike",
        alwaysHit: false,
        alwaysCritical: true,
        rounds: 0,
        trigger: "Evaded",
      },
    ])
  })

  it("offers neither assassin kind after a hit", async () => {
    renderSkillPage(attackSkillWith([statChange]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增命中後的效果" }))
    await userEvent.click(within(dialog).getByRole("combobox", { name: "命中後效果 1 種類" }))

    const offered = visibleOptions()
    expect(offered).not.toContain("必定命中暴擊")
    expect(offered).not.toContain("斬殺")
    expect(within(dialog).queryByLabelText("命中後效果 1 開場回合")).toBeNull()
  })
})

// 內容檔的欄位轉成 API 的欄位，轉換規則獨立於 Converter：等級的兩個欄位改名、能力與基準的列舉字首大寫、補上關聯表
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

type FilePart = Record<string, unknown> & {
  stat?: string
  scaling?: { basis: string; ratio: number }[]
}

const partToApi = (part: FilePart) => ({
  ...part,
  ...(part.stat === undefined ? {} : { stat: capitalize(part.stat) }),
  ...(part.scaling === undefined
    ? {}
    : { scaling: part.scaling.map((row) => ({ ...row, basis: capitalize(row.basis) })) }),
})

type FileLevel = {
  level: number
  money: number
  cooldown: number
  conditions: FilePart[]
  costs: FilePart[]
  effects: FilePart[]
}

type FileSkill = Omit<SkillDto, "levels" | "jobIds" | "prerequisite"> & {
  levels: FileLevel[]
  prerequisite?: SkillDto["prerequisite"]
}

function officialSkills(): SkillDto[] {
  const { skills } = readOfficialContent("skills.json") as { skills: FileSkill[] }
  const { jobSkills } = readOfficialContent("job-skills.json") as {
    jobSkills: { jobId: string; skillId: string }[]
  }
  return skills.map((skill) => ({
    ...skill,
    prerequisite: skill.prerequisite ?? null,
    jobIds: jobSkills.filter((row) => row.skillId === skill.id).map((row) => row.jobId),
    levels: skill.levels.map(({ money, ...level }) => ({
      ...level,
      learningCost: money,
      conditions: level.conditions.map(partToApi),
      costs: level.costs.map(partToApi),
      effects: level.effects.map(partToApi),
    })),
  })) as unknown as SkillDto[]
}

// 規格 admin-console「The skill form edits the bard parts」與 content-draft「Skill records carry the bard parts」
describe("skill level effects of the bard parts", () => {
  const previewing = (expected: unknown[], text: string) => ({
    "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
      effects: JSON.stringify(body.level.effects) === JSON.stringify(expected) ? text : "其他",
      problem: null,
    }),
  })

  // 規格「Give the hit rating of 戰歌 to the pet as well」
  it("gives a stat change to the caster's whole side and previews the text", async () => {
    const song = (target: string) => ({
      kind: "StatChange",
      target,
      stat: "HitRating",
      percent: 10,
      rounds: 4,
    })
    const calls = renderSkillPage(
      skillWith([song("Caster")]),
      previewing([song("OwnSide")], "自己與寵物命中 +10%，4 回合"),
    )
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 對象" }), "自己與寵物")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "自己與寵物命中 +10%，4 回合",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([song("OwnSide")])
  })

  // 對象我方的能力增減不能延長、不能有開場回合與 HP 門檻、觸發（後端會擋），表單不顯示，換過去時也不送出
  it("offers and sends none of the timing fields for an effect on the caster's side", async () => {
    const calls = renderSkillPage(
      skillWith([
        {
          ...statChange,
          openingRounds: 2,
          extension: { trigger: "AttackSkillHit", rounds: 1, maximum: 2 },
        },
      ]),
    )
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 對象" }), "自己與寵物")

    await waitFor(() =>
      expect(effectFields(dialog).toSorted()).toEqual(
        ["種類", "對象", "能力", "方式", "百分比", "機率", "回合"].toSorted(),
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([{ ...statChange, target: "OwnSide" }])
  })

  const silence = (amount: number | null) => ({
    kind: "Silence",
    chance: 27,
    rounds: 2,
    ...(amount === null ? {} : { chanceBonus: { opponentHitPointsAbove: 50, amount } }),
  })

  // 規格「Change the silence bonus of 葬心」：命中後封鎖的加成 15 → 20
  it("changes the chance bonus of a silence on hit and previews the text", async () => {
    const calls = renderSkillPage(
      [
        skillDto({
          role: "Attack",
          maxLevel: 1,
          levels: [
            skillLevel(1, {
              effects: [],
              strikes: [
                {
                  source: "Spirit",
                  percent: 150,
                  damageType: "Magic",
                  judgedAs: "Magic",
                  onHit: [silence(15) as never],
                },
              ],
            }),
          ],
        }),
      ],
      {
        "POST /admin/content/skills/preview": (body: {
          level: { strikes: { onHit: unknown[] }[] }
        }) => ({
          effects:
            JSON.stringify(body.level.strikes[0].onHit) === JSON.stringify([silence(20)])
              ? "命中後 封鎖對手技能 機率 27%（對手 HP 高於 50% 時 +20），2 回合"
              : "其他",
          problem: null,
        }),
      },
    )
    const dialog = await openSkillEdit()

    expect(within(dialog).getByLabelText("命中後效果 1 加成對手 HP 高於")).toHaveValue("50")
    await setNumber(dialog, "命中後效果 1 加成機率", "20")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "命中後 封鎖對手技能 機率 27%（對手 HP 高於 50% 時 +20），2 回合",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].strikes![0].onHit).toEqual([silence(20)])
  })

  // 後端的加成是整數：輸入小數時存成整數，不會變成反序列化錯誤
  it("sends whole numbers for the chance bonus", async () => {
    const calls = renderSkillPage([
      skillDto({
        role: "Attack",
        maxLevel: 1,
        levels: [
          skillLevel(1, {
            effects: [],
            strikes: [
              {
                source: "Spirit",
                percent: 150,
                damageType: "Magic",
                judgedAs: "Magic",
                onHit: [silence(15) as never],
              },
            ],
          }),
        ],
      }),
    ])
    const dialog = await openSkillEdit()

    await setNumber(dialog, "命中後效果 1 加成對手 HP 高於", "49.6")
    await setNumber(dialog, "命中後效果 1 加成機率", "15.4")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].strikes![0].onHit).toEqual([
      {
        kind: "Silence",
        chance: 27,
        rounds: 2,
        chanceBonus: { opponentHitPointsAbove: 50, amount: 15 },
      },
    ])
  })

  it("drops the chance bonus when it is cleared", async () => {
    const calls = renderSkillPage(skillWith([silence(15)]))
    const dialog = await openSkillEdit()

    await userEvent.clear(within(dialog).getByLabelText("效果 1 加成對手 HP 高於"))
    await userEvent.clear(within(dialog).getByLabelText("效果 1 加成機率"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([silence(null)])
  })

  // 只清空一格時照樣送出（缺的給 0），由後端回 400
  it("sends the chance bonus when only one field is cleared", async () => {
    const calls = renderSkillPage(skillWith([silence(15)]))
    const dialog = await openSkillEdit()

    await userEvent.clear(within(dialog).getByLabelText("效果 1 加成機率"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([silence(0)])
  })

  const harmony = (whileBuffed: boolean) => ({
    kind: "RestoreOverTime",
    resource: "HitPoints",
    percentOfMaximum: 1,
    rounds: 0,
    ...(whileBuffed ? { whileBuffed: true } : {}),
  })

  const alwaysOnWith = (effects: unknown[]) => [
    skillDto({
      maxLevel: 1,
      levels: [skillLevel(1, { conditions: [], costs: [], effects: effects as never })],
    }),
  ]

  // 規格「Let 和聲 restore without a buff」
  it("clears the wait for a buff and previews the text", async () => {
    const calls = renderSkillPage(
      alwaysOnWith([harmony(true)]),
      previewing([harmony(false)], "每回合回復 HP 最大值×1%"),
    )
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByLabelText("效果 1 有增益時才回復"))

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "每回合回復 HP 最大值×1%",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([harmony(false)])
  })

  it("sets the wait for a buff", async () => {
    const calls = renderSkillPage(alwaysOnWith([harmony(false)]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByLabelText("效果 1 有增益時才回復"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([harmony(true)])
  })

  const encore = (chance: number) => ({ kind: "CastAmplify", chance, percent: 100, rounds: 0 })

  // 規格「Change the chance of 安可」
  it("changes the chance of a cast amplify and previews the text", async () => {
    const calls = renderSkillPage(
      alwaysOnWith([encore(25)]),
      previewing([encore(30)], "施放輔助技能時 30% 機率，這次的增益效果 +100%"),
    )
    const dialog = await openSkillEdit()

    await setNumber(dialog, "效果 1 機率", "30")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "施放輔助技能時 30% 機率，這次的增益效果 +100%",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([encore(30)])
  })

  it("saves a cast amplify chosen from the kinds", async () => {
    const calls = renderSkillPage(alwaysOnWith([harmony(false)]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "施放時放大")
    await setNumber(dialog, "效果 1 機率", "25")
    await setNumber(dialog, "效果 1 百分比", "100")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([encore(25)])
  })

  // 換成別的種類時，封鎖加成與有增益時才回復不跟著送出
  it.each([
    [silence(15), "暈眩", { kind: "Stun", chance: 27, rounds: 2 }],
    [harmony(true), "百分比傷害", { kind: "PercentDamage", percent: 0, rounds: 0 }],
  ])("drops the bard field after changing the kind", async (effect, kindLabel, expected) => {
    const calls = renderSkillPage(skillWith([effect]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), kindLabel)
    if (expected.kind === "Stun") await setNumber(dialog, "效果 1 機率", "27")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([expected])
  })

  it("offers no cast amplify after a hit", async () => {
    renderSkillPage(attackSkillWith([statChange]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增命中後的效果" }))
    await userEvent.click(within(dialog).getByRole("combobox", { name: "命中後效果 1 種類" }))

    expect(visibleOptions()).not.toContain("施放時放大")
  })

  // 讀進表單、不改、存檔：送出的內容和讀到的相同（四個新欄位各出現一次）
  it("saves the bard parts unchanged", async () => {
    const effects = [
      { kind: "StatChange", target: "OwnSide", stat: "MagicDamage", percent: 15, rounds: 0 },
      harmony(true),
      encore(25),
    ]
    const calls = renderSkillPage([
      skillDto({
        maxLevel: 2,
        levels: [
          skillLevel(1, { conditions: [], costs: [], effects: effects as never }),
          skillLevel(2, { effects: [silence(15) as never] }),
        ],
      }),
    ])
    const dialog = await openSkillEdit()

    await saveSkill(dialog, calls)

    const saved = lastSkillPut(calls)
    expect(saved.levels[0].effects).toEqual(effects)
    expect(saved.levels[1].effects).toEqual([silence(15)])
  })
})

// 規格 admin-console「The skill form edits the mage parts」與 content-draft「Skill records carry the mage parts」：
// 隕星、魔法連擊、魔力盾用正式內容；預覽由後台產生，這裡依送出的一級回文字或問題
describe("skill form of the mage parts", () => {
  type PreviewEffect = Record<string, unknown>
  type PreviewLevel = {
    cooldown: number
    strikeDelayRounds?: number
    effects: PreviewEffect[]
    strikes?: PreviewEffect[]
  }
  type PreviewAnswer = string | { problem: string } | null

  const mageIds = ["skill-607", "skill-741", "skill-742"]
  const official = (id: string) => officialSkills().find((skill) => skill.id === id)!

  // 認不得的一級回「其他」
  const previewRoute = (answer: (level: PreviewLevel) => PreviewAnswer) => ({
    "POST /admin/content/skills/preview": (body: { level: PreviewLevel }) => {
      const result = answer(body.level)
      return result === null
        ? { effects: "其他", problem: null }
        : typeof result === "string"
          ? { effects: result, problem: null }
          : { effects: null, problem: result.problem }
    },
  })

  const renderMage = (answer: (level: PreviewLevel) => PreviewAnswer = () => null) =>
    renderSkillPage(
      officialSkills().filter((skill) => mageIds.includes(skill.id)),
      {
        ...Object.fromEntries(
          mageIds.map((id) => [
            `PUT /admin/content/skills/${id}`,
            { exists: true, valid: true, error: null },
          ]),
        ),
        ...previewRoute(answer),
      },
    )

  // 打開技能、切到那一級，回傳那一級的區塊（每一級都掛著，沒選到的只是隱藏）
  const openLevel = async (id: string, level: number) => {
    const dialog = await openSkillEdit(id)
    if (level > 1) {
      await userEvent.click(within(dialog).getByText(`第 ${level} 級`))
    }
    return { dialog, level: within(dialog).getByTestId("active-level") }
  }

  const expectPreview = (level: HTMLElement, text: string) =>
    waitFor(() => expect(within(level).getByLabelText("效果預覽")).toHaveTextContent(text))

  const effectNumber = (id: string, level: number, kind: string) =>
    official(id).levels[level - 1]!.effects.findIndex((effect) => effect.kind === kind) + 1

  const hasEffect = (level: PreviewLevel, expected: PreviewEffect) =>
    level.effects.some((effect) =>
      Object.entries(expected).every(([key, value]) => effect[key] === value),
    )

  // 鍵的順序不同也算相同
  const canonical = (value: unknown) =>
    JSON.stringify(value, (_key, inner: unknown) =>
      inner !== null && typeof inner === "object" && !Array.isArray(inner)
        ? Object.fromEntries(
            Object.entries(inner).sort(([left], [right]) => left.localeCompare(right)),
          )
        : inner,
    )

  // 規格「Lengthen the delay of 隕星」
  it("lengthens the delay of 隕星 and previews the text", async () => {
    const text = "3 回合後造成 400% 魔法傷害、任一下暴擊後 冷卻縮短 50%"
    const calls = renderMage((level) => (level.strikeDelayRounds === 3 ? text : null))
    const { dialog, level } = await openLevel("skill-607", 1)

    expect(within(level).getByLabelText("延後回合")).toHaveValue("2")
    await setNumber(level, "延後回合", "3")

    await expectPreview(level, text)
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0]!.strikeDelayRounds).toBe(3)
  })

  it("sends no delay when it is cleared", async () => {
    const calls = renderMage()
    const { dialog, level } = await openLevel("skill-607", 1)

    await userEvent.clear(within(level).getByLabelText("延後回合"))
    await saveSkill(dialog, calls)

    expect("strikeDelayRounds" in lastSkillPut(calls).levels[0]!).toBe(false)
  })

  // 規格「Change the SP share of 魔力盾」
  it("changes the SP share of 魔力盾 and previews the text", async () => {
    const share = effectNumber("skill-742", 10, "DamageToSkillPoints")
    const text = "受到的傷害 40% 改扣 SP，4 回合"
    const calls = renderMage((level) =>
      hasEffect(level, { kind: "DamageToSkillPoints", percent: 40 }) ? text : null,
    )
    const { dialog, level } = await openLevel("skill-742", 10)

    await setNumber(level, `效果 ${share} 百分比`, "40")

    await expectPreview(level, text)
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[9]!.effects[share - 1]).toEqual({
      kind: "DamageToSkillPoints",
      percent: 40,
      rounds: 4,
    })
  })

  // 規格「Add an armor substitution」
  it("adds an armor substitution to a support skill and previews the text", async () => {
    const substitution = {
      kind: "ArmorSubstitution",
      damageType: "Magic",
      armor: "PhysicalArmor",
      rounds: 3,
    }
    const text = "受到的魔法傷害改用物理護甲計算，3 回合"
    const calls = renderSkillPage(
      skillWith([statChange]),
      previewRoute((level) => (hasEffect(level, substitution) ? text : null)),
    )
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增效果" }))
    await chooseOption(
      within(dialog).getByRole("combobox", { name: "效果 2 種類" }),
      "改用另一種護甲",
    )
    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 2 傷害類型" }), "魔法")
    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 2 護甲" }), "物理護甲")
    await setNumber(dialog, "效果 2 回合", "3")

    await expectPreview(dialog, text)
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0]!.effects).toEqual([statChange, substitution])
  })

  // 規格「Make an entry wait for critical hits」
  it("shows the second entry of 魔法連擊 waiting for critical hits and previews the sentence", async () => {
    const text = "造成 4 次 75% 魔法傷害，全部暴擊後再造成 75% 魔法傷害、自己魔法暴擊 +25%，1 回合"
    renderMage((level) => (level.strikes?.[1]?.when === "AllPreviousStrikesCritical" ? text : null))
    const { level } = await openLevel("skill-741", 10)
    const second = within(level).getByRole("group", { name: "出手 2" })

    expect(
      within(second).getByRole("combobox", { name: "出手條件" }).closest(".ant-select"),
    ).toHaveTextContent("前面全部暴擊才出手")
    await expectPreview(level, text)
  })

  // 規格「Shorten a cooldown」
  it("adds a shortened cooldown to a level with strikes and previews the text", async () => {
    const shorten = { kind: "ShortenCooldown", percent: 30, when: "AnyStrikeHit" }
    const text = "任一下命中後 冷卻縮短 30%"
    const calls = renderSkillPage(
      attackSkillWith([statChange]),
      previewRoute((level) => (hasEffect(level, shorten) ? text : null)),
    )
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增效果" }))
    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 2 種類" }), "縮短冷卻")
    await setNumber(dialog, "效果 2 百分比", "30")
    await chooseOption(
      within(dialog).getByRole("combobox", { name: "效果 2 生效時機" }),
      "任一下命中",
    )

    await expectPreview(dialog, text)
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0]!.effects).toEqual([statChange, shorten])
  })

  // 規格「Open and save without a change」：送出的和讀到的相同，預覽和打開時相同
  it.each([
    ["skill-607", 1],
    ["skill-742", 10],
  ])("saves %s unchanged", async (id, levelNumber) => {
    const read = official(id)
    const calls = renderMage((level) =>
      canonical(level) === canonical(read.levels[levelNumber - 1]) ? "原本的文字" : null,
    )
    const { dialog, level } = await openLevel(id, levelNumber)

    await expectPreview(level, "原本的文字")
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls)).toEqual(read)
  })

  // 規格「The preview names a broken part」：預覽顯示後台回的問題、沒有效果文字
  it.each([
    [
      "a delay of 11",
      "skill-607",
      1,
      async (level: HTMLElement) => setNumber(level, "延後回合", "11"),
      (level: PreviewLevel) => level.strikeDelayRounds === 11,
      "第 1 級的 strikeDelayRounds 必須是 1～10",
    ],
    [
      "a cooldown of 1 under a delay of 2",
      "skill-607",
      1,
      async (level: HTMLElement) => setNumber(level, "冷卻", "1"),
      (level: PreviewLevel) => level.cooldown === 1 && level.strikeDelayRounds === 2,
      "第 1 級的 strikeDelayRounds 不能大於冷卻",
    ],
    [
      "an SP share of 100",
      "skill-742",
      10,
      async (level: HTMLElement) =>
        setNumber(
          level,
          `效果 ${effectNumber("skill-742", 10, "DamageToSkillPoints")} 百分比`,
          "100",
        ),
      (level: PreviewLevel) => hasEffect(level, { kind: "DamageToSkillPoints", percent: 100 }),
      "第 10 級的 DamageToSkillPoints 的 percent 必須大於 0、最多 99",
    ],
    [
      "the same armor",
      "skill-742",
      1,
      async (level: HTMLElement) =>
        chooseOption(within(level).getByRole("combobox", { name: "效果 1 護甲" }), "物理護甲"),
      (level: PreviewLevel) =>
        hasEffect(level, { kind: "ArmorSubstitution", armor: "PhysicalArmor" }),
      "第 1 級的 ArmorSubstitution 的 armor 必須是另一種護甲",
    ],
    [
      "a shortened cooldown without a timing",
      "skill-607",
      1,
      async (level: HTMLElement) =>
        chooseOption(within(level).getByRole("combobox", { name: "效果 1 生效時機" }), "發動時"),
      (level: PreviewLevel) =>
        level.effects.some((effect) => effect.kind === "ShortenCooldown" && !("when" in effect)),
      "第 1 級的 ShortenCooldown 必須有 when",
    ],
  ])("previews the problem of %s", async (_name, id, levelNumber, edit, broken, problem) => {
    renderMage((level) => (broken(level) ? { problem } : null))
    const { level } = await openLevel(id, levelNumber)

    await edit(level)

    await expectPreview(level, problem)
  })

  // 規格「Changing the kind drops the old fields」
  it("drops the armor fields after changing the kind", async () => {
    const calls = renderMage()
    const { dialog, level } = await openLevel("skill-742", 1)

    await chooseOption(within(level).getByRole("combobox", { name: "效果 1 種類" }), "傷害改扣 SP")
    await setNumber(level, "效果 1 百分比", "40")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.effects[0]).toEqual({
      kind: "DamageToSkillPoints",
      percent: 40,
      rounds: 4,
    })
  })

  // 整數欄位存成整數；改扣 SP 的百分比可以有小數
  it("keeps decimals only in the SP share", async () => {
    const share = effectNumber("skill-742", 10, "DamageToSkillPoints")
    const calls = renderMage()
    const { dialog, level } = await openLevel("skill-742", 10)

    await setNumber(level, `效果 ${share} 百分比`, "40.5")
    await setNumber(level, `效果 ${share} 回合`, "3.6")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[9]!.effects[share - 1]).toEqual({
      kind: "DamageToSkillPoints",
      percent: 40.5,
      rounds: 4,
    })
  })

  it("sends whole numbers for the delay and the shortened cooldown", async () => {
    const calls = renderMage()
    const { dialog, level } = await openLevel("skill-607", 1)

    await setNumber(level, "延後回合", "2.6")
    await setNumber(level, "效果 1 百分比", "30.4")
    await saveSkill(dialog, calls)

    const saved = lastSkillPut(calls).levels[0]!
    expect(saved.strikeDelayRounds).toBe(3)
    expect(saved.effects[0]).toEqual({
      kind: "ShortenCooldown",
      percent: 30,
      when: "AnyStrikeCritical",
    })
  })

  it("offers none of the mage kinds after a hit", async () => {
    renderSkillPage(attackSkillWith([statChange]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增命中後的效果" }))
    await userEvent.click(within(dialog).getByRole("combobox", { name: "命中後效果 1 種類" }))

    expect(visibleOptions()).not.toContain("改用另一種護甲")
    expect(visibleOptions()).not.toContain("傷害改扣 SP")
    expect(visibleOptions()).not.toContain("縮短冷卻")
  })
})

describe("skill level effects of the fighter parts", () => {
  const stacked = (maximum: number, more: object = { rounds: 5, resetOnMiss: true }) => ({
    kind: "StatChange",
    target: "Caster",
    stat: "PhysicalDamage",
    percent: 5,
    rounds: 0,
    stacking: { trigger: "AttackHit", maximum, ...more },
  })
  const qi = [stacked(10), { ...stacked(10), stat: "MagicDamage" }]
  const armorIgnore = {
    kind: "ArmorIgnore",
    percent: 2,
    stacking: { trigger: "AttackHit", maximum: 5 },
  }

  // 規格 admin-console「Change the layers of 氣貫」：物理傷害那一個的最多層數改 8、清掉回合 → 存成沒有 rounds；預覽顯示後台產生的文字
  it("changes the layers of flowing qi", async () => {
    const line = "每次攻擊命中 自己物理傷害 +5%（最多 8 層，落空時歸零）"
    const expected = stacked(8, { resetOnMiss: true })
    const calls = renderSkillPage(alwaysOnWith(qi), {
      "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
        effects: JSON.stringify(body.level.effects[0]) === JSON.stringify(expected) ? line : "其他",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit()

    expect(within(dialog).getByLabelText("效果 1 落空時歸零")).toBeChecked()
    await setNumber(dialog, "效果 1 最多層數", "8")
    await userEvent.clear(within(dialog).getByLabelText("效果 1 累加回合"))
    await waitFor(() => expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(line))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([expected, qi[1]])
  })

  it("sets the layers of a stat change on the caster", async () => {
    const calls = renderSkillPage(alwaysOnWith([{ ...statChange, rounds: 0 }]))
    const dialog = await openSkillEdit()

    await chooseOption(
      within(dialog).getByRole("combobox", { name: "效果 1 累加" }),
      "每次攻擊命中",
    )
    await setNumber(dialog, "效果 1 最多層數", "10")
    await setNumber(dialog, "效果 1 累加回合", "5")
    await userEvent.click(within(dialog).getByLabelText("效果 1 落空時歸零"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([stacked(10)])
  })

  it("drops the layers of a stat change when they are turned off", async () => {
    const calls = renderSkillPage(alwaysOnWith(qi))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 累加" }), "不累加")
    await saveSkill(dialog, calls)

    const plain = {
      kind: "StatChange",
      target: "Caster",
      stat: "PhysicalDamage",
      percent: 5,
      rounds: 0,
    }
    expect(lastSkillPut(calls).levels[0].effects).toEqual([plain, qi[1]])
  })

  // 規格 admin-console「Stacking is not offered where it cannot be saved」：對象是對手（或不是用百分比）時沒有累加
  it.each([
    ["對手", "百分比"],
    ["自己", "固定值"],
  ])("does not offer stacking on a stat change of %s by %s", async (target, mode) => {
    renderSkillPage(alwaysOnWith([{ ...statChange, rounds: 0 }]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 對象" }), target)
    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 方式" }), mode)

    await waitFor(() => expect(effectFields(dialog)).not.toContain("累加"))
  })

  // 規格 admin-console「Stacking is not offered where it cannot be saved」：有發動條件的一級不給累加（例：skill-761 第 1 級的命中 −30%）
  it("does not offer stacking on a stat change of a level with conditions", async () => {
    renderSkillPage([
      skillDto({
        maxLevel: 1,
        levels: [
          skillLevel(1, {
            conditions: [{ kind: "Chance", percent: 100 }],
            effects: [
              { kind: "StatChange", target: "Caster", stat: "HitRating", percent: -30, rounds: 1 },
            ] as never,
          }),
        ],
      }),
    ])
    const dialog = await openSkillEdit()

    await waitFor(() => expect(effectFields(dialog)).toContain("能力"))
    expect(effectFields(dialog)).not.toContain("累加")
  })

  // 同一個情境：有發動條件的一級裡帶累加的能力增減（後端會擋），存檔時不寫 stacking
  it("does not save the layers of a stat change of a level with conditions", async () => {
    const calls = renderSkillPage(skillWith([qi[0]]))
    const dialog = await openSkillEdit()

    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "StatChange", target: "Caster", stat: "PhysicalDamage", percent: 5, rounds: 0 },
    ])
  })

  it("sets the rounds and the reset of a stacking armor ignore", async () => {
    const calls = renderSkillPage(skillWith([armorIgnore]))
    const dialog = await openSkillEdit()

    await setNumber(dialog, "效果 1 累加回合", "3")
    await userEvent.click(within(dialog).getByLabelText("效果 1 落空時歸零"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { ...armorIgnore, stacking: { ...armorIgnore.stacking, rounds: 3, resetOnMiss: true } },
    ])
  })

  it("clears the rounds and the reset of a stacking armor ignore", async () => {
    const calls = renderSkillPage(
      skillWith([
        { ...armorIgnore, stacking: { ...armorIgnore.stacking, rounds: 3, resetOnMiss: true } },
      ]),
    )
    const dialog = await openSkillEdit()

    await userEvent.clear(within(dialog).getByLabelText("效果 1 累加回合"))
    await userEvent.click(within(dialog).getByLabelText("效果 1 落空時歸零"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([armorIgnore])
  })
})

describe("skill level effects of the elemental swordsman parts", () => {
  const previewOf = (expected: unknown[], text: string) => ({
    "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
      effects: JSON.stringify(body.level.effects) === JSON.stringify(expected) ? text : "其他",
      problem: null,
    }),
  })

  // 規格 admin-console「Make a defense element random」：常駐一級的防禦屬性選隨機、打開排除劣勢屬性，預覽顯示後台產生的文字
  it("MakesADefenseElementRandom", async () => {
    const random = {
      kind: "DefenseElement",
      element: "Random",
      excludeDisadvantaged: true,
      rounds: 0,
    }
    const calls = renderSkillPage(
      alwaysOnWith([{ kind: "DefenseElement", element: "Random", rounds: 0 }]),
      previewOf([random], "每回合隨機換上一種防禦屬性（不會是被對手剋制的屬性）"),
    )
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("checkbox", { name: "效果 1 排除劣勢屬性" }))

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "每回合隨機換上一種防禦屬性（不會是被對手剋制的屬性）",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([random])
  })

  // 同一條需求：排除劣勢屬性只在選隨機時出現，換成固定的屬性就不存
  it("OffersTheDisadvantagedSwitchOnlyForARandomElement", async () => {
    const calls = renderSkillPage(
      alwaysOnWith([
        { kind: "DefenseElement", element: "Random", excludeDisadvantaged: true, rounds: 0 },
      ]),
    )
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 屬性" }), "地")

    expect(within(dialog).queryByRole("checkbox", { name: "效果 1 排除劣勢屬性" })).toBeNull()
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "DefenseElement", element: "Earth", rounds: 0 },
    ])
  })

  // 隨機屬性只放在時機攻擊前的常駐一級（與載入時相同）：有發動條件的一級不給
  it("OffersARandomElementOnlyOnAnAlwaysOnLevel", async () => {
    renderSkillPage(skillWith([{ kind: "AttackElement", element: "Fire", rounds: 0 }]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("combobox", { name: "效果 1 屬性" }))

    await waitFor(() => expect(visibleOptions()).toEqual(["地", "水", "火", "木", "風", "毒"]))
  })

  // 規格 admin-console「Add a next-hit effect」：輔助技能有發動條件的一級加下一擊，預覽顯示後台產生的文字
  it("AddsANextHitEffect", async () => {
    const nextHit = { kind: "NextHit", damagePercent: 30, alwaysCritical: true }
    const calls = renderSkillPage(
      skillWith([statChange]),
      previewOf([nextHit], "下一擊傷害 +30%、必定暴擊"),
    )
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "下一擊")
    await setNumber(dialog, "效果 1 傷害 %", "30")
    await userEvent.click(within(dialog).getByRole("checkbox", { name: "效果 1 必定暴擊" }))

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(
        "下一擊傷害 +30%、必定暴擊",
      ),
    )
    expect(within(dialog).queryByLabelText("效果 1 回合")).toBeNull()
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([nextHit])
  })

  // 下一擊只放在輔助技能有發動條件的一級、不在命中後（與載入時相同）
  it.each([
    ["an always-on level", alwaysOnWith([statChange])],
    ["an attack skill", attackSkillWith([statChange])],
  ])("OffersNoNextHitOn %s", async (_name, skills) => {
    renderSkillPage(skills)
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("combobox", { name: "效果 1 種類" }))

    await waitFor(() => expect(visibleOptions()).toContain("能力增減"))
    expect(visibleOptions()).not.toContain("下一擊")
  })

  it("OffersNoNextHitAfterAHit", async () => {
    renderSkillPage(attackSkillWith([statChange]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增命中後的效果" }))
    await userEvent.click(within(dialog).getByRole("combobox", { name: "命中後效果 1 種類" }))

    await waitFor(() => expect(visibleOptions()).toContain("能力增減"))
    expect(visibleOptions()).not.toContain("下一擊")
  })
})

describe("skill level effects of the hexer parts", () => {
  const saved = { exists: true, valid: true, error: null }

  // 規格 admin-console「Add a boost」：常駐一級加強化持續傷害 15%、暴擊不勾，存檔沒有 critical，預覽顯示後台產生的文字
  it("AddsABoost", async () => {
    const boost = { kind: "DamageOverTimeBoost", percent: 15, rounds: 0 }
    const calls = renderSkillPage(alwaysOnWith([statChange]), {
      "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
        effects:
          JSON.stringify(body.level.effects.at(-1)) === JSON.stringify(boost)
            ? "持續傷害 +15%"
            : "其他",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增效果" }))
    await chooseOption(
      within(dialog).getByRole("combobox", { name: "效果 2 種類" }),
      "強化持續傷害",
    )
    await setNumber(dialog, "效果 2 百分比", "15")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent("持續傷害 +15%"),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([statChange, boost])
  })

  // 同一條需求：強化持續傷害只有百分比與暴擊兩格（回合固定 0、不延長、沒有生效時機），勾暴擊存成 critical true
  it("ShowsOnlyThePercentAndTheCriticalSwitchOfABoost", async () => {
    const calls = renderSkillPage(
      alwaysOnWith([{ kind: "DamageOverTimeBoost", percent: 15, rounds: 0 }]),
    )
    const dialog = await openSkillEdit()

    expect(effectFields(dialog).toSorted()).toEqual(["種類", "百分比", "暴擊"].toSorted())
    await userEvent.clear(within(dialog).getByLabelText("效果 1 百分比"))
    await userEvent.click(within(dialog).getByRole("checkbox", { name: "效果 1 暴擊" }))
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "DamageOverTimeBoost", critical: true, rounds: 0 },
    ])
  })

  // 強化持續傷害只放在常駐的一級（與載入時相同）：有發動條件的一級、命中後都不給
  it("OffersTheBoostOnlyOnAnAlwaysOnLevel", async () => {
    renderSkillPage(attackSkillWith([statChange]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("combobox", { name: "效果 1 種類" }))
    await waitFor(() => expect(visibleOptions()).toContain("能力增減"))
    expect(visibleOptions()).not.toContain("強化持續傷害")
    await userEvent.keyboard("{Escape}")
    await userEvent.click(within(dialog).getByRole("button", { name: "新增命中後的效果" }))
    await userEvent.click(within(dialog).getByRole("combobox", { name: "命中後效果 1 種類" }))
    await waitFor(() => expect(visibleOptions()).toContain("持續傷害"))
    expect(visibleOptions()).not.toContain("強化持續傷害")
  })

  // 規格 admin-console「Change the skill chance of 虛弱印記」：skill-802 第 10 級的技能發動機率改成 −40%，存檔與預覽都照新的數字
  it("ChangesTheSkillChanceOf虛弱印記", async () => {
    const weakened = {
      kind: "StatChange",
      target: "Opponent",
      stat: "SkillActivationChance",
      percent: -40,
      rounds: 5,
    }
    const text = "對手技能發動機率 -40%，5 回合"
    const calls = renderSkillPage(
      officialSkills().filter((skill) => skill.id === "skill-802"),
      {
        "PUT /admin/content/skills/skill-802": saved,
        "POST /admin/content/skills/preview": (body: { level: { effects: unknown[] } }) => ({
          effects: body.level.effects.some(
            (effect) => JSON.stringify(effect) === JSON.stringify(weakened),
          )
            ? text
            : "其他",
          problem: null,
        }),
      },
    )
    const dialog = await openSkillEdit("skill-802")
    await userEvent.click(within(dialog).getByText("第 10 級"))
    const level = within(dialog).getByTestId("active-level")

    await setNumber(level, "效果 4 百分比", "-40")

    await waitFor(() => expect(within(level).getByLabelText("效果預覽")).toHaveTextContent(text))
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[9]!.effects[3]).toEqual(weakened)
  })

  // 同一條需求：技能發動機率只能用百分比、不能累加（與載入時相同）
  it("OffersOnlyAPercentForTheSkillChance", async () => {
    renderSkillPage(alwaysOnWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(
      within(dialog).getByRole("combobox", { name: "效果 1 能力" }),
      "技能發動機率",
    )
    await userEvent.click(within(dialog).getByRole("combobox", { name: "效果 1 方式" }))

    // 剛關閉的能力選單還在收合，只看最後打開的方式選單
    await waitFor(() =>
      expect(
        [
          ...[...document.querySelectorAll(".ant-select-dropdown")]
            .at(-1)!
            .querySelectorAll(".ant-select-item-option-content"),
        ].map((option) => option.textContent),
      ).toEqual(["百分比"]),
    )
    expect(within(dialog).queryByRole("combobox", { name: "效果 1 累加" })).toBeNull()
  })

  // 作用在對手的技能發動機率只放在有發動條件的一級（與載入時相同）
  it.each([
    ["an always-on level", alwaysOnWith, false],
    ["a level with conditions", skillWith, true],
  ])("OffersTheOpponentsSkillChanceOn %s: %s", async (_name, skills, offered) => {
    renderSkillPage(skills([{ ...statChange, target: "Opponent" }]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("combobox", { name: "效果 1 能力" }))

    await waitFor(() => expect(visibleOptions()).toContain("物理傷害"))
    expect(visibleOptions().includes("技能發動機率")).toBe(offered)
  })

  // 命中後的效果也一樣：沒有發動條件的一級，命中後不給對手的技能發動機率（後端會拒絕）
  it.each([
    ["an always-on level", [], false],
    ["a level with conditions", undefined, true],
  ])("OffersTheOpponentsSkillChanceOnHitOn %s", async (_name, conditions, offered) => {
    renderSkillPage([
      skillDto({
        role: "Attack",
        maxLevel: 1,
        levels: [
          skillLevel(1, {
            ...(conditions === undefined ? {} : { conditions }),
            strikes: [
              {
                source: "PhysicalDamage",
                percent: 150,
                damageType: "Physical",
                onHit: [{ ...statChange, target: "Opponent" }],
              },
            ] as never,
          }),
        ],
      }),
    ])
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("combobox", { name: "命中後效果 1 能力" }))

    await waitFor(() => expect(visibleOptions()).toContain("物理傷害"))
    expect(visibleOptions().includes("技能發動機率")).toBe(offered)
  })
})

describe("skill level effects of the tamer parts", () => {
  const saved = { exists: true, valid: true, error: null }
  const tamerIds = ["skill-781", "skill-782", "skill-783"]
  const previewing = (match: (effects: Record<string, unknown>[]) => boolean, text: string) => ({
    "POST /admin/content/skills/preview": (body: {
      level: { effects: Record<string, unknown>[] }
    }) => ({
      effects: match(body.level.effects) ? text : "其他",
      problem: null,
    }),
  })
  const renderTamer = (route: Record<string, unknown> = {}) =>
    renderSkillPage(
      officialSkills().filter((skill) => tamerIds.includes(skill.id)),
      {
        ...Object.fromEntries(tamerIds.map((id) => [`PUT /admin/content/skills/${id}`, saved])),
        ...route,
      },
    )
  const openLevel = async (id: string, level: number) => {
    const dialog = await openSkillEdit(id)
    if (level > 1) {
      await userEvent.click(within(dialog).getByText(`第 ${level} 級`))
    }
    return { dialog, level: within(dialog).getByTestId("active-level") }
  }

  it.each([
    ["寵物補一下", ["種類", "百分比", "必定命中", "加成寵物 HP 高於", "加成百分比"]],
    ["寵物登場", ["種類", "擲登場率"]],
    ["替寵物回血", ["種類", "回復最大 HP %"]],
    ["寵物必定行動", ["種類", "回合"]],
    ["寵物回場", ["種類", "次數", "回場最大 HP %"]],
  ])("shows only the fields of %s", async (kindLabel, fields) => {
    renderSkillPage(skillWith([{ kind: "Silence", chance: 10, rounds: 1 }]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), kindLabel)

    await waitFor(() => expect(effectFields(dialog).toSorted()).toEqual(fields.toSorted()))
  })

  // 對象是寵物的能力增減沒有機率、延長、HP 門檻、觸發與開場回合（後端會擋）
  it("shows only the pet's fields for a stat change on the pet", async () => {
    renderSkillPage(skillWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 對象" }), "寵物")

    await waitFor(() =>
      expect(effectFields(dialog).toSorted()).toEqual(
        ["種類", "對象", "能力", "方式", "百分比", "回合"].toSorted(),
      ),
    )
  })

  // 對象是寵物時能力選單只列寵物能用的，含登場率
  it("offers only the pet's stats on the pet", async () => {
    renderSkillPage(skillWith([{ ...statChange, target: "Pet" }]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("combobox", { name: "效果 1 能力" }))

    await waitFor(() => expect(visibleOptions()).toContain("寵物登場率"))
    expect(visibleOptions()).toEqual([
      "物理傷害",
      "魔法傷害",
      "物理護甲",
      "魔法護甲",
      "命中",
      "迴避",
      "物理暴擊",
      "魔法暴擊",
      "物理暴擊抵抗",
      "魔法暴擊抵抗",
      "魔法抵抗",
      "異常狀態抵抗",
      "寵物登場率",
    ])
  })

  // 登場率只能用固定值
  it("saves the entry rate of the pet as an amount", async () => {
    const calls = renderSkillPage(skillWith([{ ...statChange, target: "Pet" }]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 能力" }), "寵物登場率")
    await setNumber(dialog, "效果 1 固定值", "10")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "StatChange", target: "Pet", stat: "EntryRate", amount: 10, rounds: 3 },
    ])
  })

  // 規格 admin-console「Raise the pet's damage of 默契」
  it("raises the pet's damage of 默契 and previews the text", async () => {
    const raised = (effects: Record<string, unknown>[]) =>
      effects.every((effect) => effect.target === "Pet" && effect.percent === 12)
    const calls = renderTamer(previewing(raised, "寵物物理傷害 +12%、寵物魔法傷害 +12%"))
    const { dialog, level } = await openLevel("skill-783", 1)

    await setNumber(level, "效果 1 百分比", "12")
    await setNumber(level, "效果 2 百分比", "12")

    await waitFor(() =>
      expect(within(level).getByLabelText("效果預覽")).toHaveTextContent("寵物物理傷害 +12%"),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0]!.effects).toEqual([
      { kind: "StatChange", target: "Pet", stat: "PhysicalDamage", percent: 12, rounds: 0 },
      { kind: "StatChange", target: "Pet", stat: "MagicDamage", percent: 12, rounds: 0 },
    ])
  })

  // 規格 admin-console「Add the bonus to 夾擊」
  it("adds the bonus to 夾擊 and previews the text", async () => {
    const bonus = { petHitPointsAbove: 50, percent: 30 }
    const text = "寵物補一下 116%（必定命中、寵物 HP 高於 50% 時傷害 +30%）"
    const calls = renderTamer(
      previewing((effects) => JSON.stringify(effects[0]?.bonus) === JSON.stringify(bonus), text),
    )
    const { dialog, level } = await openLevel("skill-781", 9)

    await setNumber(level, "效果 1 加成寵物 HP 高於", "50")
    await setNumber(level, "效果 1 加成百分比", "30")

    await waitFor(() =>
      expect(within(level).getByLabelText("效果預覽")).toHaveTextContent(
        "寵物 HP 高於 50% 時傷害 +30%",
      ),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[8]!.effects[0]).toEqual({
      kind: "PetAssist",
      percent: 116,
      alwaysHit: true,
      bonus,
      rounds: 0,
    })
  })

  it("drops the bonus of 夾擊 when it is cleared", async () => {
    const calls = renderTamer()
    const { dialog, level } = await openLevel("skill-781", 10)

    await userEvent.clear(within(level).getByLabelText("效果 1 加成寵物 HP 高於"))
    await userEvent.clear(within(level).getByLabelText("效果 1 加成百分比"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[9]!.effects[0]).toEqual({
      kind: "PetAssist",
      percent: 120,
      alwaysHit: true,
      rounds: 0,
    })
  })

  it("saves a pet revive chosen from the kinds", async () => {
    const calls = renderSkillPage(alwaysOnWith([statChange]))
    const dialog = await openSkillEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "效果 1 種類" }), "寵物回場")
    await setNumber(dialog, "效果 1 回場最大 HP %", "40")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].effects).toEqual([
      { kind: "PetRevive", uses: 1, percentOfMaximumHitPoints: 40, rounds: 0 },
    ])
  })

  it("offers neither the tamer kinds nor the pet target after a hit", async () => {
    renderSkillPage(
      attackSkillWith([]).map((skill) => ({
        ...skill,
        levels: skill.levels.map((level) => ({
          ...level,
          strikes: level.strikes!.map((strike) => ({ ...strike, onHit: [statChange] })),
        })),
      })) as never,
    )
    const dialog = await openSkillEdit()

    await userEvent.click(within(dialog).getByRole("combobox", { name: "命中後效果 1 種類" }))
    await waitFor(() => expect(visibleOptions()).toContain("能力增減"))
    for (const kind of ["寵物補一下", "寵物登場", "替寵物回血", "寵物必定行動", "寵物回場"]) {
      expect(visibleOptions()).not.toContain(kind)
    }
    await userEvent.keyboard("{Escape}")
    await userEvent.click(within(dialog).getByRole("combobox", { name: "命中後效果 1 對象" }))
    await waitFor(() => expect(visibleOptions()).toContain("對手"))
    expect(visibleOptions()).not.toContain("寵物")
  })
})

// 每種欄位組合都來回一次；用假資料，不讀正式內容
describe("skill round trips", () => {
  it("goes through the converter unchanged for every shape of part", () => {
    const vos = skillsOfEveryShape.map((dto) => SkillConverter.toVo(dto))

    expect(vos).toHaveLength(8)
    expect(vos.map((vo) => SkillConverter.toDto(vo))).toEqual(skillsOfEveryShape)
  })

  it("goes through the form values unchanged for every shape of part", () => {
    const values = skillsOfEveryShape.map((dto) => skillToValues(SkillConverter.toVo(dto)))

    expect(values).toHaveLength(8)
    expect(values.map((value) => SkillConverter.toDto(skillFromValues(value)))).toEqual(
      skillsOfEveryShape,
    )
  })
})
