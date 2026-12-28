import { describe, expect, it } from "vitest"
import { makeCharacter, makeJobChoice } from "../test/fixtures"
import {
  abilityRows,
  characterRevealOrigin,
  characterSummary,
  combatSingleRows,
  combatTableRows,
  loadingSummary,
  portraitOffset,
} from "./characterScreen"
import { CreationOptionsVo } from "./creationOptions"

const options = CreationOptionsVo.create({
  sexes: [
    { id: 1, name: "男" },
    { id: 2, name: "女" },
  ],
  births: [{ id: 1, name: "中央大陸" }],
})

describe("characterScreen", () => {
  // 規格 character-screen「Summary values」：熟練度取職業清單裡現職那一筆
  it("characterSummary_ShowsEveryValue", () => {
    const character = makeCharacter({
      name: "收尾者",
      level: 162,
      jobId: "job-6",
      jobName: "戰士",
      sex: 1,
      birth: 1,
      healthPoints: 6212,
      manaPoints: 980,
      experience: 42000,
      nextLevelExperience: 100000,
      stats: { ...makeCharacter().stats, maxHealthPoints: 9640, maxManaPoints: 1205 },
    })
    const jobs = [
      makeJobChoice({
        id: "job-7",
        proficiencyLevel: 5,
        proficiencyInLevel: 0,
        proficiencyForNextLevel: null,
      }),
      makeJobChoice({
        id: "job-6",
        proficiencyLevel: 2,
        proficiencyInLevel: 2450,
        proficiencyForNextLevel: 9000,
      }),
    ]

    expect(characterSummary(character, options, jobs)).toEqual({
      name: "收尾者",
      jobName: "戰士",
      level: "Lv 162",
      origin: "男・中央大陸",
      proficiency: { level: "Lv 2", text: "2,450 / 9,000", ratio: 0.27 },
      healthPoints: { text: "6,212 / 9,640", ratio: 6212 / 9640 },
      manaPoints: { text: "980 / 1,205", ratio: 980 / 1205 },
      experience: { text: "42%", ratio: 0.42 },
    })
  })

  // 條跟文字一樣無條件捨去
  it("characterSummary_ExperienceBarMatchesItsText", () => {
    const character = makeCharacter({ experience: 42_900, nextLevelExperience: 100_000 })

    expect(characterSummary(character, options, []).experience).toEqual({
      text: "42%",
      ratio: 0.42,
    })
  })

  // 規格「Proficiency at level 5」「Proficiency at level 0」；清單裡沒有現職時不寫
  it("characterSummary_ProficiencyAtLevelZeroAndFive", () => {
    const character = makeCharacter({ jobId: "job-6" })
    const at = (overrides: Parameters<typeof makeJobChoice>[0]) =>
      characterSummary(character, options, [makeJobChoice({ id: "job-6", ...overrides })])
        .proficiency

    expect(
      at({ proficiencyLevel: 0, proficiencyInLevel: 1260, proficiencyForNextLevel: 4000 }),
    ).toEqual({
      level: "Lv 0",
      text: "1,260 / 4,000",
      ratio: 0.31,
    })
    expect(
      at({ proficiencyLevel: 5, proficiencyInLevel: 0, proficiencyForNextLevel: null }),
    ).toEqual({
      level: "Lv Max",
      text: "",
      ratio: 1,
    })
    expect(characterSummary(character, options, []).proficiency).toEqual({
      level: "",
      text: "",
      ratio: 0,
    })
  })

  // 規格「Loading」：名字與數字都寫「—」、條是空的
  it("loading_ShowsDashesInPlaceOfEveryValue", () => {
    expect(loadingSummary.name).toBe("—")
    expect(loadingSummary.level).toBe("Lv —")
    expect(loadingSummary.healthPoints).toEqual({ text: "—", ratio: 0 })
    expect(abilityRows(null).map(({ value }) => value)).toEqual(["—", "—", "—", "—"])
    expect(combatTableRows(null)[0]).toEqual({ label: "傷害", physical: "—", magic: "—" })
    expect(combatSingleRows(null)[0]).toEqual({ label: "命中", value: "—" })
  })

  // 規格「Stat with an equipment bonus」：基礎 412、有效 430 只顯示 430，不另外標 +18
  it("abilityRows_ShowEffectiveValuesOfTheFourStats", () => {
    const base = makeCharacter().baseStats
    const character = makeCharacter({
      baseStats: { ...base, strength: 412, intelligence: 96, agility: 120 },
      stats: { ...makeCharacter().stats, strength: 430, intelligence: 96, agility: 115 },
    })

    expect(abilityRows(character)).toEqual([
      { label: "力量", value: "430" },
      { label: "智力", value: "96" },
      { label: "敏捷", value: "115" },
      { label: "精神", value: String(character.stats.spirit) },
    ])
  })

  it("combatRows_ListTheTableAndFourSingleValues", () => {
    const character = makeCharacter({
      stats: {
        ...makeCharacter().stats,
        physicalDamage: 12345,
        magicDamage: 210,
        physicalArmor: 864,
        magicArmor: 302,
        hit: 3420,
        evasion: 3420,
        physicalCritical: 3460,
        magicCritical: 2560,
        physicalCriticalResistance: 3420,
        magicCriticalResistance: 2560,
        magicResistance: 2560,
        statusResistance: 2585,
      },
    })

    expect(combatTableRows(character)).toEqual([
      { label: "傷害", physical: "12,345", magic: "210" },
      { label: "護甲", physical: "864", magic: "302" },
      { label: "暴擊", physical: "3,460", magic: "2,560" },
      { label: "暴擊抵抗", physical: "3,420", magic: "2,560" },
    ])
    expect(combatSingleRows(character)).toEqual([
      { label: "命中", value: "3,420" },
      { label: "魔法抵抗", value: "2,560" },
      { label: "迴避", value: "3,420" },
      { label: "異常狀態抵抗", value: "2,585" },
    ])
  })

  // 規格 job-bonuses：護甲可以是負的，角色頁照原值顯示、不壓到 0
  it("combatTableRows_ShowsNegativeArmor", () => {
    const character = makeCharacter({
      stats: { ...makeCharacter().stats, physicalArmor: -1250, magicArmor: -8 },
    })

    expect(combatTableRows(character)[1]).toEqual({
      label: "護甲",
      physical: "-1,250",
      magic: "-8",
    })
  })

  // 規格「Feet offset」：術士男 +0.035、336 高 → 往左 11.76；沒量過的職業 0
  it("portraitOffset_ShiftsByFeet", () => {
    expect(portraitOffset("job-7", 1) * 336).toBeCloseTo(11.76)
    expect(portraitOffset("job-7", 2)).toBe(0.046)
    expect(portraitOffset("job-8", 1)).toBe(-0.02)
    expect(portraitOffset("job-404", 1)).toBe(0)
  })

  it("characterRevealOrigin_IsFixed", () => {
    expect(characterRevealOrigin()).toEqual({ x: 311, y: 193 })
  })
})
