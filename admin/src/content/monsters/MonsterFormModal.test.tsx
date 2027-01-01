import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import { afterEach, describe, expect, it, vi } from "vitest"
import { App } from "../../App"
import { chooseOption, visibleOptions } from "../../test/antd"
import { mockFetch, respond, type FetchCall } from "../../test/fetchMock"
import type { MonsterDto } from "./MonsterConverter"
import {
  itemRecords,
  missionRecords,
  monsterBody,
  monsterDto,
  placeRecords,
  skillRecords,
} from "./testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const savedStatus = { exists: true, valid: true, error: null }

function renderMonsters(
  routes: Record<string, unknown> = {},
  monsters: unknown = [monsterDto()],
): FetchCall[] {
  const calls = mockFetch({
    "GET /admin/content/monsters": monsters,
    "GET /admin/content/places": placeRecords,
    "GET /admin/content/items": itemRecords,
    "GET /admin/content/skills": skillRecords,
    "GET /admin/content/missions": missionRecords,
    "GET /admin/draft": { exists: false, valid: true, error: null },
    "PUT /admin/content/monsters/monster-1": savedStatus,
    ...routes,
  })
  render(
    <MemoryRouter initialEntries={["/monsters"]}>
      <App />
    </MemoryRouter>,
  )
  return calls
}

async function openEdit(id = "monster-1") {
  const row = await screen.findByRole("row", { name: new RegExp(id) })
  await userEvent.click(within(row).getByRole("button", { name: "編輯" }))
  return screen.findByRole("dialog")
}

const save = (dialog: HTMLElement) =>
  userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

const lastBody = (calls: FetchCall[], method: string) =>
  calls.filter((call) => call.method === method).at(-1)?.body as MonsterDto

const setNumber = async (dialog: HTMLElement, label: string, value: string) => {
  const input = within(dialog).getByLabelText(label)
  await userEvent.clear(input)
  await userEvent.type(input, value)
}

describe("MonsterFormModal", () => {
  // 規格「Empty optional monster inputs stay unset」
  it("MonsterForm_LeavesOptionalFieldsUnset", async () => {
    const calls = renderMonsters()
    const dialog = await openEdit()

    for (const label of [
      "命中",
      "迴避",
      "穩定度",
      "穿甲",
      "物理暴擊",
      "魔法暴擊",
      "物理暴擊抵抗",
      "魔法暴擊抵抗",
      "魔法抵抗",
      "異常狀態抵抗",
    ]) {
      expect(within(dialog).getByLabelText(label)).toHaveValue("")
    }
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    const body = lastBody(calls, "PUT")
    for (const field of [
      "hit",
      "evasion",
      "stability",
      "armorPenetration",
      "physicalCritical",
      "magicCritical",
      "physicalCriticalResistance",
      "magicCriticalResistance",
      "magicResistance",
      "statusResistance",
    ]) {
      expect(field in body).toBe(false)
    }
  })

  // 規格 admin-console「Monsters cannot be given a random element」：怪物的屬性仍是六個屬性與無
  it("MonsterElementChoicesHaveNoRandom", async () => {
    renderMonsters()
    const dialog = await openEdit()

    await userEvent.click(within(dialog).getByRole("combobox", { name: "屬性" }))

    await waitFor(() =>
      expect(visibleOptions()).toEqual(["無", "地", "水", "火", "木", "風", "毒"]),
    )
  })

  // 規格「Structured fields are edited item by item」：怪物不再給職業經驗
  it("has no job experience input", async () => {
    renderMonsters()
    const dialog = await openEdit()

    expect(within(dialog).getByLabelText("名稱")).toBeInTheDocument()
    expect(within(dialog).queryByLabelText("職業經驗")).not.toBeInTheDocument()
  })

  it("saves a filled optional input and clears it again", async () => {
    const calls = renderMonsters({}, [monsterDto({ evasion: 12 })])
    const dialog = await openEdit()

    await setNumber(dialog, "命中", "30")
    await userEvent.clear(within(dialog).getByLabelText("迴避"))
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    expect(lastBody(calls, "PUT").hit).toBe(30)
    expect("evasion" in lastBody(calls, "PUT")).toBe(false)
  })

  // 規格「Monsters use the same formulas with their content values」：穿甲不設上限
  it("MonsterForm_SavesArmorPenetrationAboveOneHundred", async () => {
    const calls = renderMonsters()
    const dialog = await openEdit()

    await setNumber(dialog, "穿甲", "300")
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    expect(lastBody(calls, "PUT").armorPenetration).toBe(300)
  })

  it("saves the new money, closes the dialog and shows it in the list", async () => {
    let saved = monsterDto()
    const calls = renderMonsters({
      "GET /admin/content/monsters": () => [saved],
      // 伺服器讀回時會算出有效稀有度與可否孵化
      "PUT /admin/content/monsters/monster-1": (body: MonsterDto) => {
        saved = { ...body, effectiveRarity: "Common", effectiveHatchable: true }
        return savedStatus
      },
    })
    const dialog = await openEdit()

    // 等級與地點改由遭遇清單決定，怪物表單沒有這兩欄
    expect(within(dialog).queryByLabelText("等級")).not.toBeInTheDocument()
    expect(within(dialog).queryByRole("combobox", { name: "地區" })).not.toBeInTheDocument()
    await setNumber(dialog, "金錢", "40")
    await save(dialog)

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(lastBody(calls, "PUT")).toEqual({ ...monsterBody(monsterDto()), money: 40 })
    // 打開頁面讀一次，存檔後要再讀一次草稿狀態
    await waitFor(() =>
      expect(
        calls.filter((call) => call.method === "GET" && call.url === "/admin/draft").length,
      ).toBeGreaterThan(1),
    )
    const row = await screen.findByRole("row", { name: /monster-1/ })
    expect(within(row).getByText("40")).toBeInTheDocument()
  })

  // 規格 admin-console「Level bounds of a drop」
  it("saves the level bounds of a drop and leaves an empty one out", async () => {
    const calls = renderMonsters()
    const dialog = await openEdit()

    await setNumber(dialog, "掉落等級下限 1", "15")
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    expect(lastBody(calls, "PUT").drops).toEqual([
      { itemId: "item-204", dropRarity: 90, minimumMonsterLevel: 15, maximumMonsterLevel: null },
    ])
  })

  it("clears a level bound when its field is emptied", async () => {
    const drop = { itemId: "item-204", dropRarity: 90 }
    const calls = renderMonsters({}, [
      monsterDto({ drops: [{ ...drop, minimumMonsterLevel: 3, maximumMonsterLevel: 9 }] }),
    ])
    const dialog = await openEdit()

    await userEvent.clear(within(dialog).getByLabelText("掉落等級上限 1"))
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    expect(lastBody(calls, "PUT").drops).toEqual([
      { ...drop, minimumMonsterLevel: 3, maximumMonsterLevel: null },
    ])
  })

  it("adds a drop and an exclusive mission by name and sends their ids", async () => {
    const calls = renderMonsters({}, [monsterDto({ drops: [] })])
    const dialog = await openEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增掉落" }))
    await chooseOption(within(dialog).getByRole("combobox", { name: "掉落道具 1" }), "錢包")
    await setNumber(dialog, "掉落難度 1", "90")
    await chooseOption(within(dialog).getByRole("combobox", { name: "限定任務" }), "打敗米列")
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")?.exclusiveMissionId).toBe("mission-2"))
    expect(lastBody(calls, "PUT").drops).toEqual([
      { itemId: "item-204", dropRarity: 90, minimumMonsterLevel: null, maximumMonsterLevel: null },
    ])
  })

  it("does not offer daily missions as the exclusive mission", async () => {
    renderMonsters()
    const dialog = await openEdit()

    await userEvent.click(within(dialog).getByRole("combobox", { name: "限定任務" }))

    await waitFor(() => expect(visibleOptions()).toContain("打敗米列"))
    expect(visibleOptions()).toContain("無")
    expect(visibleOptions()).not.toContain("[每日]治安維持任務")
  })

  it("narrows long choice lists by name or id and tells same-named items apart", async () => {
    renderMonsters({}, [
      monsterDto({
        drops: [
          { itemId: "item-1", dropRarity: 5, minimumMonsterLevel: null, maximumMonsterLevel: null },
        ],
      }),
    ])
    const dialog = await openEdit()
    const itemChoices = within(dialog).getByRole("combobox", { name: "掉落道具 1" })

    await userEvent.click(itemChoices)
    await userEvent.type(itemChoices, "錢包")
    await waitFor(() => expect(visibleOptions()).toEqual(["錢包"]))
    await userEvent.clear(itemChoices)
    await userEvent.type(itemChoices, "item-2")

    await waitFor(() => expect(visibleOptions()).toEqual(["錢包", "布衣（item-2）"]))
  })

  it("keeps only NPC fields and zeroes the rest when marked as an NPC", async () => {
    const calls = renderMonsters({}, [
      monsterDto({ exclusiveMissionId: "mission-2", encounterRate: 30 }),
    ])
    const dialog = await openEdit()
    expect(within(dialog).getByLabelText("物理傷害")).toBeInTheDocument()

    await userEvent.click(within(dialog).getByRole("checkbox", { name: "NPC" }))

    for (const hidden of [
      "金錢",
      "HP",
      "SP",
      "物理傷害",
      "魔法傷害",
      "物理護甲",
      "魔法護甲",
      "力量",
      "命中",
      "經驗",
    ]) {
      expect(within(dialog).queryByLabelText(hidden)).not.toBeInTheDocument()
    }
    expect(within(dialog).queryByRole("button", { name: "新增掉落" })).not.toBeInTheDocument()
    expect(within(dialog).getByLabelText("名稱")).toBeInTheDocument()
    expect(within(dialog).getByRole("combobox", { name: "限定任務" })).toBeInTheDocument()
    expect(within(dialog).getByLabelText("遇敵率")).toBeInTheDocument()
    await userEvent.type(within(dialog).getByLabelText("遭遇訊息"), "你好")
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")?.isNpc).toBe(true))
    expect(lastBody(calls, "PUT")).toEqual({
      ...monsterBody(monsterDto()),
      hitPoints: 0,
      skillPoints: 0,
      physicalDamage: 0,
      magicDamage: 0,
      physicalArmor: 0,
      magicArmor: 0,
      strength: 0,
      intelligence: 0,
      agility: 0,
      spirit: 0,
      element: "None",
      experience: 0,
      money: 0,
      drops: [],
      skills: [],
      exclusiveMissionId: "mission-2",
      encounterRate: 30,
      isNpc: true,
      npcMessage: "你好",
    })
  })

  it("does not send an NPC message for a monster that is not an NPC", async () => {
    const calls = renderMonsters({}, [monsterDto({ isNpc: true, npcMessage: "你好" })])
    const dialog = await openEdit()

    await userEvent.click(within(dialog).getByRole("checkbox", { name: "NPC" }))
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")?.isNpc).toBe(false))
    expect(lastBody(calls, "PUT").npcMessage).toBeNull()
  })

  it("creates from a copy with the id cleared and keeps the other fields", async () => {
    const calls = renderMonsters({ "POST /admin/content/monsters": respond(201, savedStatus) })
    await screen.findByRole("row", { name: /monster-1/ })
    await userEvent.click(screen.getByRole("button", { name: "新增" }))
    const dialog = await screen.findByRole("dialog")

    await chooseOption(within(dialog).getByRole("combobox", { name: "複製自" }), "monster-1 史萊姆")
    expect(within(dialog).getByLabelText("id")).toHaveValue("")
    await userEvent.type(within(dialog).getByLabelText("id"), "monster-900")
    await save(dialog)

    await waitFor(() =>
      expect(lastBody(calls, "POST")).toEqual({ ...monsterBody(monsterDto()), id: "monster-900" }),
    )
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("creates from a blank form", async () => {
    const calls = renderMonsters({ "POST /admin/content/monsters": respond(201, savedStatus) })
    await screen.findByRole("row", { name: /monster-1/ })
    await userEvent.click(screen.getByRole("button", { name: "新增" }))
    const dialog = await screen.findByRole("dialog")

    await userEvent.type(within(dialog).getByLabelText("id"), "monster-900")
    await userEvent.type(within(dialog).getByLabelText("名稱"), "新怪")
    await userEvent.type(within(dialog).getByLabelText("經驗"), "5")
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "POST")?.id).toBe("monster-900"))
    expect(lastBody(calls, "POST")).toMatchObject({
      name: "新怪",
      experience: 5,
      money: 0,
      element: "None",
      drops: [],
      skills: [],
      exclusiveMissionId: null,
      isNpc: false,
      npcMessage: null,
    })
  })

  // 規格 admin-console「Changing a monster's experience」
  it("shows the experience and saves the changed value", async () => {
    const calls = renderMonsters()
    const dialog = await openEdit()
    expect(within(dialog).getByLabelText("經驗")).toHaveValue("13")

    await setNumber(dialog, "經驗", "20")
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")?.experience).toBe(20))
  })

  // 規格 admin-console「Experience is required for a new monster」
  it("requires the experience of a new monster before sending anything", async () => {
    const calls = renderMonsters({ "POST /admin/content/monsters": respond(201, savedStatus) })
    await screen.findByRole("row", { name: /monster-1/ })
    await userEvent.click(screen.getByRole("button", { name: "新增" }))
    const dialog = await screen.findByRole("dialog")
    await userEvent.type(within(dialog).getByLabelText("id"), "monster-900")
    await userEvent.type(within(dialog).getByLabelText("名稱"), "新怪")
    expect(within(dialog).getByLabelText("經驗")).toHaveValue("")

    await save(dialog)

    expect(await within(dialog).findByText("請填寫經驗")).toBeInTheDocument()
    expect(calls.filter((call) => call.method === "POST")).toHaveLength(0)
  })

  // 規格 content-draft「Monster level-1 values accept one decimal place」的表單部分
  it("saves values with one decimal place", async () => {
    const calls = renderMonsters()
    const dialog = await openEdit()

    await setNumber(dialog, "物理傷害", "3.5")
    await setNumber(dialog, "經驗", "7.6")
    await setNumber(dialog, "命中", "2.1")
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    expect(lastBody(calls, "PUT")).toMatchObject({ physicalDamage: 3.5, experience: 7.6, hit: 2.1 })
  })

  it.each(["物理傷害", "經驗", "金錢", "命中"])(
    "does not save %s with two decimal places",
    async (label) => {
      const calls = renderMonsters()
      const dialog = await openEdit()

      await setNumber(dialog, label, "3.25")
      await save(dialog)

      expect(await within(dialog).findByText(`${label}最多寫到小數一位`)).toBeInTheDocument()
      expect(calls.some((call) => call.method === "PUT")).toBe(false)
    },
  )

  it("does not let the id change while editing", async () => {
    renderMonsters()
    const dialog = await openEdit()

    expect(within(dialog).getByLabelText("id")).toBeDisabled()
  })

  it("keeps the dialog open and shows the error when the id already exists", async () => {
    renderMonsters({
      "POST /admin/content/monsters": respond(409, { field: "id", message: "id monster-1 已存在" }),
    })
    await screen.findByRole("row", { name: /monster-1/ })
    await userEvent.click(screen.getByRole("button", { name: "新增" }))
    const dialog = await screen.findByRole("dialog")
    await userEvent.type(within(dialog).getByLabelText("id"), "monster-1")
    await userEvent.type(within(dialog).getByLabelText("名稱"), "重複")
    await userEvent.type(within(dialog).getByLabelText("經驗"), "5")

    await save(dialog)

    expect(await within(dialog).findByText(/id monster-1 已存在/)).toBeInTheDocument()
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("requires a name before sending anything", async () => {
    const calls = renderMonsters()
    const dialog = await openEdit()

    await userEvent.clear(within(dialog).getByLabelText("名稱"))
    await save(dialog)

    expect(await within(dialog).findByText("請填寫名稱")).toBeInTheDocument()
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
  })

  it("adds a skill by name with its level and activation rate", async () => {
    const calls = renderMonsters({}, [monsterDto({ skills: [] })])
    const dialog = await openEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增技能" }))
    await chooseOption(within(dialog).getByRole("combobox", { name: "技能 1" }), "爆氣")
    await setNumber(dialog, "技能等級 1", "2")
    await setNumber(dialog, "發動率 1", "10")
    await save(dialog)

    await waitFor(() =>
      expect(lastBody(calls, "PUT")?.skills).toEqual([
        { skillId: "skill-1", level: 2, activationRate: 10 },
      ]),
    )
  })

  it("shows the saved skills by name and can remove them", async () => {
    const calls = renderMonsters()
    const dialog = await openEdit()
    expect(within(dialog).getByTitle("爆氣")).toBeInTheDocument()

    await userEvent.click(within(dialog).getByRole("button", { name: "刪除技能 1" }))
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")?.skills).toEqual([]))
  })

  it("does not let a skill level go above the chosen skill's maximum", async () => {
    const calls = renderMonsters({}, [monsterDto({ skills: [] })])
    const dialog = await openEdit()
    await userEvent.click(within(dialog).getByRole("button", { name: "新增技能" }))
    await chooseOption(within(dialog).getByRole("combobox", { name: "技能 1" }), "水彈")
    await setNumber(dialog, "技能等級 1", "4")
    await setNumber(dialog, "發動率 1", "10")

    await save(dialog)

    expect(await within(dialog).findByText("水彈的等級上限是 3")).toBeInTheDocument()
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
  })

  it("checks the level again when the skill changes to one with a lower maximum", async () => {
    const calls = renderMonsters({}, [
      monsterDto({ skills: [{ skillId: "skill-1", level: 5, activationRate: 10 }] }),
    ])
    const dialog = await openEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "技能 1" }), "水彈")
    await save(dialog)

    expect(await within(dialog).findByText("水彈的等級上限是 3")).toBeInTheDocument()
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
  })

  it("keeps the dialog open and names the field when the skill no longer exists", async () => {
    renderMonsters({
      "PUT /admin/content/monsters/monster-1": respond(400, {
        field: "skills[0].skillId",
        message: "技能 skill-1 不存在",
      }),
    })
    const dialog = await openEdit()

    await save(dialog)

    expect(await within(dialog).findByText(/skills\[0\]\.skillId/)).toBeInTheDocument()
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("hides the skills of an NPC", async () => {
    renderMonsters()
    const dialog = await openEdit()

    await userEvent.click(within(dialog).getByRole("checkbox", { name: "NPC" }))

    expect(within(dialog).queryByRole("button", { name: "新增技能" })).not.toBeInTheDocument()
  })

  it("shows the path and blocks saving when the item choices have a problem", async () => {
    const calls = renderMonsters({ "GET /admin/content/items": [{ id: "item-204" }] })
    const dialog = await openEdit()

    expect(await within(dialog).findByText(/items\[0\]\.name/)).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: "儲存" })).toBeDisabled()
    expect(calls.some((call) => call.method === "PUT")).toBe(false)
  })

  it("blocks saving when the skill choices have a problem, because the level cannot be checked", async () => {
    renderMonsters({ "GET /admin/content/skills": [{ id: "skill-1" }] })
    const dialog = await openEdit()

    expect(await within(dialog).findByText(/skills\[0\]/)).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: "儲存" })).toBeDisabled()
  })
})

// 規格 admin-console「The monster form edits rarity and whether it can hatch」
describe("MonsterFormModal rarity and hatching", () => {
  const formItem = (dialog: HTMLElement, label: string) =>
    within(dialog).getByRole("combobox", { name: label }).closest<HTMLElement>(".ant-form-item")!
  const shown = (dialog: HTMLElement, label: string) =>
    formItem(dialog, label).querySelector(".ant-select")?.textContent
  const beside = (dialog: HTMLElement, label: string) =>
    formItem(dialog, label).querySelector(".ant-form-item-extra")?.textContent

  it("shows the default the game uses beside each select", async () => {
    renderMonsters()
    const dialog = await openEdit()

    expect([shown(dialog, "稀有度"), beside(dialog, "稀有度")]).toEqual(["依出現率", "普通"])
    expect([shown(dialog, "可孵化"), beside(dialog, "可孵化")]).toEqual(["預設", "可以"])
    await userEvent.click(within(dialog).getByRole("combobox", { name: "稀有度" }))
    expect(visibleOptions()).toEqual(["依出現率", "普通", "少見", "稀有", "傳說"])

    await setNumber(dialog, "遇敵率", "5")
    expect(beside(dialog, "稀有度")).toBe("少見")
  })

  it("saves a stated rarity and a monster that cannot hatch", async () => {
    const calls = renderMonsters()
    const dialog = await openEdit()

    await chooseOption(within(dialog).getByRole("combobox", { name: "稀有度" }), "稀有")
    await chooseOption(within(dialog).getByRole("combobox", { name: "可孵化" }), "不可以")
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    expect([lastBody(calls, "PUT").rarity, lastBody(calls, "PUT").hatchable]).toEqual([
      "Rare",
      false,
    ])
  })

  it("leaves unstated fields out of the saved record", async () => {
    const calls = renderMonsters()
    const dialog = await openEdit()

    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    const body = lastBody(calls, "PUT")
    expect(["rarity", "hatchable"].filter((key) => key in body)).toEqual([])
  })

  it("locks hatching for a mission monster", async () => {
    const calls = renderMonsters({}, [
      monsterDto({ exclusiveMissionId: "mission-2", effectiveHatchable: false }),
    ])
    const dialog = await openEdit()

    expect(within(dialog).getByRole("combobox", { name: "可孵化" })).toBeDisabled()
    expect(shown(dialog, "可孵化")).toBe("不可以")
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    expect("hatchable" in lastBody(calls, "PUT")).toBe(false)
  })
})

// 規格 monster-star-settings「The admin edits a monster's star settings」
describe("MonsterFormModal star settings", () => {
  const drop = {
    itemId: "item-660",
    dropRarity: 334,
    minimumMonsterLevel: null,
    maximumMonsterLevel: null,
  }
  const starGroup = (dialog: HTMLElement, index: number) =>
    within(dialog).getByRole("group", { name: `星數設定 ${index}` })

  it("adds an entry for a star", async () => {
    const calls = renderMonsters()
    const dialog = await openEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增星數設定" }))
    await chooseOption(within(starGroup(dialog, 1)).getByRole("combobox", { name: "星數" }), "2 星")
    await userEvent.click(within(starGroup(dialog, 1)).getByRole("button", { name: "新增掉落" }))
    await chooseOption(
      within(starGroup(dialog, 1)).getByRole("combobox", { name: "掉落道具 1" }),
      "黏液",
    )
    await setNumber(starGroup(dialog, 1), "掉落難度 1", "334")
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    expect(lastBody(calls, "PUT")).toEqual(
      monsterBody(monsterDto({ stars: [{ star: 2, drops: [drop] }] })),
    )
  })

  it("saves the record unchanged", async () => {
    const dto = monsterDto({
      stars: [
        { star: 1, drops: [drop] },
        { star: 3, drops: [] },
      ],
    })
    const calls = renderMonsters({}, [dto])

    await save(await openEdit())

    await waitFor(() => expect(lastBody(calls, "PUT")).toEqual(monsterBody(dto)))
  })

  it("removes an entry and offers its star again", async () => {
    const calls = renderMonsters({}, [
      monsterDto({
        stars: [
          { star: 1, drops: [drop] },
          { star: 2, drops: [] },
        ],
      }),
    ])
    const dialog = await openEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "刪除星數設定 1" }))
    await userEvent.click(within(starGroup(dialog, 1)).getByRole("combobox", { name: "星數" }))
    await waitFor(() => expect(visibleOptions()).toEqual(["1 星", "2 星", "3 星", "4 星", "5 星"]))
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    expect(lastBody(calls, "PUT").stars).toEqual([{ star: 2, drops: [] }])
  })

  // 一顆星只能有一份：新增時接下一顆沒用過的，選單不列別份已經用的，五顆都有就不能再加
  it("keeps one entry per star", async () => {
    renderMonsters({}, [monsterDto({ stars: [1, 2, 4, 5].map((star) => ({ star, drops: [] })) })])
    const dialog = await openEdit()

    await userEvent.click(within(dialog).getByRole("button", { name: "新增星數設定" }))
    await userEvent.click(within(starGroup(dialog, 5)).getByRole("combobox", { name: "星數" }))

    await waitFor(() => expect(visibleOptions()).toEqual(["3 星"]))
    expect(within(dialog).getByRole("button", { name: "新增星數設定" })).toBeDisabled()
  })

  it("an NPC keeps no star settings", async () => {
    const calls = renderMonsters({}, [monsterDto({ stars: [{ star: 2, drops: [drop] }] })])
    const dialog = await openEdit()

    await userEvent.click(within(dialog).getByRole("checkbox", { name: "NPC" }))
    await save(dialog)

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    expect(lastBody(calls, "PUT").stars).toEqual([])
  })
})
