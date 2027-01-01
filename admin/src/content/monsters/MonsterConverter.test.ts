import { describe, expect, it } from "vitest"
import { ContentParseError } from "../shared/parse"
import { MonsterConverter, type MonsterDto } from "./MonsterConverter"
import { monsterBody, monsterDto } from "./testData"

const convertList = (dtos: unknown[]) =>
  dtos.map((dto, index) => MonsterConverter.toVo(dto as MonsterDto, `monsters[${index}]`))

describe("MonsterConverter", () => {
  // 怪物的職業經驗已從內容移除：讀到也不帶回、存檔不送
  it("has no job experience", () => {
    const vo = MonsterConverter.toVo({ ...monsterDto(), jobExperience: 1 } as MonsterDto)

    expect("jobExperience" in vo).toBe(false)
    expect("jobExperience" in MonsterConverter.toDto(vo)).toBe(false)
  })

  // 規格 content-draft「Monster records carry experience」：讀進來、存回去都是同一個數字
  it("carries the experience from the record and back", () => {
    const vo = MonsterConverter.toVo(monsterDto({ experience: 20 }))

    expect(vo.experience).toBe(20)
    expect(MonsterConverter.toDto(vo).experience).toBe(20)
  })

  it("reports the path of a missing experience", () => {
    const withoutExperience: Partial<MonsterDto> = monsterDto()
    delete withoutExperience.experience

    expect(() => convertList([withoutExperience])).toThrow("monsters[0].experience")
  })

  it("reports the path of a missing required field", () => {
    const withoutMoney: Partial<MonsterDto> = monsterDto()
    delete withoutMoney.money

    expect(() => convertList([withoutMoney])).toThrow(ContentParseError)
    expect(() => convertList([withoutMoney])).toThrow("monsters[0].money")
  })

  it.each([
    ["name", { name: 3 }, "monsters[0].name"],
    ["element", { element: "Lightning" }, "monsters[0].element"],
    ["drop rarity", { drops: [{ itemId: "item-204" }] }, "monsters[0].drops[0].dropRarity"],
    ["star", { stars: [{ drops: [] }] }, "monsters[0].stars[0].star"],
    ["star drops", { stars: [{ star: 2 }] }, "monsters[0].stars[0].drops"],
    ["star list", { stars: undefined }, "monsters[0].stars"],
    ["skill id", { skills: [{ level: 1, activationRate: 1 }] }, "monsters[0].skills[0].skillId"],
    ["money", { money: "3" }, "monsters[0].money"],
    ["mission", { exclusiveMissionId: undefined }, "monsters[0].exclusiveMissionId"],
    ["npc flag", { isNpc: 1 }, "monsters[0].isNpc"],
  ])("reports the path of a wrong %s", (_name, overrides, path) => {
    expect(() => convertList([{ ...monsterDto(), ...overrides }])).toThrow(path)
  })

  it("ignores fields it does not know", () => {
    const vo = MonsterConverter.toVo({ ...monsterDto(), legacyField: 3 } as MonsterDto)

    expect(vo.name).toBe("史萊姆")
    expect("legacyField" in vo).toBe(false)
  })

  // 可選的戰鬥欄位：有寫就原樣帶回，沒寫就不送
  it("keeps the optional combat fields only when they are set", () => {
    const dto = monsterDto({ hit: 30, stability: 85 })

    const back = MonsterConverter.toDto(MonsterConverter.toVo(dto))

    expect(back).toEqual(monsterBody(dto))
    expect("evasion" in back).toBe(false)
    expect("armorPenetration" in back).toBe(false)
  })

  it("keeps every field through toVo and toDto", () => {
    const dto = monsterDto({
      exclusiveMissionId: "mission-2",
      isNpc: true,
      npcMessage: "你好",
      rarity: "Rare",
      hatchable: false,
    })

    expect(MonsterConverter.toDto(MonsterConverter.toVo(dto))).toEqual(monsterBody(dto))
  })

  // 規格 content-draft「Monster records carry rarity and the hatchable flag」：沒寫的不送，有效值只讀
  it("reads the effective values and sends only the stated ones", () => {
    const vo = MonsterConverter.toVo(
      monsterDto({ encounterRate: 5, effectiveRarity: "Uncommon", effectiveHatchable: false }),
    )

    expect([vo.rarity, vo.hatchable, vo.effectiveRarity, vo.effectiveHatchable]).toEqual([
      null,
      null,
      "Uncommon",
      false,
    ])
    const body = MonsterConverter.toDto(vo)
    expect(
      ["rarity", "hatchable", "effectiveRarity", "effectiveHatchable"].filter((key) => key in body),
    ).toEqual([])
  })

  it("reports the path of an unknown rarity", () => {
    expect(() => convertList([monsterDto({ rarity: "Mythic" as never })])).toThrow(
      "monsters[0].rarity",
    )
  })
})
