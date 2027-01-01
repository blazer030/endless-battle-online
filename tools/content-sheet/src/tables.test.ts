import { describe, expect, test } from "vitest"
import { fromTables, TableError, toTables, type ContentFiles, type Table } from "./tables.ts"
import { sampleContent } from "./testing/sampleContent.ts"

const tableOf = (tables: readonly Table[], name: string) => {
  const table = tables.find((candidate) => candidate.name === name)
  if (table === undefined) throw new Error(`沒有工作表 ${name}`)
  return table
}

const column = (table: Table, header: string) => {
  const index = table.headers.indexOf(header)
  if (index < 0) throw new Error(`${table.name} 沒有欄位 ${header}`)
  return index
}

const rowWhere = (table: Table, header: string, value: unknown) => {
  const row = table.rows.find((candidate) => candidate[column(table, header)] === value)
  if (row === undefined) throw new Error(`${table.name} 沒有 ${header}=${String(value)}`)
  return row
}

const changedLines = (before: string, after: string) => {
  const old = before.split("\n")
  return after.split("\n").filter((line, index) => line !== old[index])
}

describe("whole content folder", () => {
  test("FromTables_UnchangedTablesReproduceEveryFileExactly", () => {
    const files = fromTables(toTables(sampleContent), sampleContent)

    expect([...files.keys()].sort()).toEqual([...sampleContent.keys()].sort())
    for (const [name, text] of sampleContent) expect(files.get(name), name).toBe(text)
  })

  // 地點的掉落拆成子表，跟怪物的掉落一樣一列一個道具
  test("ToTables_PlaceDropsBecomeAChildTable", () => {
    const tables = toTables(sampleContent)
    const drops = tableOf(tables, "world.places.drops")
    const row = rowWhere(drops, "itemId", "egg-1")

    expect(row[column(drops, "$parent")]).toBe("#1")
    expect(row[column(drops, "itemId（名稱）")]).toBe("測試蛋甲")
    expect(row[column(drops, "dropRarity")]).toBe(70)
    expect(fromTables(tables, sampleContent).get("world.json")).toBe(
      sampleContent.get("world.json"),
    )
  })

  test("FromTables_ChangingAKillCountChangesOnlyThatStar", () => {
    const tables = toTables(sampleContent)
    const kills = tableOf(tables, "world.a.stars.liberation.kills")
    rowWhere(kills, "$parent", "hills/2")[column(kills, "count")] = 45

    const after = JSON.parse(fromTables(tables, sampleContent).get("world.json") ?? "")

    const expected = JSON.parse(sampleContent.get("world.json") ?? "")
    const hills = expected.areas.find((area: { id: string }) => area.id === "hills")
    hills.stars[1].liberation.kills[0].count = 45
    expect(after).toEqual(expected)
  })

  test.each([
    ["monsters.drops", "monsters.json"],
    ["monsters.stars.drops", "monsters.json"],
    ["world.places.drops", "world.json"],
  ])("FromTables_TypedLevelBoundsAreAddedToThatDropOnly (%s)", (name, file) => {
    const tables = toTables(sampleContent)
    const drops = tableOf(tables, name)
    const row = drops.rows[0]!
    row[column(drops, "minimumMonsterLevel")] = 15
    row[column(drops, "maximumMonsterLevel")] = 20

    const after = fromTables(tables, sampleContent).get(file) ?? ""

    const changed = changedLines(sampleContent.get(file) ?? "", after)
    expect(changed).toHaveLength(1)
    expect(changed[0]!.match(/"minimumMonsterLevel": 15, "maximumMonsterLevel": 20/g)).toHaveLength(
      1,
    )
  })

  // 規格 content-draft「The content sheet carries the liberation fields」：移除的 restricted 與 key 沒有欄位
  test("ToTables_PlacesAndItemsHaveNoRemovedColumns", () => {
    const tables = toTables(sampleContent)

    expect(tableOf(tables, "world.places").headers).not.toContain("restricted")
    expect(tableOf(tables, "items").headers.filter((header) => /^key\b/.test(header))).toEqual([])
  })

  // 沒有原檔時欄位順序照工作表，值要完全一樣
  test("FromTables_WithoutTheCurrentFilesRebuildsTheSameValues", () => {
    const files = fromTables(toTables(sampleContent), new Map())

    for (const [name, text] of sampleContent)
      expect(JSON.parse(files.get(name) ?? "null"), name).toStrictEqual(JSON.parse(text))
  })

  // 規格 content-draft「The content sheet carries the new fields」：沒有紀錄寫的欄位也有一欄
  test("ToTables_MonstersAndItemsHaveTheEggColumns", () => {
    const tables = toTables(sampleContent)
    const monsters = tableOf(tables, "monsters")
    const items = tableOf(tables, "items")

    expect(monsters.headers).toEqual(expect.arrayContaining(["rarity", "hatchable"]))
    expect(rowWhere(items, "id", "egg-2")[column(items, "eggPlaceId")]).toBe(2)
  })

  // 規格 content-draft「The content sheet carries the kind」：有種類的照原樣、沒有種類的不寫出
  test("FromTables_KeepsTheKindOfEveryStone", () => {
    const tables = toTables(sampleContent)
    const items = tableOf(tables, "items")
    expect(rowWhere(items, "id", "gem-armor")[column(items, "stone.kind")]).toBe("physicalArmor")

    for (const current of [sampleContent, new Map() as ContentFiles]) {
      const after = JSON.parse(fromTables(tables, current).get("items.json") ?? "")
      const stoneOf = (id: string) =>
        after.items.find((item: { id: string }) => item.id === id).stone
      expect(stoneOf("gem-armor").kind).toBe("physicalArmor")
      expect(stoneOf("gem-plain")).not.toHaveProperty("kind")
    }
  })

  // 職業的戰鬥能力權重與暴擊傷害各佔一欄，改一格只動那個職業
  test("FromTables_ChangedCombatWeightRewritesOnlyThatJob", () => {
    const tables = toTables(sampleContent)
    const jobs = tableOf(tables, "jobs")
    const swordsman = rowWhere(jobs, "id", "job-a")
    expect(swordsman[column(jobs, "combatWeights.hit.strength")]).toBe(0.2)
    expect(swordsman[column(jobs, "criticalDamage.physical")]).toBe(160)
    swordsman[column(jobs, "combatWeights.hit.strength")] = 0.4
    swordsman[column(jobs, "criticalDamage.magic")] = 140

    const after = fromTables(tables, sampleContent).get("jobs.json") ?? ""

    const changed = changedLines(sampleContent.get("jobs.json") ?? "", after)
    expect(changed).toHaveLength(1)
    expect(changed[0]).toContain('"id": "job-a"')
    expect(changed[0]).toContain('"hit": {"strength": 0.4, "agility": 0.6}')
    expect(changed[0]).toContain('"criticalDamage": {"physical": 160, "magic": 140}')
  })

  test("FromTables_IgnoresEditedNameColumns", () => {
    const tables = toTables(sampleContent)
    const drops = tableOf(tables, "monsters.drops")
    for (const row of drops.rows) row[column(drops, "itemId（名稱）")] = "改過的名字"

    expect(fromTables(tables, sampleContent).get("monsters.json")).toBe(
      sampleContent.get("monsters.json"),
    )
  })
})

// 規則用的假內容：兩隻怪、一個地點、兩個道具，格式和內容檔相同
describe("made-up content", () => {
  const sheetFiles: ContentFiles = new Map([
    [
      "monsters.json",
      '{\n  "monsters": [\n' +
        '    {"id": "dragon", "name": "測試龍", "healthPoints": 300, "experience": 120, "drops": [{"itemId": "scale", "dropRarity": 60}]},\n' +
        '    {"id": "bat", "name": "測試蝙蝠", "healthPoints": 40, "experience": 9, "drops": []}\n' +
        "  ]\n}\n",
    ],
    [
      "items.json",
      '{\n  "items": [\n' +
        '    {"id": "scale", "name": "測試鱗片"},\n' +
        '    {"id": "egg", "name": "測試蛋"}\n' +
        "  ]\n}\n",
    ],
    [
      "encounters.json",
      '{\n  "encounters": [\n' +
        '    {"placeId": 1, "subPlace": 1, "monsterId": "bat", "minimumLevel": 1, "maximumLevel": 2},\n' +
        '    {"placeId": 1, "subPlace": 2, "monsterId": "dragon", "minimumLevel": 3, "maximumLevel": 4}\n' +
        "  ]\n}\n",
    ],
    [
      "world.json",
      '{\n  "areas": [\n' +
        '    {"id": "woods", "name": "測試林地", "placeIds": [1]}\n' +
        '  ],\n  "places": [\n' +
        '    {"id": 1, "name": "測試森林", "subPlaces": ["甲地", "乙地"]}\n' +
        "  ]\n}\n",
    ],
  ])

  // 遭遇表：地點、怪物都附名稱對照，匯出再匯入逐字不變
  test("ToTables_EncountersNameTheirPlaceAndMonster", () => {
    const encounters = tableOf(toTables(sheetFiles), "encounters")
    const first = rowWhere(encounters, "monsterId", "dragon")

    expect(first[column(encounters, "placeId（名稱）")]).toBe("測試森林")
    expect(first[column(encounters, "monsterId（名稱）")]).toBe("測試龍")
    expect(fromTables(toTables(sheetFiles), sheetFiles).get("encounters.json")).toBe(
      sheetFiles.get("encounters.json"),
    )
  })

  // 規格 content-draft「The content sheet carries the liberation fields」：星、擊殺與繳交是一層層的子表
  test("ToTables_StarsAndTheirLiberationsBecomeChildTables", () => {
    const world = {
      areas: [
        {
          id: "woods",
          name: "測試林地",
          placeIds: [1],
          stars: [
            { levelBonus: 0, experienceMultiplier: 1 },
            {
              levelBonus: 12,
              experienceMultiplier: 1.2,
              liberation: {
                title: "解放測試林地・2 星",
                kills: [{ monsterId: "bat", count: 30 }],
                deliver: [{ itemId: "scale", quantity: 1 }],
              },
            },
            {
              levelBonus: 26,
              experienceMultiplier: 1.4,
              liberation: {
                title: "解放測試林地・3 星",
                kills: [{ monsterId: "dragon", count: 20, minimumMonsterLevel: 13 }],
                deliver: [{ itemId: "egg", quantity: 2 }],
              },
            },
          ],
        },
      ],
      places: [{ id: 1, name: "測試森林", subPlaces: ["甲地", "乙地"] }],
    }
    const tables = toTables(new Map([...sheetFiles, ["world.json", JSON.stringify(world)]]))
    const stars = tableOf(tables, "world.areas.stars")
    const second = rowWhere(stars, "$key", "woods/2")

    expect(second[column(stars, "$parent")]).toBe("woods")
    expect(second[column(stars, "$parent（名稱）")]).toBe("測試林地")
    expect(second[column(stars, "levelBonus")]).toBe(12)
    expect(second[column(stars, "experienceMultiplier")]).toBe(1.2)
    expect(second[column(stars, "liberation.title")]).toBe("解放測試林地・2 星")
    const kills = tableOf(tables, "world.a.stars.liberation.kills")
    const kill = rowWhere(kills, "$parent", "woods/3")
    expect(kill[column(kills, "monsterId（名稱）")]).toBe("測試龍")
    expect(kill[column(kills, "count")]).toBe(20)
    expect(kill[column(kills, "minimumMonsterLevel")]).toBe(13)
    const deliver = tableOf(tables, "world.a.s.liberation.deliver")
    const delivery = rowWhere(deliver, "$parent", "woods/2")
    expect(delivery[column(deliver, "itemId")]).toBe("scale")
    expect(delivery[column(deliver, "quantity")]).toBe(1)
  })

  // 規格 content-draft「The content sheet carries the published flag」
  test("FromTables_KeepsThePublishedFlagOfEveryArea", () => {
    const world = (caves: string) =>
      '{\n  "areas": [\n' +
      '    {"id": "woods", "name": "測試林地", "placeIds": [1]},\n' +
      `    {"id": "caves", "name": "測試洞窟", "placeIds": []${caves}}\n` +
      '  ],\n  "places": [\n' +
      '    {"id": 1, "name": "測試森林", "subPlaces": []}\n' +
      "  ]\n}\n"
    const files: ContentFiles = new Map([["world.json", world(', "published": false')]])
    const tables = toTables(files)
    const areas = tableOf(tables, "world.areas")
    const published = column(areas, "published")

    expect(rowWhere(areas, "id", "woods")[published]).toBeNull()
    expect(rowWhere(areas, "id", "caves")[published]).toBe(false)
    expect(fromTables(tables, files)).toEqual(files)

    rowWhere(areas, "id", "caves")[published] = null
    expect(fromTables(tables, files).get("world.json")).toBe(world(""))
  })

  // 沒有大區寫 published 時也有一欄可以填
  test("FromTables_TypedPublishedIsAddedToThatAreaOnly", () => {
    const tables = toTables(sheetFiles)
    const areas = tableOf(tables, "world.areas")
    rowWhere(areas, "id", "woods")[column(areas, "published")] = false

    const after = fromTables(tables, sheetFiles).get("world.json") ?? ""

    const changed = changedLines(sheetFiles.get("world.json") ?? "", after)
    expect(changed).toEqual([
      '    {"id": "woods", "name": "測試林地", "placeIds": [1], "published": false}',
    ])
  })

  // 規格 content-draft「A value typed in the sheet」
  test("FromTables_TypedMinimumStarsAreAddedToThatRowOnly", () => {
    const tables = toTables(sheetFiles)
    const encounters = tableOf(tables, "encounters")
    rowWhere(encounters, "monsterId", "dragon")[column(encounters, "minimumStars")] = 3

    const after = fromTables(tables, sheetFiles).get("encounters.json") ?? ""

    const changed = changedLines(sheetFiles.get("encounters.json") ?? "", after)
    expect(changed).toHaveLength(1)
    expect(changed[0]).toContain('"minimumStars": 3')
  })

  // 規格 content-draft「A rarity typed in the sheet」
  test("FromTables_TypedRarityRewritesOnlyThatMonster", () => {
    const tables = toTables(sheetFiles)
    const monsters = tableOf(tables, "monsters")
    expect(rowWhere(monsters, "id", "dragon")[column(monsters, "rarity")]).toBeNull()
    rowWhere(monsters, "id", "dragon")[column(monsters, "rarity")] = "Rare"

    const after = fromTables(tables, sheetFiles).get("monsters.json") ?? ""

    const changed = changedLines(sheetFiles.get("monsters.json") ?? "", after)
    expect(changed).toHaveLength(1)
    expect(changed[0]).toContain('"id": "dragon"')
    expect(changed[0]).toContain('"rarity": "Rare"')
    expect(changed[0]).not.toContain("hatchable")
  })

  test("FromTables_ChangedCellRewritesOnlyThatRecord", () => {
    const tables = toTables(sheetFiles)
    const monsters = tableOf(tables, "monsters")
    rowWhere(monsters, "id", "dragon")[column(monsters, "healthPoints")] = 999

    const after = fromTables(tables, sheetFiles).get("monsters.json") ?? ""

    const changed = changedLines(sheetFiles.get("monsters.json") ?? "", after)
    expect(changed).toHaveLength(1)
    expect(changed[0]).toContain('"id": "dragon"')
    expect(changed[0]).toContain('"healthPoints": 999,')
  })

  // 怪物的固定經驗（fixed-monster-experience）是怪物工作表的一欄，改一格只動那隻怪
  test("FromTables_MonsterExperienceIsAColumn", () => {
    const tables = toTables(sheetFiles)
    const monsters = tableOf(tables, "monsters")
    expect(rowWhere(monsters, "id", "dragon")[column(monsters, "experience")]).toBe(120)
    rowWhere(monsters, "id", "dragon")[column(monsters, "experience")] = 20

    const after = fromTables(tables, sheetFiles).get("monsters.json") ?? ""

    const changed = changedLines(sheetFiles.get("monsters.json") ?? "", after)
    expect(changed).toHaveLength(1)
    expect(changed[0]).toContain('"experience": 20,')
  })

  test("ToTables_NameColumnsShowWhatTheIdsPointTo", () => {
    const drops = tableOf(toTables(sheetFiles), "monsters.drops")
    const first = rowWhere(drops, "$parent", "dragon")

    expect(first[column(drops, "$parent（名稱）")]).toBe("測試龍")
    expect(typeof first[column(drops, "itemId（名稱）")]).toBe("string")
  })

  test("FromTables_AddedChildRowJoinsItsParent", () => {
    const tables = toTables(sheetFiles)
    const drops = tableOf(tables, "monsters.drops")
    const row: (string | number | boolean | null)[] = drops.headers.map(() => null)
    row[column(drops, "$parent")] = "dragon"
    row[column(drops, "itemId")] = "egg"
    row[column(drops, "dropRarity")] = 5
    drops.rows.push(row)

    const after = fromTables(tables, sheetFiles).get("monsters.json") ?? ""

    const monster = JSON.parse(after).monsters.find(
      (entry: { id: string }) => entry.id === "dragon",
    )
    expect(monster.drops.at(-1)).toEqual({ itemId: "egg", dropRarity: 5 })
  })
})

// 規格 content-draft「The content sheet carries the new fields」：宣告的選填欄就算每筆都有鍵（含 null），清空也是拿掉鍵
describe("declared optional columns", () => {
  const files: ContentFiles = new Map([
    [
      "monsters.json",
      '{\n  "monsters": [\n' +
        '    {"id": "m1", "rarity": null, "hatchable": null},\n' +
        '    {"id": "m2", "rarity": "Rare", "hatchable": true}\n' +
        "  ]\n}\n",
    ],
  ])

  test("FromTables_ClearedOptionalCellLeavesTheFieldOut", () => {
    const tables = toTables(files)
    const monsters = tableOf(tables, "monsters")
    expect(fromTables(tables, files).get("monsters.json")).toBe(files.get("monsters.json"))
    rowWhere(monsters, "id", "m2")[column(monsters, "rarity")] = null
    rowWhere(monsters, "id", "m2")[column(monsters, "hatchable")] = ""

    const rebuilt = JSON.parse(fromTables(tables, files).get("monsters.json") ?? "") as {
      monsters: Record<string, unknown>[]
    }

    expect(rebuilt.monsters).toEqual([{ id: "m1", rarity: null, hatchable: null }, { id: "m2" }])
  })
})

describe("blank cells", () => {
  const files: ContentFiles = new Map([
    [
      "things.json",
      '{\n  "things": [\n' +
        '    {"id": "a", "note": "", "parentId": null, "tags": [], "parts": [{"n": 1}]},\n' +
        '    {"id": "b", "note": "x", "parentId": "a", "tags": ["t"], "parts": []},\n' +
        '    {"id": "c", "note": "", "parentId": null, "tags": ["u"], "parts": [{"n": 2}], "extra": ""}\n' +
        "  ]\n}\n",
    ],
  ])

  test("FromTables_BlankCellsKeepEmptyTextsNullsAndEmptyLists", () => {
    const rebuilt = fromTables(toTables(files), new Map()).get("things.json") ?? ""

    expect(JSON.parse(rebuilt)).toEqual(JSON.parse(files.get("things.json") ?? ""))
  })

  // 可以不寫的物件：底下有一格寫了東西（空清單、空字串、null 也算）就留著，整組空白才是沒寫
  test.each([
    '{"tags": []}',
    '{"tags": [], "note": ""}',
    '{"note": ""}',
    '{"parentId": null}',
    '{"parts": []}',
    '{"inner": {"note": ""}}',
    "{}",
    '{"inner": {}}',
  ])("FromTables_OptionalObjectWithOnlyEmptyValuesIsKept (%s)", (options) => {
    const others = [
      '{"id": "b"}',
      '{"id": "c", "options": {"tags": ["t"], "note": "x", "parentId": "a", "parts": [{"n": 1}], "inner": {"note": "y"}}}',
    ]
    const optional: ContentFiles = new Map([
      [
        "things.json",
        `{\n  "things": [\n${[`{"id": "a", "options": ${options}}`, ...others].map((record) => `    ${record}`).join(",\n")}\n  ]\n}\n`,
      ],
    ])

    expect(fromTables(toTables(optional), optional)).toEqual(optional)
  })

  test.each(['{"note": "", "parentId": null}', "{}", '{"inner": {}}'])(
    "FromTables_OptionalObjectThatIsAlwaysEmptyIsKept (%s)",
    (options) => {
      const optional: ContentFiles = new Map([
        [
          "things.json",
          `{\n  "things": [\n    {"id": "a", "options": ${options}},\n    {"id": "b"}\n  ]\n}\n`,
        ],
      ])

      expect(fromTables(toTables(optional), optional)).toEqual(optional)
    },
  )

  // 空物件自己有一格，只認 {}
  test("FromTables_RejectsOtherTextForAnEmptyObject", () => {
    const optional: ContentFiles = new Map([
      [
        "things.json",
        '{\n  "things": [\n    {"id": "a", "options": {}},\n    {"id": "b"}\n  ]\n}\n',
      ],
    ])
    const tables = toTables(optional)
    const things = tableOf(tables, "things")
    rowWhere(things, "id", "b")[column(things, "options")] = "x"

    expect(() => fromTables(tables, optional)).toThrow(TableError)
  })

  // 少了那一欄就分不出空物件與沒寫
  test("FromTables_RejectsAMissingEmptyObjectColumn", () => {
    const optional: ContentFiles = new Map([
      [
        "things.json",
        '{\n  "things": [\n    {"id": "a", "options": {}},\n    {"id": "b"}\n  ]\n}\n',
      ],
    ])
    const tables = toTables(optional)
    const things = tableOf(tables, "things")
    const index = column(things, "options")
    things.headers.splice(index, 1)
    for (const row of things.rows) row.splice(index, 1)

    expect(() => fromTables(tables, optional)).toThrow("things 少了欄位 options")
  })

  test("ToTables_WritesCountsForChildLists", () => {
    const things = tableOf(toTables(files), "things")

    expect(things.rows.map((row) => row[column(things, "parts")])).toEqual([1, 0, 1])
  })

  test("FromTables_NumberTypedIntoTextColumnStaysText", () => {
    const tables = toTables(files)
    const things = tableOf(tables, "things")
    rowWhere(things, "id", "b")[column(things, "note")] = 42

    const rebuilt = JSON.parse(fromTables(tables, new Map()).get("things.json") ?? "")

    expect(rebuilt.things[1].note).toBe("42")
  })

  test("FromTables_RejectsChildRowsWithoutAParent", () => {
    const tables = toTables(files)
    const parts = tableOf(tables, "things.parts")
    parts.rows.push(parts.headers.map((header) => (header === "$parent" ? "missing" : null)))

    expect(() => fromTables(tables, new Map())).toThrow(TableError)
  })

  test("FromTables_RejectsUnknownColumns", () => {
    const tables = toTables(files)
    tableOf(tables, "things").headers.push("typo")

    expect(() => fromTables(tables, new Map())).toThrow(/typo/)
  })
})

// Excel 的工作表名稱最多 31 個字：子表的名稱太長時，中間各層縮成第一個字，匯出再匯入逐字不變（咒術師施毒的 onHit.scaling）
describe("long child table names", () => {
  const files: ContentFiles = new Map([
    [
      "skills.json",
      '{\n  "skills": [\n' +
        '    {"id": "s", "levels": [{"level": 1, "strikes": [{"source": "MagicDamage", "onHit": [{"kind": "DamageOverTime", "scaling": [{"basis": "MagicDamage", "ratio": 0.1}], "layers": {"perApplication": 1, "maximum": 5}}]}]}]}\n' +
        "  ]\n}\n",
    ],
  ])

  test("ToTables_LongChildTableNamesFitInASheetName", () => {
    const names = toTables(files).map((table) => table.name)

    expect(names).toContain("skills.l.strikes.onHit.scaling")
    expect(names.filter((name) => name.length > 31)).toEqual([])
    expect(fromTables(toTables(files), files).get("skills.json")).toBe(files.get("skills.json"))
  })
})
