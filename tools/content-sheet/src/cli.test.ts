import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { beforeEach, expect, test } from "vitest"
import { runCli } from "./cli.ts"
import { contentDirectory } from "./testing/paths.ts"
import { readWorkbook, writeWorkbook } from "./workbook.ts"

const monsters =
  '{\n  "monsters": [\n    {"id": "monster-1", "name": "史萊姆", "healthPoints": 32}\n  ]\n}\n'
const inn = '{\n  "seconds": 28800,\n  "rooms": [\n    {"id": "loft", "multiplier": 1.10}\n  ]\n}\n'

let root: string
let lines: string[]
let errors: string[]

const run = (...args: string[]) =>
  runCli(
    args,
    { log: (line) => lines.push(line), error: (line) => errors.push(line) },
    { repositoryRoot: root, workingDirectory: root },
  )

const content = (name: string) => readFile(join(root, "backend/content", name), "utf8")

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "content-sheet-"))
  await mkdir(join(root, "backend/content"), { recursive: true })
  await writeFile(join(root, "backend/content/monsters.json"), monsters)
  await writeFile(join(root, "backend/content/inn.json"), inn)
  lines = []
  errors = []
})

test("Export_WritesOneSheetPerTable", async () => {
  expect(await run("export", "out.xlsx")).toBe(0)

  const tables = await readWorkbook(await readFile(join(root, "out.xlsx")))
  expect(tables.map((table) => table.name)).toEqual([
    "inn.rooms",
    "monsters",
    "settings",
    "_files",
    "_tables",
    "_columns",
  ])
})

test("Import_UnchangedWorkbookLeavesFilesAsTheyWere", async () => {
  await run("export", "out.xlsx")

  expect(await run("import", "out.xlsx")).toBe(0)

  expect(await content("monsters.json")).toBe(monsters)
  expect(await content("inn.json")).toBe(inn)
  expect(lines.at(-1)).toBe("內容檔沒有變更")
})

// 規格 content-draft「The content sheet keeps the decimal」：沒改時逐字不變；同一筆改了別的欄位要重新排版，小數也不能變
test("ExportImport_KeepsOneDecimalPlace", async () => {
  const decimal =
    '{\n  "monsters": [\n    {"id": "monster-1", "name": "史萊姆", "healthPoints": 32, "agility": 2.7}\n  ]\n}\n'
  await writeFile(join(root, "backend/content/monsters.json"), decimal)
  await run("export", "out.xlsx")

  expect(await run("import", "out.xlsx")).toBe(0)
  expect(await content("monsters.json")).toBe(decimal)

  const tables = await readWorkbook(await readFile(join(root, "out.xlsx")))
  const sheet = tables.find((table) => table.name === "monsters")!
  sheet.rows[0]![sheet.headers.indexOf("healthPoints")] = 13.9
  await writeFile(join(root, "out.xlsx"), await writeWorkbook(tables))

  expect(await run("import", "out.xlsx")).toBe(0)
  expect(await content("monsters.json")).toBe(
    decimal.replace('"healthPoints": 32', '"healthPoints": 13.9'),
  )
})

// 正式內容的 13 個檔（含 encounters.json）經過試算表檔案匯出再匯入，逐字不變
test("ExportImport_RealContentRoundTripsThroughTheWorkbook", { timeout: 120_000 }, async () => {
  const names = (await readdir(contentDirectory)).filter((name) => name.endsWith(".json")).sort()
  expect(names).toHaveLength(13)
  expect(names).toContain("encounters.json")
  await rm(join(root, "backend/content"), { recursive: true })
  await cp(contentDirectory, join(root, "backend/content"), { recursive: true })

  expect(await run("export", "out.xlsx")).toBe(0)
  expect(await run("import", "out.xlsx")).toBe(0)

  for (const name of names)
    expect(await content(name), name).toBe(await readFile(join(contentDirectory, name), "utf8"))
  expect(lines.at(-1)).toBe("內容檔沒有變更")
})

// 職業補正（job-bonuses）：有補正的職業拆成子表，沒有 bonuses 的職業維持沒有；匯出再匯入逐字不變
test("ExportImport_JobBonusesRoundTrip", async () => {
  const jobs =
    '{\n  "jobs": [\n' +
    '    {"id": "job-6", "name": "戰士", "bonuses": [{"target": "Strength", "kind": "Percent", "value": 10}, {"target": "Evasion", "kind": "Flat", "value": -30}]},\n' +
    '    {"id": "job-7", "name": "術士"}\n' +
    "  ]\n}\n"
  await writeFile(join(root, "backend/content/jobs.json"), jobs)

  await run("export", "out.xlsx")
  const tables = await readWorkbook(await readFile(join(root, "out.xlsx")))
  expect(await run("import", "out.xlsx")).toBe(0)

  expect(tables.find((table) => table.name === "jobs.bonuses")?.rows).toHaveLength(2)
  expect(await content("jobs.json")).toBe(jobs)
})

// 熟練度門檻與轉職條件（job-mastery-levels）：門檻是一格數字清單，條件拆成子表；匯出再匯入逐字不變，改了子表的等級只改那個職業
test("ExportImport_ProficiencyLevelCostsAndRequirementsRoundTrip", async () => {
  const jobs =
    '{\n  "jobs": [\n' +
    '    {"id": "job-6", "name": "戰士", "proficiencyLevelCosts": [4000, 6000, 9000, 13000, 18000], "proficiencyRequirements": []},\n' +
    '    {"id": "job-10", "name": "劍士", "proficiencyLevelCosts": [4000, 6000, 9000, 13000, 18000], "proficiencyRequirements": [{"jobId": "job-6", "level": 3}, {"jobId": "job-7", "level": 2}]}\n' +
    "  ]\n}\n"
  await writeFile(join(root, "backend/content/jobs.json"), jobs)

  await run("export", "out.xlsx")
  const tables = await readWorkbook(await readFile(join(root, "out.xlsx")))
  expect(await run("import", "out.xlsx")).toBe(0)
  expect(await content("jobs.json")).toBe(jobs)

  const requirements = tables.find((table) => table.name === "jobs.proficiencyRequirements")!
  expect(requirements.rows).toHaveLength(2)
  const level = requirements.headers.indexOf("level")
  requirements.rows[1]![level] = 4
  await writeFile(join(root, "out.xlsx"), await writeWorkbook(tables))
  expect(await run("import", "out.xlsx")).toBe(0)

  expect(await content("jobs.json")).toBe(jobs.replace('"level": 2}', '"level": 4}'))
})

// 熟練度獎勵與奧義（job-mastery-rewards）：等級獎勵拆成子表（一級可以兩筆、百分比可以一位小數）、奧義是一格 id（沒有的職業維持沒有）；
// 一級、不花錢的奧義技能在技能工作表來回也不變；改了子表的值只改那一列
test("ExportImport_LevelBonusesAndMasterySkillRoundTrip", async () => {
  const bonus = (level: number, target: string, kind: string, value: number) =>
    `{"level": ${level}, "target": "${target}", "kind": "${kind}", "value": ${value}}`
  const jobs =
    '{\n  "jobs": [\n' +
    `    {"id": "job-6", "name": "戰士", "proficiencyLevelBonuses": [${bonus(1, "Strength", "Flat", 10)}, ${bonus(2, "Strength", "Percent", 1.5)}, ${bonus(3, "PhysicalArmor", "Percent", 2)}, ${bonus(4, "Strength", "Flat", 10)}, ${bonus(5, "Hit", "Flat", 100)}, ${bonus(5, "Strength", "Percent", 2)}], "masterySkillId": "skill-601"},
` +
    `    {"id": "job-7", "name": "術士", "proficiencyLevelBonuses": [${bonus(1, "Intelligence", "Flat", 10)}, ${bonus(2, "Intelligence", "Flat", 10)}, ${bonus(3, "Intelligence", "Flat", 10)}, ${bonus(4, "Intelligence", "Flat", 10)}, ${bonus(5, "Intelligence", "Flat", 10)}]}
` +
    "  ]\n}\n"
  const skills =
    '{\n  "skills": [\n' +
    '    {"id": "skill-601", "name": "不屈", "slotType": "Passive", "timing": "BeforeAttack", "role": "Support", "description": "", "maxLevel": 1, "levels": [{"level": 1, "money": 0, "cooldown": 0, "conditions": [], "costs": [], "effects": [{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 15, "rounds": 0}]}]}\n' +
    "  ]\n}\n"
  await writeFile(join(root, "backend/content/jobs.json"), jobs)
  await writeFile(join(root, "backend/content/skills.json"), skills)

  await run("export", "out.xlsx")
  const tables = await readWorkbook(await readFile(join(root, "out.xlsx")))
  expect(await run("import", "out.xlsx")).toBe(0)
  expect(await content("jobs.json")).toBe(jobs)
  expect(await content("skills.json")).toBe(skills)

  const levelBonuses = tables.find((table) => table.name === "jobs.proficiencyLevelBonuses")!
  expect(levelBonuses.rows).toHaveLength(11)
  levelBonuses.rows[2]![levelBonuses.headers.indexOf("value")] = 3
  await writeFile(join(root, "out.xlsx"), await writeWorkbook(tables))
  expect(await run("import", "out.xlsx")).toBe(0)

  expect(await content("jobs.json")).toBe(
    jobs.replace(bonus(3, "PhysicalArmor", "Percent", 2), bonus(3, "PhysicalArmor", "Percent", 3)),
  )
})

// 技能類型（battle-turn-flow）：技能工作表有 role 欄，匯出再匯入逐字不變；把輔助改成攻擊只改那一招
test("ExportImport_SkillRoleRoundTrip", async () => {
  const level = (cooldown: number, effect: string) =>
    `[{"level": 1, "money": 0, "cooldown": ${cooldown}, "conditions": [{"kind": "Chance", "percent": 40}], "costs": [], "effects": [${effect}]}]`
  const skills =
    '{\n  "skills": [\n' +
    `    {"id": "skill-1", "name": "爆氣", "slotType": "Active", "timing": "BeforeAttack", "role": "Support", "description": "", "maxLevel": 1, "levels": ${level(6, '{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 1, "rounds": 3}')}},\n` +
    `    {"id": "skill-21", "name": "連擊", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "", "maxLevel": 1, "levels": ${level(4, '{"kind": "MultiHit", "attackKind": "Physical", "hits": 2, "rounds": 1}')}}\n` +
    "  ]\n}\n"
  await writeFile(join(root, "backend/content/skills.json"), skills)

  await run("export", "out.xlsx")
  const tables = await readWorkbook(await readFile(join(root, "out.xlsx")))
  expect(await run("import", "out.xlsx")).toBe(0)
  expect(await content("skills.json")).toBe(skills)

  const sheet = tables.find((table) => table.name === "skills")!
  const role = sheet.headers.indexOf("role")
  expect(sheet.rows.map((row) => row[role])).toEqual(["Support", "Attack"])
  sheet.rows[0]![role] = "Attack"
  await writeFile(join(root, "out.xlsx"), await writeWorkbook(tables))
  expect(await run("import", "out.xlsx")).toBe(0)

  expect(await content("skills.json")).toBe(skills.replace('"role": "Support"', '"role": "Attack"'))
})

// 設計「出手改成清單 strikes，一筆一擊」：一筆、兩筆（帶與不帶 hits、judgedAs）與沒有出手的技能匯出再匯入，內容檔逐字相同；
// strikes 是等級底下的清單，用子表
test("ExportImport_SkillStrikeRoundTrip", async () => {
  const level = (strikes: string) =>
    `[{"level": 1, "money": 0, "cooldown": 4, "conditions": [{"kind": "Chance", "percent": 40}], "costs": [], "effects": [{"kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -10, "rounds": 3}]${strikes}}]`
  const skill = (id: string, strikes: string) =>
    `{"id": "${id}", "name": "${id}", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "", "maxLevel": 1, "levels": ${level(strikes)}}`
  const skills =
    '{\n  "skills": [\n' +
    `    ${skill("skill-1", ', "strikes": [{"source": "PhysicalDamage", "percent": 150, "hits": 3, "damageType": "True"}]')},\n` +
    `    ${skill("skill-2", ', "strikes": [{"source": "PhysicalDamage", "percent": 80, "damageType": "Physical"}, {"source": "Spirit", "percent": 200, "hits": 2, "damageType": "Magic", "judgedAs": "Magic"}]')},\n` +
    `    ${skill("skill-3", "")}\n` +
    "  ]\n}\n"
  await writeFile(join(root, "backend/content/skills.json"), skills)

  await run("export", "out.xlsx")
  const tables = await readWorkbook(await readFile(join(root, "out.xlsx")))
  expect(await run("import", "out.xlsx")).toBe(0)

  expect(await content("skills.json")).toBe(skills)
  expect(tables.find((table) => table.name === "skills.levels.strikes")!.rows).toHaveLength(3)
})

// 規格 skill-strikes「兩面的出手」：來源 BothDamage 的一筆只寫 physicalPercent、magicPercent，與寫 percent 的一筆同在一張子表，
// 匯出再匯入內容檔逐字相同（沒寫的欄位不會補成空值）
test("ExportImport_TwoSidedStrikeRoundTrip", async () => {
  const level = (strikes: string) =>
    `[{"level": 1, "money": 0, "cooldown": 4, "conditions": [{"kind": "Chance", "percent": 40}], "costs": [], "effects": [], "strikes": [${strikes}]}]`
  const skill = (id: string, strikes: string) =>
    `{"id": "${id}", "name": "${id}", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "", "maxLevel": 1, "levels": ${level(strikes)}}`
  const skills =
    '{\n  "skills": [\n' +
    `    ${skill("skill-1", '{"source": "BothDamage", "physicalPercent": 90, "magicPercent": 120}')},\n` +
    `    ${skill("skill-2", '{"source": "PhysicalDamage", "percent": 80, "damageType": "Physical"}, {"source": "BothDamage", "physicalPercent": 62.5, "magicPercent": 40, "hits": 2}')}\n` +
    "  ]\n}\n"
  await writeFile(join(root, "backend/content/skills.json"), skills)

  await run("export", "out.xlsx")
  expect(await run("import", "out.xlsx")).toBe(0)

  expect(await content("skills.json")).toBe(skills)
})

// 設計「後台與試算表」：出手一筆的 modifiers（含帶 chance 的）、onHit 與帶 when 的效果，和完全沒有新欄位的技能一起匯出再匯入，
// 內容檔逐字相同。onHit 裡帶 scaling 的效果不在這裡：子表名稱 skills.levels.strikes.onHit.scaling 超過 Excel 的 31 字元上限，匯出會失敗
test("ExportImport_StrikeAdjustmentsRoundTrip", async () => {
  const level = (effects: string, strikes: string) =>
    `[{"level": 1, "money": 0, "cooldown": 4, "conditions": [{"kind": "Chance", "percent": 40}], "costs": [], "effects": [${effects}], "strikes": [${strikes}]}]`
  const skill = (id: string, effects: string, strikes: string) =>
    `{"id": "${id}", "name": "${id}", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "", "maxLevel": 1, "levels": ${level(effects, strikes)}}`
  const skills =
    '{\n  "skills": [\n' +
    `    ${skill(
      "skill-1",
      '{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 50, "chance": 50, "rounds": 3, "when": "AllStrikesHit"}',
      '{"source": "PhysicalDamage", "percent": 80, "hits": 2, "damageType": "Physical", "modifiers": [{"kind": "HitRate", "amount": -10}, {"kind": "DamageMultiplier", "percent": 150, "chance": 50}]}, ' +
        '{"source": "PhysicalDamage", "percent": 200, "damageType": "Physical", "onHit": [{"kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -20, "rounds": 3}, {"kind": "Stun", "chance": 30, "rounds": 1}]}',
    )},\n` +
    `    ${skill(
      "skill-2",
      '{"kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -10, "rounds": 3}',
      '{"source": "PhysicalDamage", "percent": 150, "damageType": "True"}',
    )}\n` +
    "  ]\n}\n"
  await writeFile(join(root, "backend/content/skills.json"), skills)

  await run("export", "out.xlsx")
  const tables = await readWorkbook(await readFile(join(root, "out.xlsx")))
  expect(await run("import", "out.xlsx")).toBe(0)

  expect(await content("skills.json")).toBe(skills)
  const rowsOf = (name: string) => tables.find((table) => table.name === name)!.rows
  expect(rowsOf("skills.levels.strikes.modifiers")).toHaveLength(2)
  expect(rowsOf("skills.levels.strikes.onHit")).toHaveLength(2)
})

// 規格 skill-effects「Levels have their own effects」：各級效果不同、帶 whileHitPointsBelow、trigger 與 ResetCooldown 的技能匯出再匯入，內容檔逐字相同
test("ExportImport_LevelsWithTheirOwnEffectsRoundTrip", async () => {
  const passiveLevel = (level: number, effects: string) =>
    `{"level": ${level}, "money": 0, "cooldown": 0, "conditions": [], "costs": [], "effects": [${effects}]}`
  const reduction =
    '{"kind": "DamageReduction", "attackKind": "Physical", "percent": 3, "rounds": 0}'
  const attackLevel = (level: number, effects: string) =>
    `{"level": ${level}, "money": 0, "cooldown": 4, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [], "effects": [${effects}], "strikes": [{"source": "PhysicalDamage", "percent": 70, "hits": 2, "damageType": "Physical"}]}`
  const skills =
    '{\n  "skills": [\n' +
    `    {"id": "skill-1", "name": "guard", "slotType": "Passive", "timing": "BeforeAttack", "role": "Support", "description": "", "maxLevel": 2, "levels": [${passiveLevel(1, reduction)}, ${passiveLevel(2, `${reduction}, {"kind": "DamageReduction", "attackKind": "Physical", "percent": 8, "rounds": 0, "whileHitPointsBelow": 30}, {"kind": "StatChange", "target": "Caster", "stat": "HitRate", "amount": 20, "rounds": 0, "trigger": "Evaded"}`)}]},\n` +
    `    {"id": "skill-2", "name": "flurry", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "", "maxLevel": 2, "levels": [${attackLevel(1, "")}, ${attackLevel(2, '{"kind": "ResetCooldown", "when": "AnyStrikeCritical"}')}]}\n` +
    "  ]\n}\n"
  await writeFile(join(root, "backend/content/skills.json"), skills)

  await run("export", "out.xlsx")
  expect(await run("import", "out.xlsx")).toBe(0)

  expect(await content("skills.json")).toBe(skills)
})

test("Import_WritesChangedFilesAndListsThem", async () => {
  await run("export", "out.xlsx")
  const tables = await readWorkbook(await readFile(join(root, "out.xlsx")))
  const sheet = tables.find((table) => table.name === "monsters")!
  sheet.rows[0]![sheet.headers.indexOf("healthPoints")] = 40
  await writeFile(join(root, "edited.xlsx"), await writeWorkbook(tables))

  expect(await run("import", "edited.xlsx")).toBe(0)

  expect(await content("monsters.json")).toContain('"healthPoints": 40}')
  expect(await content("inn.json")).toBe(inn)
  expect(lines).toContain("已更新 monsters.json")
})

test("Import_ReportsProblemsWithoutWriting", async () => {
  await run("export", "out.xlsx")
  const tables = await readWorkbook(await readFile(join(root, "out.xlsx")))
  const sheet = tables.find((table) => table.name === "monsters")!
  sheet.rows[0]![sheet.headers.indexOf("healthPoints")] = "很多"
  await writeFile(join(root, "edited.xlsx"), await writeWorkbook(tables))

  expect(await run("import", "edited.xlsx")).toBe(1)

  expect(errors.join("\n")).toContain("healthPoints 應該是數字")
  expect(await content("monsters.json")).toBe(monsters)
})

// 匯出後內容檔又被改過（例如 admin 發布或 git pull），舊試算表不能蓋掉那些修改
test("Import_RefusesFilesChangedSinceExport", async () => {
  await run("export", "out.xlsx")
  const tables = await readWorkbook(await readFile(join(root, "out.xlsx")))
  const sheet = tables.find((table) => table.name === "monsters")!
  sheet.rows[0]![sheet.headers.indexOf("healthPoints")] = 40
  await writeFile(join(root, "edited.xlsx"), await writeWorkbook(tables))
  const newer = monsters.replace('"healthPoints": 32', '"healthPoints": 35')
  await writeFile(join(root, "backend/content/monsters.json"), newer)

  expect(await run("import", "edited.xlsx")).toBe(1)

  expect(errors.join("\n")).toContain("monsters.json 在匯出後改過")
  expect(await content("monsters.json")).toBe(newer)
})

test("Import_ForceOverwritesFilesChangedSinceExport", async () => {
  await run("export", "out.xlsx")
  await writeFile(
    join(root, "backend/content/monsters.json"),
    monsters.replace('"healthPoints": 32', '"healthPoints": 35'),
  )

  expect(await run("import", "out.xlsx", "--force")).toBe(0)

  expect(await content("monsters.json")).toBe(monsters)
})

test("Cli_UnknownCommandShowsUsage", async () => {
  expect(await run("upload")).toBe(1)

  expect(errors.join("\n")).toContain("用法")
})

// tier-one-job-skills：一轉技能與奧義的新零件（新時機、新效果、門檻、觸發、SP 比例消耗等）
// 經試算表匯出再匯入，正式的技能檔與職業技能關聯檔逐字不變
test("ExportImport_OfficialSkillsRoundTrip", async () => {
  for (const name of ["skills.json", "job-skills.json"])
    await writeFile(
      join(root, "backend/content", name),
      await readFile(join(contentDirectory, name), "utf8"),
    )

  await run("export", "out.xlsx")
  expect(await run("import", "out.xlsx")).toBe(0)

  for (const name of ["skills.json", "job-skills.json"])
    expect(await content(name), name).toBe(await readFile(join(contentDirectory, name), "utf8"))
  expect(lines.at(-1)).toBe("內容檔沒有變更")
})
