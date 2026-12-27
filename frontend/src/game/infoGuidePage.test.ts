import { describe, expect, test } from "vitest"
import { makeInfoGuide } from "../test/fixtures"
import type { GuideArea } from "./infoGuide"
import { guideCards, type GuideBlock, type GuideCard } from "./infoGuidePage"
import { guideTopics, type GuideTopic } from "./infoPath"

const card = (cards: readonly GuideCard[], title: string) =>
  cards.find((entry) => entry.title === title)!
const flat = (blocks: readonly GuideBlock[]): GuideBlock[] =>
  blocks.flatMap((block) => (block.kind === "columns" ? block.columns.flatMap(flat) : [block]))
const tables = (entry: GuideCard) =>
  flat(entry.blocks).flatMap((block) => (block.kind === "table" ? [block] : []))
const texts = (entry: GuideCard) =>
  flat(entry.blocks).flatMap((block) => (block.kind === "list" ? block.items : []))
const area = (areaId: string, areaName: string, levelBonus: number, kills = 30): GuideArea => ({
  areaId,
  areaName,
  stars: [
    { stars: 1, levelBonus: 0, experienceMultiplier: 1, liberationKills: null },
    { stars: 2, levelBonus, experienceMultiplier: 1.2, liberationKills: kills },
  ],
})
const starCard = (...areaStars: GuideArea[]) =>
  card(guideCards("adventure", makeInfoGuide({ areaStars })), "星數與解放")

// 規格「Cards of each topic」的例子表
test.each<[GuideTopic, string]>([
  [
    "battle",
    "每回合的流程, 一次出手, 命中, 暴擊, 護甲, 屬性, 魔法抵抗, 異常狀態抵抗, 先攻, 逃跑, 技能, 勝負",
  ],
  ["adventure", "一場接一場, 自動住宿, 怪物等級, 報酬, 星數與解放, 旅館房間, 傭兵"],
  ["pets", "從蛋到上場, 能力, 親密度, 果實, 個性, 升級, 登場率, 在場上"],
  ["growth", "升級, 熟練度, 轉職, 技能, 轉生"],
  ["forge", "精鍊, 魔石與孔, 精鍊石合成, 特殊精鍊石, 配方合成"],
])("the cards of %s", (topic, titles) => {
  for (const rules of [makeInfoGuide(), null])
    expect(
      guideCards(topic, rules)
        .map(({ title }) => title)
        .join(", "),
    ).toBe(titles)
})

describe("the parts with the numbers of the content", () => {
  // 規格「The star level table」
  test("areas with the same star levels share one table", () => {
    const stars = starCard(area("central", "中央大陸", 12), area("magic", "魔法王國", 12))

    expect(tables(stars)).toMatchObject([
      {
        rows: [
          ["1 星", "—", "× 1"],
          ["2 星", "+12", "× 1.2"],
        ],
      },
    ])
    expect(tables(stars)[0].title).toBeUndefined()
    expect(texts(stars)[1]).toContain("30 隻")
  })

  // 規格「Areas with different star levels」
  test("areas with different star levels have a table each", () => {
    const stars = starCard(area("central", "中央大陸", 12), area("magic", "魔法王國", 15))

    expect(tables(stars).map(({ title, rows }) => [title, rows[1][1]])).toEqual([
      ["中央大陸", "+12"],
      ["魔法王國", "+15"],
    ])
  })

  test("different numbers of kills are not named", () => {
    const stars = starCard(area("central", "中央大陸", 12, 30), area("magic", "魔法王國", 12, 40))

    expect(texts(stars)[1]).toBe("解放下一顆星：在目前最高的星數打倒指定數量的指定怪物。")
  })

  // 規格「The room table」
  test("a room shows its effect and the price per level", () => {
    const rooms = card(guideCards("adventure", makeInfoGuide()), "旅館房間")

    expect(tables(rooms)[0].rows).toEqual([["學徒閣樓", "經驗 × 1.1", "100"]])
    expect(texts(rooms)[0]).toContain("住一次 8 小時")
  })

  // 規格「The mercenary table」
  test("a mercenary shows its fights, shares and death cost", () => {
    const mercenaries = card(guideCards("adventure", makeInfoGuide()), "傭兵")

    expect(tables(mercenaries)[0].rows).toEqual([["F級傭兵", "850", "65%", "30%", "30%", "5 場"]])
  })

  // 規格「Proficiency totals」的例子表
  test("the proficiency levels show their cumulative points", () => {
    const [first] = card(guideCards("growth", makeInfoGuide()), "熟練度").blocks

    expect(first).toMatchObject({
      kind: "cells",
      cells: [
        { label: "Lv 1", value: "100" },
        { label: "Lv 2", value: "300" },
        { label: "Lv 3", value: "700" },
        { label: "Lv 4", value: "1,500" },
        { label: "Lv 5", value: "3,100" },
      ],
    })
  })

  test("jobs with different costs leave only the text of the proficiency card", () => {
    const rules = makeInfoGuide()
    const [, ...text] = card(guideCards("growth", rules), "熟練度").blocks

    expect(
      card(guideCards("growth", { ...rules, proficiencyLevelTotals: null }), "熟練度").blocks,
    ).toEqual(text)
  })

  test("without the rule data exactly four cards miss a part", () => {
    const missing = guideTopics.flatMap((topic) =>
      guideCards(topic, null).filter(({ blocks }) =>
        flat(blocks).some(({ kind }) => kind === "missing"),
      ),
    )

    expect(missing.map(({ title }) => title)).toEqual(["星數與解放", "旅館房間", "傭兵", "熟練度"])
  })
})
