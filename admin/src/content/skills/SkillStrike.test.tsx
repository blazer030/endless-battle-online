import { cleanup, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { chooseOption, visibleOptions } from "../../test/antd"
import { respond } from "../../test/fetchMock"
import { readOfficialContent } from "../../test/officialContent"
import { lastSkillPut, openSkillEdit, renderSkillPage, saveSkill } from "../../test/skillTestPage"
import { SkillConverter, type SkillDto } from "./SkillConverter"
import { skillFromValues, skillToValues } from "./skillFormValues"
import { skillDto, skillLevel } from "./testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const attackSkill = (levels = [skillLevel(1), skillLevel(2)]) => [
  skillDto({ role: "Attack", maxLevel: levels.length, levels }),
]

type StrikeDto = NonNullable<SkillDto["levels"][number]["strikes"]>[number]

const strike: StrikeDto = {
  source: "PhysicalDamage",
  percent: 150,
  damageType: "True",
}

// 每一級都掛載著，只顯示目前這一級
const activeLevel = (dialog: HTMLElement) => within(dialog).getByTestId("active-level")

const showLevel = async (dialog: HTMLElement, level: number) => {
  await userEvent.click(within(dialog).getByText(`第 ${level} 級`))
  return activeLevel(dialog)
}

// 一級裡的第 n 筆出手
const entry = (level: HTMLElement, index: number) =>
  within(level).getByRole("group", { name: `出手 ${index}` })

const addStrike = async (level: HTMLElement) => {
  await userEvent.click(within(level).getByRole("button", { name: "新增出手" }))
}

const setNumber = async (scope: HTMLElement, label: string, value: string) => {
  const input = within(scope).getByLabelText(label)
  await userEvent.clear(input)
  await userEvent.type(input, value)
}

// 正式內容的一個技能：file 是內容檔裡的樣子，released 是後台讀到的樣子（沒有前置、不掛職業）
const releasedSkill = (id: string) => {
  const { skills } = readOfficialContent("skills.json") as {
    skills: (Omit<SkillDto, "levels" | "jobIds" | "prerequisite"> & {
      levels: (Omit<SkillDto["levels"][number], "learningCost"> & { money: number })[]
    })[]
  }
  const file = skills.find((skill) => skill.id === id)!
  const released: SkillDto = {
    ...file,
    prerequisite: null,
    jobIds: [],
    levels: file.levels.map(({ money, ...level }) => ({ ...level, learningCost: money })),
  }
  return { file, released }
}

describe("skill level strikes", () => {
  // 規格 admin-console「Giving a level a strike」：下數 1 不寫 hits
  it("SkillForm_SavesTheStrikesOfEachLevel", async () => {
    const calls = renderSkillPage(attackSkill())
    const dialog = await openSkillEdit()

    const first = await showLevel(dialog, 1)
    await addStrike(first)
    await setNumber(entry(first, 1), "倍率", "150")
    await setNumber(entry(first, 1), "下數", "1")
    await chooseOption(within(entry(first, 1)).getByRole("combobox", { name: "傷害類型" }), "真實")
    const second = await showLevel(dialog, 2)
    await addStrike(second)
    await saveSkill(dialog, calls)

    const levels = lastSkillPut(calls).levels
    expect(levels[0]!.strikes).toEqual([strike])
    expect(levels[1]!.strikes).toEqual([
      { source: "PhysicalDamage", percent: 100, damageType: "Physical" },
    ])
  })

  // 規格 admin-console「Two entries are saved in order」：第一筆 hits 2、第二筆不帶 hits
  it("SkillForm_SavesTwoEntriesInOrder", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1)]))
    const dialog = await openSkillEdit()
    const level = activeLevel(dialog)

    await addStrike(level)
    await setNumber(entry(level, 1), "倍率", "80")
    await setNumber(entry(level, 1), "下數", "2")
    await addStrike(level)
    await setNumber(entry(level, 2), "倍率", "200")
    await chooseOption(within(entry(level, 2)).getByRole("combobox", { name: "傷害類型" }), "真實")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strikes).toEqual([
      { source: "PhysicalDamage", percent: 80, hits: 2, damageType: "Physical" },
      { source: "PhysicalDamage", percent: 200, damageType: "True" },
    ])
  })

  // 規格 admin-console「A stat source asks for the judged side」：判定只出現在那一筆
  it("SkillForm_StatSourceAsksForTheJudgedSide", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike, strike] })]))
    const dialog = await openSkillEdit()
    const level = activeLevel(dialog)
    expect(within(level).queryByRole("combobox", { name: "判定" })).not.toBeInTheDocument()

    await chooseOption(within(entry(level, 2)).getByRole("combobox", { name: "來源" }), "精神")
    expect(
      within(entry(level, 1)).queryByRole("combobox", { name: "判定" }),
    ).not.toBeInTheDocument()
    await chooseOption(within(entry(level, 2)).getByRole("combobox", { name: "判定" }), "魔法")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strikes).toEqual([
      strike,
      { ...strike, source: "Spirit", judgedAs: "Magic" },
    ])
  })

  // 規格 admin-console「A level with strikes needs no other effect」：有出手時可以把效果刪到一個不剩
  it("SkillForm_SavesAStrikeOnlyLevel", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1)]))
    const dialog = await openSkillEdit()
    const level = activeLevel(dialog)

    await addStrike(level)
    await userEvent.click(within(level).getByRole("button", { name: "刪除效果 1" }))
    await saveSkill(dialog, calls)

    const saved = lastSkillPut(calls).levels[0]!
    expect(saved.effects).toEqual([])
    expect(saved.strikes).toHaveLength(1)
  })

  // 倍率不能超過 10000（與載入時相同）：填 10001 不送出
  it("SkillForm_RefusesAPercentOver10000", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()

    await setNumber(entry(activeLevel(dialog), 1), "倍率", "10001")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() =>
      expect(entry(activeLevel(dialog), 1)).toHaveTextContent("倍率不能超過 10000"),
    )
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
  })

  // 倍率必須大於 0：填 0 在表單就擋下
  it("SkillForm_RefusesAZeroPercent", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()

    await setNumber(entry(activeLevel(dialog), 1), "倍率", "0")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(entry(activeLevel(dialog), 1)).toHaveTextContent("倍率必須大於 0"))
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
  })

  it("SkillForm_OffersNoStrikeForASupportSkill", async () => {
    renderSkillPage([skillDto({ role: "Support" })])
    const dialog = await openSkillEdit()

    expect(within(dialog).queryByRole("button", { name: "新增出手" })).not.toBeInTheDocument()
  })

  // 移除到一筆不剩：該級沒有 strikes
  it("SkillForm_LevelWithEveryEntryRemovedHasNoStrikes", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(activeLevel(dialog)).getByRole("button", { name: "移除出手 1" }))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]).not.toHaveProperty("strikes")
  })

  // 規格 admin-console「Strikes on only some levels are refused」：顯示檢查失敗的訊息
  it("SkillForm_ShowsTheRefusedStrike", async () => {
    const message = "技能 skill-1 的出手設定（strikes）必須每一級都有或都沒有"
    const calls = renderSkillPage(attackSkill(), {
      "PUT /admin/content/skills/skill-1": respond(400, { field: "levels", message }),
    })
    const dialog = await openSkillEdit()

    await addStrike(activeLevel(dialog))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[1]).not.toHaveProperty("strikes")
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(message))
  })

  // 一筆出手裡的第 n 列調整
  const adjustment = (strikeEntry: HTMLElement, index: number) =>
    within(strikeEntry).getByRole("group", { name: `調整 ${index}` })

  const addAdjustment = async (strikeEntry: HTMLElement, kind: string) => {
    await userEvent.click(within(strikeEntry).getByRole("button", { name: "新增調整" }))
    const rows = within(strikeEntry).getAllByRole("group", { name: /^調整 \d+$/ })
    const row = rows.at(-1)!
    await chooseOption(within(row).getByRole("combobox", { name: "種類" }), kind)
    return row
  }

  // 規格 admin-console「Adding an adjustment」
  it("SkillForm_SavesAnAdjustment", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    const row = await addAdjustment(first, "命中率")
    await setNumber(row, "百分點", "-10")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strikes).toEqual([
      { ...strike, modifiers: [{ kind: "HitRate", amount: -10 }] },
    ])
  })

  // 規格 admin-console「An adjustment with a chance」
  it("SkillForm_SavesAnAdjustmentWithAChance", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    const row = await addAdjustment(first, "傷害倍率")
    await setNumber(row, "百分比", "150")
    await setNumber(row, "機率", "50")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strikes![0]!.modifiers).toEqual([
      { kind: "DamageMultiplier", percent: 150, chance: 50 },
    ])
  })

  // 規格 admin-console「Add a true damage share to a strike」：存成 { kind: TrueDamageShare, percent: 30 }，預覽的出手那一段帶後台產生的文字
  it("AddsATrueDamageShare", async () => {
    const physical: StrikeDto = { source: "PhysicalDamage", percent: 100, damageType: "Physical" }
    const share = { kind: "TrueDamageShare", percent: 30 }
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [physical] })]), {
      "POST /admin/content/skills/preview": (body: {
        level: { strikes?: { modifiers?: unknown[] }[] }
      }) => ({
        effects:
          JSON.stringify(body.level.strikes?.[0]?.modifiers) === JSON.stringify([share])
            ? "造成 100% 物理傷害（30% 轉為真實傷害）"
            : "其他",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    const row = await addAdjustment(first, "一部分轉真實傷害")
    await setNumber(row, "百分比", "30")

    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent("30% 轉為真實傷害"),
    )
    expect(within(row).queryByLabelText("機率")).toBeNull()
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0]!.strikes).toEqual([{ ...physical, modifiers: [share] }])
  })

  // 規格 admin-console「Change the threshold of 要害狙擊」：傷害倍率的門檻改成 40，存成帶 opponentHitPointsBelow 的調整；清空就不寫
  it("SkillForm_SavesTheOpponentHitPointsThresholdOfAMultiplier", async () => {
    const multiplied: StrikeDto = {
      ...strike,
      modifiers: [{ kind: "DamageMultiplier", percent: 130, opponentHitPointsBelow: 30 }],
    }
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [multiplied] })]))
    const dialog = await openSkillEdit()
    const row = adjustment(entry(activeLevel(dialog), 1), 1)

    await setNumber(row, "對手 HP 低於", "40")
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0]!.strikes![0]!.modifiers).toEqual([
      { kind: "DamageMultiplier", percent: 130, opponentHitPointsBelow: 40 },
    ])
  })

  it("SkillForm_DropsAClearedOpponentHitPointsThreshold", async () => {
    const multiplied: StrikeDto = {
      ...strike,
      modifiers: [{ kind: "DamageMultiplier", percent: 130, opponentHitPointsBelow: 30 }],
    }
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [multiplied] })]))
    const dialog = await openSkillEdit()
    const row = adjustment(entry(activeLevel(dialog), 1), 1)

    await userEvent.clear(within(row).getByLabelText("對手 HP 低於"))
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0]!.strikes![0]!.modifiers).toEqual([
      { kind: "DamageMultiplier", percent: 130 },
    ])
  })

  // 規格 admin-console「Clear the condition of 聖光」：取消「對手 HP 比例高於自己」，存成只剩百分比的傷害倍率
  it("SkillForm_ClearsTheOpponentShareConditionOfAMultiplier", async () => {
    const multiplied: StrikeDto = {
      ...strike,
      modifiers: [{ kind: "DamageMultiplier", percent: 125, opponentHitPointsShareAboveOwn: true }],
    }
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [multiplied] })]), {
      "POST /admin/content/skills/preview": (body: {
        level: { strikes: { modifiers: unknown[] }[] }
      }) => ({
        effects:
          JSON.stringify(body.level.strikes[0].modifiers) ===
          JSON.stringify([{ kind: "DamageMultiplier", percent: 125 }])
            ? "造成 150% 物理傷害（傷害 ×1.25）"
            : "其他",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit()
    const row = adjustment(entry(activeLevel(dialog), 1), 1)

    expect(within(row).getByLabelText("對手 HP 比例高於自己")).toBeChecked()
    await userEvent.click(within(row).getByLabelText("對手 HP 比例高於自己"))
    await waitFor(() =>
      expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent("傷害 ×1.25"),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0]!.strikes![0]!.modifiers).toEqual([
      { kind: "DamageMultiplier", percent: 125 },
    ])
  })

  it("SkillForm_SetsTheOpponentShareConditionOfAMultiplier", async () => {
    const multiplied: StrikeDto = {
      ...strike,
      modifiers: [{ kind: "DamageMultiplier", percent: 125 }],
    }
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [multiplied] })]))
    const dialog = await openSkillEdit()

    await userEvent.click(
      within(adjustment(entry(activeLevel(dialog), 1), 1)).getByLabelText("對手 HP 比例高於自己"),
    )
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0]!.strikes![0]!.modifiers).toEqual([
      { kind: "DamageMultiplier", percent: 125, opponentHitPointsShareAboveOwn: true },
    ])
  })

  // 門檻只給傷害倍率
  it("SkillForm_OffersTheThresholdOnlyOnAMultiplier", async () => {
    const critical: StrikeDto = { ...strike, modifiers: [{ kind: "CriticalChance", amount: 10 }] }
    renderSkillPage(attackSkill([skillLevel(1, { strikes: [critical] })]))
    const dialog = await openSkillEdit()

    expect(
      within(adjustment(entry(activeLevel(dialog), 1), 1)).queryByLabelText("對手 HP 低於"),
    ).toBeNull()
    expect(
      within(adjustment(entry(activeLevel(dialog), 1), 1)).queryByLabelText("對手 HP 比例高於自己"),
    ).toBeNull()
  })

  // 規格 admin-console「Kinds that do not fit are not offered」：魔法傷害、已有必定暴擊 → 不給命中率、必定命中、必定暴擊
  it("SkillForm_OffersOnlyKindsThatFit", async () => {
    const magic: StrikeDto = {
      source: "MagicDamage",
      percent: 100,
      damageType: "Magic",
      modifiers: [{ kind: "AlwaysCritical" }],
    }
    renderSkillPage(attackSkill([skillLevel(1, { strikes: [magic] })]))
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    await userEvent.click(within(first).getByRole("button", { name: "新增調整" }))
    await userEvent.click(within(adjustment(first, 2)).getByRole("combobox", { name: "種類" }))

    await waitFor(() =>
      expect(visibleOptions()).toEqual([
        "傷害倍率",
        "暴擊率",
        "無視護甲",
        "每消耗 1 SP 加傷害",
        "一部分轉真實傷害",
      ]),
    )
  })

  // 真實傷害的一筆不給無視護甲與一部分轉真實傷害
  it("SkillForm_OffersNoIgnoreArmorOnATrueStrike", async () => {
    renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    await userEvent.click(within(first).getByRole("button", { name: "新增調整" }))
    await userEvent.click(within(adjustment(first, 1)).getByRole("combobox", { name: "種類" }))

    await waitFor(() =>
      expect(visibleOptions()).toEqual([
        "傷害倍率",
        "命中率",
        "暴擊率",
        "必定命中",
        "必定暴擊",
        "每消耗 1 SP 加傷害",
      ]),
    )
  })

  // 缺陷：兩面與普通攻擊的一筆沒有傷害類型、也沒有固定的判定面，換過來時不能沿用前一個來源留下的魔法判定與真實傷害，
  // 後端允許的調整都要給（與載入時相同）
  it.each(["物理與魔法傷害", "普通攻擊"])(
    "SkillForm_OffersEveryKindAfterSwitchingTo %s",
    async (source) => {
      const magicTrue: StrikeDto = { source: "MagicDamage", percent: 100, damageType: "True" }
      renderSkillPage(attackSkill([skillLevel(1, { strikes: [magicTrue] })]))
      const dialog = await openSkillEdit()
      const first = entry(activeLevel(dialog), 1)

      await chooseOption(within(first).getByRole("combobox", { name: "來源" }), source)
      await userEvent.click(within(first).getByRole("button", { name: "新增調整" }))
      await userEvent.click(within(adjustment(first, 1)).getByRole("combobox", { name: "種類" }))

      // 剛關上的來源下拉選單可能還在畫面上，只確認每一種調整都有
      await waitFor(() =>
        expect(visibleOptions()).toEqual(
          expect.arrayContaining([
            "傷害倍率",
            "命中率",
            "暴擊率",
            "必定命中",
            "必定暴擊",
            "無視護甲",
            "每消耗 1 SP 加傷害",
            "一部分轉真實傷害",
          ]),
        ),
      )
    },
  )

  // 規格 admin-console「Empty lists are not written」
  it("SkillForm_WritesNoEmptyAdjustmentOrOnHitList", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()

    await saveSkill(dialog, calls)

    const saved = lastSkillPut(calls).levels[0]!.strikes![0]!
    expect(saved).not.toHaveProperty("modifiers")
    expect(saved).not.toHaveProperty("onHit")
  })

  // 讀進來的調整原樣存回
  it("SkillForm_KeepsTheAdjustmentsItRead", async () => {
    const adjusted: StrikeDto = {
      ...strike,
      damageType: "Physical",
      modifiers: [
        { kind: "IgnoreArmor", percent: 30 },
        { kind: "CriticalChance", amount: 10, chance: 40 },
        { kind: "AlwaysHit" },
      ],
    }
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [adjusted] })]))
    const dialog = await openSkillEdit()

    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strikes).toEqual([adjusted])
  })

  // 規格 admin-console「An effect on hit」：沿用效果欄位
  it("SkillForm_SavesAnEffectOnHit", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    await userEvent.click(within(first).getByRole("button", { name: "新增命中後的效果" }))
    await chooseOption(within(first).getByRole("combobox", { name: "命中後效果 1 對象" }), "對手")
    await chooseOption(
      within(first).getByRole("combobox", { name: "命中後效果 1 能力" }),
      "物理護甲",
    )
    await setNumber(first, "命中後效果 1 百分比", "-20")
    await setNumber(first, "命中後效果 1 回合", "3")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strikes![0]!.onHit).toEqual([
      { kind: "StatChange", target: "Opponent", stat: "PhysicalArmor", percent: -20, rounds: 3 },
    ])
  })

  // 命中後的效果沒有連擊
  it("SkillForm_OffersNoMultiHitOnHit", async () => {
    renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    await userEvent.click(within(first).getByRole("button", { name: "新增命中後的效果" }))
    await userEvent.click(within(first).getByRole("combobox", { name: "命中後效果 1 種類" }))

    await waitFor(() => expect(visibleOptions()).toContain("暈眩"))
    expect(visibleOptions()).not.toContain("連擊")
  })

  // 讀進來的命中後效果原樣存回
  it("SkillForm_KeepsTheEffectsOnHitItRead", async () => {
    const withOnHit: StrikeDto = {
      ...strike,
      onHit: [
        { kind: "Stun", chance: 30, rounds: 1 },
        { kind: "Restore", resource: "HitPoints", percentOfDamage: 50, rounds: 0 },
      ],
    }
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [withOnHit] })]))
    const dialog = await openSkillEdit()

    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strikes).toEqual([withOnHit])
  })

  // 規格 admin-console「Effect timing」
  it("SkillForm_SavesTheEffectTiming", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()
    const level = activeLevel(dialog)

    await chooseOption(within(level).getByRole("combobox", { name: "效果 1 生效時機" }), "全部命中")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.effects[0]).toEqual({
      kind: "StatChange",
      target: "Caster",
      stat: "PhysicalDamage",
      percent: 1,
      rounds: 3,
      when: "AllStrikesHit",
    })
  })

  // 生效時機預設是發動時，存檔不寫 when；讀進來的時機原樣存回
  it("SkillForm_KeepsTheEffectTimingItRead", async () => {
    const level = skillLevel(1, { strikes: [strike] })
    const waiting = { ...level.effects[0]!, when: "AnyStrikeHit" as const }
    const calls = renderSkillPage(
      attackSkill([{ ...level, effects: [level.effects[0]!, waiting] }]),
    )
    const dialog = await openSkillEdit()

    expect(
      within(activeLevel(dialog))
        .getByRole("combobox", { name: "效果 1 生效時機" })
        .closest(".ant-select"),
    ).toHaveTextContent("發動時")
    await saveSkill(dialog, calls)

    const effects = lastSkillPut(calls).levels[0]!.effects
    expect(effects[0]).not.toHaveProperty("when")
    expect(effects[1]).toEqual(waiting)
  })

  // 沒有出手的一級不顯示生效時機
  it("SkillForm_ShowsNoTimingWithoutStrikes", async () => {
    renderSkillPage(attackSkill([skillLevel(1)]))
    const dialog = await openSkillEdit()

    expect(
      within(activeLevel(dialog)).queryByRole("combobox", { name: "效果 1 生效時機" }),
    ).not.toBeInTheDocument()
  })

  // 規格 admin-console「Timing goes away with the strikes」
  it("SkillForm_DropsTheTimingWithTheStrikes", async () => {
    const level = skillLevel(1, { strikes: [strike] })
    const waiting = { ...level.effects[0]!, when: "AllStrikesHit" as const }
    const calls = renderSkillPage(attackSkill([{ ...level, effects: [waiting] }]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(activeLevel(dialog)).getByRole("button", { name: "移除出手 1" }))
    await saveSkill(dialog, calls)

    const saved = lastSkillPut(calls).levels[0]!
    expect(saved).not.toHaveProperty("strikes")
    expect(saved.effects[0]).not.toHaveProperty("when")
  })
})

// tier-one-job-skills 的新零件（規格 admin-console「The skill form edits the tier-one parts」）
describe("skill level strikes of the tier-one parts", () => {
  const adjustment = (strikeEntry: HTMLElement, index: number) =>
    within(strikeEntry).getByRole("group", { name: `調整 ${index}` })

  // 規格「A normal-attack strike has no type fields」
  it("SkillForm_NormalAttackHasNoTypeFields", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    await chooseOption(within(first).getByRole("combobox", { name: "來源" }), "普通攻擊")

    await waitFor(() =>
      expect(within(first).queryByRole("combobox", { name: "傷害類型" })).not.toBeInTheDocument(),
    )
    expect(within(first).queryByRole("combobox", { name: "判定" })).not.toBeInTheDocument()
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].strikes).toEqual([
      { source: "NormalAttack", percent: 150 },
    ])
  })

  it("SkillForm_SavesDamagePerSkillPointSpentWithoutAChance", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    await userEvent.click(within(first).getByRole("button", { name: "新增調整" }))
    const row = adjustment(first, 1)
    await setNumber(row, "機率", "50")
    await chooseOption(within(row).getByRole("combobox", { name: "種類" }), "每消耗 1 SP 加傷害")

    await waitFor(() => expect(within(row).queryByLabelText("機率")).not.toBeInTheDocument())
    await setNumber(row, "百分比", "1.4")
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0].strikes).toEqual([
      { ...strike, modifiers: [{ kind: "DamagePerSkillPointSpent", percent: 1.4 }] },
    ])
  })

  // 規格 admin-console「Setting a two-sided strike」：選兩面時顯示物理、魔法兩個倍率，藏起單一倍率、傷害類型、判定；
  // 存檔只帶兩個倍率，重新打開時兩個值還在
  it("SkillForm_SavesATwoSidedStrike", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    await chooseOption(within(first).getByRole("combobox", { name: "來源" }), "物理與魔法傷害")

    await waitFor(() => expect(within(first).queryByLabelText("倍率")).not.toBeInTheDocument())
    expect(within(first).queryByRole("combobox", { name: "傷害類型" })).not.toBeInTheDocument()
    expect(within(first).queryByRole("combobox", { name: "判定" })).not.toBeInTheDocument()
    await setNumber(first, "物理倍率", "90")
    await setNumber(first, "魔法倍率", "120")
    await saveSkill(dialog, calls)
    const saved = lastSkillPut(calls).levels[0]!.strikes
    expect(saved).toEqual([{ source: "BothDamage", physicalPercent: 90, magicPercent: 120 }])

    cleanup()
    renderSkillPage(attackSkill([skillLevel(1, { strikes: saved })]))
    const reopened = entry(activeLevel(await openSkillEdit()), 1)
    expect(within(reopened).getByLabelText("物理倍率")).toHaveValue("90")
    expect(within(reopened).getByLabelText("魔法倍率")).toHaveValue("120")
  })

  // 規格 content-draft「A two-sided strike round-trips」：正式內容的元素斬在 StrictMode 下（開發時 admin 的跑法）打開，
  // 兩個倍率都在，原樣存回的出手不變
  it("SkillForm_KeepsTheReleasedTwoSidedStrikesUnderStrictMode", async () => {
    const { file, released } = releasedSkill("skill-791")
    const calls = renderSkillPage(
      [released],
      { "PUT /admin/content/skills/skill-791": { exists: true, valid: true, error: null } },
      { strictMode: true },
    )
    const dialog = await openSkillEdit("skill-791")
    const first = entry(activeLevel(dialog), 1)

    expect(within(first).getByLabelText("物理倍率")).toHaveValue("90")
    expect(within(first).getByLabelText("魔法倍率")).toHaveValue("90")
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels.map((level) => level.strikes)).toEqual(
      file.levels.map((level) => level.strikes),
    )
  })

  // 最小重現：StrictMode 下打開兩面的出手，兩個倍率還在
  it("SkillForm_ShowsTwoSidedPercentagesUnderStrictMode", async () => {
    const twoSided = { source: "BothDamage", physicalPercent: 90, magicPercent: 120 } as StrikeDto
    renderSkillPage(attackSkill([skillLevel(1, { strikes: [twoSided] })]), {}, { strictMode: true })
    const first = entry(activeLevel(await openSkillEdit()), 1)

    expect(within(first).getByLabelText("物理倍率")).toHaveValue("90")
    expect(within(first).getByLabelText("魔法倍率")).toHaveValue("120")
  })

  // 規格 admin-console「Switching away clears the two percentages」：改回物理傷害後不再送出那兩個倍率
  it("SkillForm_SwitchingAwayFromTwoSidedDropsItsPercentages", async () => {
    const twoSided = { source: "BothDamage", physicalPercent: 90, magicPercent: 120 } as StrikeDto
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [twoSided] })]))
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    await chooseOption(within(first).getByRole("combobox", { name: "來源" }), "物理傷害")
    await setNumber(first, "倍率", "150")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strikes).toEqual([
      { source: "PhysicalDamage", percent: 150, damageType: "Physical" },
    ])
  })

  // 普通攻擊命中後的輔助技能每一級都有出手
  it("SkillForm_OffersStrikesForAFollowUpSkill", async () => {
    const followUp = { source: "NormalAttack", percent: 30 } as StrikeDto
    const calls = renderSkillPage([
      skillDto({
        role: "Support",
        timing: "AfterNormalAttackHit",
        maxLevel: 1,
        levels: [skillLevel(1, { strikes: [followUp] })],
      }),
    ])
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    await setNumber(first, "倍率", "40")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].strikes).toEqual([{ ...followUp, percent: 40 }])
  })
})

describe("skill level strikes of the swordsman parts", () => {
  const waiting: StrikeDto = { ...strike, when: "AllPreviousStrikesHit" }

  // 規格 admin-console「Edit the third hit of 十字斬」
  it("SkillForm_RemovesTheWaitOfTheThirdEntry", async () => {
    const calls = renderSkillPage(
      attackSkill([skillLevel(1, { strikes: [strike, strike, waiting] })]),
    )
    const dialog = await openSkillEdit()
    const third = entry(activeLevel(dialog), 3)

    await chooseOption(within(third).getByRole("combobox", { name: "出手條件" }), "照常出手")
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].strikes).toEqual([strike, strike, strike])
  })

  it("SkillForm_KeepsTheWaitItRead", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike, waiting] })]))
    const dialog = await openSkillEdit()
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].strikes).toEqual([strike, waiting])
  })

  it("SkillForm_SetsTheWaitOfASecondEntry", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike, strike] })]))
    const dialog = await openSkillEdit()
    const second = entry(activeLevel(dialog), 2)

    await chooseOption(
      within(second).getByRole("combobox", { name: "出手條件" }),
      "前面全部命中才出手",
    )
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].strikes).toEqual([strike, waiting])
  })

  // 移除第一筆後，原本等前面命中的那筆變成第一筆：不再寫出 when（第一筆不能有，存檔會被擋）
  it("SkillForm_DropsTheWaitOfAnEntryThatBecomesFirst", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike, waiting] })]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(activeLevel(dialog)).getByRole("button", { name: "移除出手 1" }))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0].strikes).toEqual([strike])
  })

  it("SkillValues_WriteNoWaitOnTheFirstEntry", () => {
    const values = skillToValues(
      SkillConverter.toVo(attackSkill([skillLevel(1, { strikes: [strike, waiting] })])[0]!),
    )
    const [, second] = values.levels[0]!.strikes

    const skill = skillFromValues({
      ...values,
      levels: [{ ...values.levels[0]!, strikes: [second!] }],
    })

    expect(skill.levels[0]!.strikes).toEqual([{ ...strike }])
  })

  it("SkillForm_OffersNoWaitOnTheFirstEntry", async () => {
    renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike, strike] })]))
    const dialog = await openSkillEdit()

    expect(
      within(entry(activeLevel(dialog), 1)).queryByRole("combobox", { name: "出手條件" }),
    ).toBeNull()
  })
})

describe("skill level strikes of the fighter parts", () => {
  const meteor: StrikeDto = {
    source: "PhysicalDamage",
    percent: 64,
    hits: 5,
    damageType: "Physical",
    countsAsNormalAttack: true,
  }
  const sixth: StrikeDto = {
    source: "PhysicalDamage",
    percent: 150,
    damageType: "Physical",
    when: "AllPreviousStrikesHit",
    countsAsNormalAttack: true,
  }

  // 規格 admin-console「Take the flag off the sixth hit of 流星拳」：第二筆關掉標記後存檔，第二筆沒有 countsAsNormalAttack、第一筆還在；
  // 預覽顯示後台產生的出手句
  it("SkillForm_TakesTheFlagOffTheSixthHit", async () => {
    const line = "造成 5 次 64% 物理傷害（視為普通攻擊），全部命中後再造成 150% 物理傷害"
    const unflagged: StrikeDto = {
      source: "PhysicalDamage",
      percent: 150,
      damageType: "Physical",
      when: "AllPreviousStrikesHit",
    }
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [meteor, sixth] })]), {
      "POST /admin/content/skills/preview": (body: { level: { strikes: unknown[] } }) => ({
        effects:
          JSON.stringify(body.level.strikes) === JSON.stringify([meteor, unflagged])
            ? line
            : "其他",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit()
    const level = activeLevel(dialog)

    expect(within(entry(level, 1)).getByLabelText("視為普通攻擊")).toBeChecked()
    expect(within(entry(level, 2)).getByLabelText("視為普通攻擊")).toBeChecked()
    await userEvent.click(within(entry(level, 2)).getByLabelText("視為普通攻擊"))
    await waitFor(() => expect(within(dialog).getByLabelText("效果預覽")).toHaveTextContent(line))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strikes).toEqual([meteor, unflagged])
  })

  it("SkillForm_PutsTheFlagOnAStrike", async () => {
    const calls = renderSkillPage(attackSkill([skillLevel(1, { strikes: [strike] })]))
    const dialog = await openSkillEdit()

    await userEvent.click(within(entry(activeLevel(dialog), 1)).getByLabelText("視為普通攻擊"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strikes).toEqual([
      { ...strike, countsAsNormalAttack: true },
    ])
  })

  it("SkillForm_KeepsTheFlagThroughTheFormValues", () => {
    const dto = attackSkill([skillLevel(1, { strikes: [meteor, sixth] })])[0]!

    expect(SkillConverter.toDto(skillFromValues(skillToValues(SkillConverter.toVo(dto))))).toEqual(
      dto,
    )
  })
})

describe("skill strikes of the hexer parts", () => {
  const saved = { exists: true, valid: true, error: null }
  const layered = {
    kind: "DamageOverTime",
    scaling: [{ basis: "MagicDamage", ratio: 0.1 }],
    rounds: 4,
  }

  // 規格 admin-console「Raise the layer limit of 施毒」：skill-801 第 1 級的層數上限 5 改 6，存檔的效果與預覽都照新的上限
  it("RaisesTheLayerLimitOf施毒", async () => {
    const text = "命中後 每層每回合造成 魔法傷害×10% 傷害，4 回合（每次 1 層，最多 6 層）"
    const calls = renderSkillPage([releasedSkill("skill-801").released], {
      "PUT /admin/content/skills/skill-801": saved,
      "POST /admin/content/skills/preview": (body: {
        level: { strikes?: { onHit?: { layers?: { maximum: number } }[] }[] }
      }) => ({
        effects: body.level.strikes?.[0]?.onHit?.[0]?.layers?.maximum === 6 ? text : "其他",
        problem: null,
      }),
    })
    const dialog = await openSkillEdit("skill-801")
    const level = activeLevel(dialog)

    await setNumber(entry(level, 1), "命中後效果 1 層數上限", "6")

    await waitFor(() => expect(within(level).getByLabelText("效果預覽")).toHaveTextContent(text))
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels[0]!.strikes![0]!.onHit).toEqual([
      { ...layered, layers: { perApplication: 1, maximum: 6 } },
    ])
  })

  // 同一條需求：兩格都清空就不再疊層
  it("ClearsTheLayers", async () => {
    const calls = renderSkillPage(
      attackSkill([
        skillLevel(1, {
          strikes: [
            { ...strike, onHit: [{ ...layered, layers: { perApplication: 1, maximum: 5 } }] },
          ] as StrikeDto[],
        }),
      ]),
    )
    const dialog = await openSkillEdit()
    const first = entry(activeLevel(dialog), 1)

    await userEvent.clear(within(first).getByLabelText("命中後效果 1 每次層數"))
    await userEvent.clear(within(first).getByLabelText("命中後效果 1 層數上限"))
    await saveSkill(dialog, calls)

    expect(lastSkillPut(calls).levels[0]!.strikes![0]!.onHit).toEqual([layered])
  })

  // 後台在 StrictMode 下（開發時 admin 的跑法）打開正式的 skill-801：layers 兩個數字都在，原樣存回的出手和內容檔相同
  it("SkillForm_KeepsTheReleasedLayersUnderStrictMode", async () => {
    const { file, released } = releasedSkill("skill-801")
    const calls = renderSkillPage(
      [released],
      { "PUT /admin/content/skills/skill-801": saved },
      { strictMode: true },
    )
    const dialog = await openSkillEdit("skill-801")
    const first = entry(activeLevel(dialog), 1)

    expect(within(first).getByLabelText("命中後效果 1 每次層數")).toHaveValue("1")
    expect(within(first).getByLabelText("命中後效果 1 層數上限")).toHaveValue("5")
    await saveSkill(dialog, calls)
    expect(lastSkillPut(calls).levels.map((level) => level.strikes)).toEqual(
      file.levels.map((level) => level.strikes),
    )
  })
})
