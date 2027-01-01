import { cleanup, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { InfoMonster, InfoMonstersVo } from "../../game/infoMonsters"
import {
  levelsPerStar,
  makeInfoGuide,
  makeInfoItems,
  makeInfoJobs,
  makeInfoMonster,
  makeInfoMonsters,
  makeInfoMonsterStar,
} from "../../test/fixtures"
import { InfoPage } from "./InfoPage"

const address = () => window.location.pathname + window.location.search

const loaded = () => waitFor(() => expect(screen.queryByText("讀取中")).toBeNull())

const openPage = async (path: string, data: InfoMonstersVo = makeInfoMonsters()) => {
  window.history.replaceState(null, "", path)
  const api = {
    getInfoJobs: vi.fn(async () => makeInfoJobs()),
    getInfoMonsters: vi.fn(async () => data),
    getInfoItems: vi.fn(async () => makeInfoItems()),
    getInfoGuide: vi.fn(async () => makeInfoGuide()),
  }
  render(<InfoPage api={api} />)
  await loaded()
  return api
}

const press = (name: string | RegExp, area: HTMLElement = document.body) =>
  userEvent.click(within(area).getByRole("button", { name }))
const openSection = (name: string) =>
  press(name, screen.getByRole("navigation", { name: "資訊分類" }))

const detail = () => screen.getByRole("dialog")
const card = (name: string) =>
  screen.getByText(name, { selector: "b" }).closest<HTMLElement>("button")!
const search = () => screen.getByRole("textbox", { name: "怪物名稱" })
const placeNames = () =>
  screen
    .queryAllByRole("region", { hidden: true })
    .map((region) => region.getAttribute("aria-label"))
const pressed = (group: string, area: HTMLElement = document.body) =>
  within(within(area).getByRole("group", { name: group, hidden: true }))
    .getAllByRole("button", { hidden: true })
    .filter((button) => button.getAttribute("aria-pressed") === "true")
    .map((button) => button.textContent)

const withMonster = (
  overrides: Partial<InfoMonster>,
  placeOverrides: Partial<InfoMonstersVo["places"][number]> = {},
) => {
  const [place] = makeInfoMonsters().places
  return makeInfoMonsters({
    places: [{ ...place, ...placeOverrides }],
    monsters: [makeInfoMonster(overrides)],
  })
}

beforeEach(() => window.history.replaceState(null, "", "/info/monsters"))
afterEach(() => window.history.replaceState(null, "", "/"))

describe("the sections", () => {
  // 規格「Moving between sections」
  it("selecting 怪物 shows its list and closes the job's detail", async () => {
    await openPage("/info/jobs/job-10")
    expect(detail()).toBeInTheDocument()

    await openSection("怪物")

    await loaded()
    expect(address()).toBe("/info/monsters")
    expect(placeNames()).toEqual(["中央平原"])
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(screen.getByRole("button", { name: "怪物" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("button", { name: "職業" })).not.toHaveAttribute("aria-current")
  })

  // 規格「A section's data is requested once」
  it("a section's data is requested the first time only", async () => {
    const api = await openPage("/info/monsters")
    expect(api.getInfoJobs).not.toHaveBeenCalled()
    await openSection("職業")
    await loaded()

    await openSection("怪物")

    expect(placeNames()).toEqual(["中央平原"])
    expect(api.getInfoMonsters).toHaveBeenCalledTimes(1)
    expect(api.getInfoJobs).toHaveBeenCalledTimes(1)
  })

  it("leaving while the data is on its way does not request it again", async () => {
    window.history.replaceState(null, "", "/info/monsters")
    let respond: (data: InfoMonstersVo) => void = () => {}
    const getInfoMonsters = vi.fn(
      () => new Promise<InfoMonstersVo>((resolve) => (respond = resolve)),
    )
    render(
      <InfoPage
        api={{
          getInfoJobs: async () => makeInfoJobs(),
          getInfoMonsters,
          getInfoItems: async () => makeInfoItems(),
          getInfoGuide: async () => makeInfoGuide(),
        }}
      />,
    )
    await openSection("職業")
    respond(makeInfoMonsters())

    await openSection("怪物")

    await loaded()
    expect(placeNames()).toEqual(["中央平原"])
    expect(getInfoMonsters).toHaveBeenCalledTimes(1)
  })
})

describe("the address", () => {
  // 規格「Monster addresses」的例子表；monster-1 是史萊姆、monster-2 是冰龍
  it.each([
    ["/info/monsters", "/info/monsters", "中央大陸", "1", null],
    ["/info/monsters?area=central&stars=1", "/info/monsters", "中央大陸", "1", null],
    [
      "/info/monsters?area=magic&stars=5",
      "/info/monsters?area=magic&stars=5",
      "魔法王國",
      "5",
      null,
    ],
    ["/info/monsters?area=nowhere&stars=9", "/info/monsters", "中央大陸", "1", null],
    ["/info/monsters/monster-2", "/info/monsters/monster-2?area=magic", "魔法王國", "1", "冰龍"],
    [
      "/info/monsters/monster-1?stars=3",
      "/info/monsters/monster-1?area=central&stars=3",
      "中央大陸",
      "3",
      "史萊姆",
    ],
    ["/info/monsters/monster-999?stars=3", "/info/monsters?stars=3", "中央大陸", "3", null],
  ])("%s shows %s without a new history entry", async (opened, shown, area, stars, monster) => {
    window.history.replaceState(null, "", opened)
    const entries = window.history.length

    await openPage(opened)

    await waitFor(() => expect(address()).toBe(shown))
    expect(window.history.length).toBe(entries)
    const list = document.querySelector("main")!
    expect(pressed("大區", list)).toEqual([area])
    expect(pressed("星數", list)).toEqual([stars])
    expect(screen.queryByRole("dialog")?.getAttribute("aria-label") ?? null).toBe(monster)
  })

  // 規格「Changing the star level does not add history」
  it("back after changing the star level leaves the section", async () => {
    await openPage("/info/jobs")
    await openSection("怪物")
    await loaded()
    await press("3")
    expect(address()).toBe("/info/monsters?stars=3")

    window.history.back()

    await waitFor(() => expect(address()).toBe("/info/jobs"))
    expect(await screen.findByRole("region", { name: "一階" })).toBeInTheDocument()
  })
})

describe("the monster list", () => {
  // 規格「Places of the selected area」「Selecting another area」
  it("shows the places of the selected area", async () => {
    await openPage("/info/monsters")
    expect(pressed("大區")).toEqual(["中央大陸"])
    expect(placeNames()).toEqual(["中央平原"])

    await press("魔法王國")

    expect(placeNames()).toEqual(["魔法森林"])
    expect(address()).toBe("/info/monsters?area=magic")
  })

  // 規格「A place heading and a card」「A common monster has no mark」
  it("the heading and the cards follow the star level", async () => {
    await openPage("/info/monsters")
    const place = () => screen.getByRole("region", { name: "中央平原" })
    expect(place()).toHaveTextContent("Lv 1～5")
    expect(place()).toHaveTextContent("香茅綠地、綠風草地")
    expect(card("史萊姆王")).toHaveTextContent(/稀有/)
    expect(card("史萊姆王").textContent).toContain("Lv 2\u3000水屬性")
    expect(card("史萊姆")).not.toHaveTextContent(/稀有/)

    await press("2")

    expect(place()).toHaveTextContent("Lv 13～17")
    expect(card("史萊姆王").textContent).toContain("Lv 14\u3000水屬性")
  })

  // 規格「Searching across areas」
  it("a search looks in every area and marks none", async () => {
    await openPage("/info/monsters")

    await userEvent.type(search(), "龍")

    expect(placeNames()).toEqual(["中央平原", "魔法森林"])
    expect(card("火龍")).toBeInTheDocument()
    expect(card("冰龍")).toBeInTheDocument()
    expect(screen.queryByText("史萊姆")).toBeNull()
    expect(pressed("大區")).toEqual([])
  })

  // 規格「Nothing matches」
  it("says so when nothing matches", async () => {
    await openPage("/info/monsters")

    await userEvent.type(search(), "不存在")

    expect(screen.getByRole("status")).toHaveTextContent("沒有「不存在」")
    expect(placeNames()).toEqual([])
  })

  // 規格「Selecting an area clears the search」
  it("selecting an area clears the search", async () => {
    await openPage("/info/monsters")
    await userEvent.type(search(), "龍")

    await press("魔法王國")

    expect(search()).toHaveValue("")
    expect(placeNames()).toEqual(["魔法森林"])
  })

  // 規格「Clearing the search」
  it("the clear button returns to the selected area", async () => {
    await openPage("/info/monsters")
    expect(screen.queryByRole("button", { name: "清除" })).toBeNull()
    await userEvent.type(search(), "龍")

    await press("清除")

    expect(search()).toHaveValue("")
    expect(search()).toHaveFocus()
    expect(placeNames()).toEqual(["中央平原"])
  })

  const starChoices = () =>
    within(screen.getByRole("group", { name: "星數" }))
      .getAllByRole("button")
      .map((button) => button.textContent)

  // 規格「An area with fewer than five star levels」「A star level the area does not have」
  it("an area with two star levels offers only those", async () => {
    const stars = levelsPerStar(1, 2, [1, 2])
    await openPage(
      "/info/monsters?stars=4",
      withMonster({ stars: stars.map(makeInfoMonsterStar) }, { stars }),
    )

    expect(card("史萊姆")).toBeInTheDocument()
    expect(starChoices()).toEqual(["1", "2"])
    expect(pressed("星數")).toEqual(["1"])
    await waitFor(() => expect(address()).toBe("/info/monsters"))
  })

  // 有搜尋文字時星數到公開大區中最多的級數，選了所在大區沒有的星數也算數；清掉搜尋就回到大區有的
  it("a search offers the star levels of every area", async () => {
    const stars = levelsPerStar(1, 2, [1, 2])
    const { places, monsters } = makeInfoMonsters()
    await openPage(
      "/info/monsters",
      makeInfoMonsters({
        places: [{ ...places[0], stars }, places[1]],
        monsters: monsters.map((monster) =>
          monster.placeId === 1 ? { ...monster, stars: stars.map(makeInfoMonsterStar) } : monster,
        ),
      }),
    )
    await userEvent.type(search(), "龍")
    expect(starChoices()).toEqual(["1", "2", "3", "4", "5"])

    await press("4")

    expect(pressed("星數")).toEqual(["4"])
    // 中央平原的火龍只到 2 星，照樣列出來
    expect(placeNames()).toEqual(["中央平原", "魔法森林"])
    expect(card("火龍")).toHaveTextContent("1～2 星火龍")
    await userEvent.click(card("冰龍"))
    expect(pressed("星數", detail())).toEqual(["4"])
    await press("關閉")
    await press("清除")
    expect(starChoices()).toEqual(["1", "2"])
    expect(pressed("星數")).toEqual(["1"])
    expect(placeNames()).toEqual(["中央平原"])
    // 上一次搜尋選的星數不留到下一次
    await userEvent.type(search(), "龍")
    expect(pressed("星數")).toEqual(["1"])
  })

  // 上一頁回到打開明細之前的清單，星數也是那時候的；網址寫得了的 2 星與寫不了的 4 星都一樣
  it.each([
    ["2", "5"],
    ["4", "5"],
    ["4", "2"],
  ])("back restores star level %s of a search after %s in a detail", async (before, chosen) => {
    const stars = levelsPerStar(1, 2, [1, 2])
    const { places, monsters } = makeInfoMonsters()
    await openPage(
      "/info/monsters",
      makeInfoMonsters({
        places: [{ ...places[0], stars }, places[1]],
        monsters: monsters.map((monster) =>
          monster.placeId === 1 ? { ...monster, stars: stars.map(makeInfoMonsterStar) } : monster,
        ),
      }),
    )
    await userEvent.type(search(), "龍")
    await press(before)
    await userEvent.click(card("冰龍"))
    await press(chosen, detail())

    window.history.back()

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(pressed("星數")).toEqual([before])
  })

  // 規格「Searching finds a monster of a higher star level」
  it("a search lists a monster met only from a higher star level", async () => {
    const stars = levelsPerStar(6, 8, [3, 4, 5]).map(makeInfoMonsterStar)
    await openPage("/info/monsters", withMonster({ name: "暗影獵手", rarity: "Rare", stars }))
    expect(screen.queryByText("暗影獵手")).toBeNull()

    await userEvent.type(search(), "暗影")

    expect(card("暗影獵手")).toHaveTextContent("稀有3 星起暗影獵手Lv 30～32")
    await userEvent.click(card("暗影獵手"))
    expect(pressed("星數", detail())).toEqual(["3"])
    await press("關閉")
    // 打開明細不動下面的清單
    expect(pressed("星數")).toEqual(["1"])
    await press("3")
    expect(card("暗影獵手")).not.toHaveTextContent("星起")
  })

  // 規格「Monster detail window of the information page」：明細的星數跟清單的是同一個，搜尋中也一樣。
  // 清單所在的大區有 2 級星數，明細的冰龍有 5 級：選大區有的與沒有的都要跟著換
  it.each([
    ["2", "Lv 13～14"],
    ["5", "Lv 49～50"],
  ])("star level %s chosen in a detail over a search changes the list", async (chosen, levels) => {
    const stars = levelsPerStar(1, 2, [1, 2])
    const { places, monsters } = makeInfoMonsters()
    await openPage(
      "/info/monsters",
      makeInfoMonsters({
        places: [{ ...places[0], stars }, places[1]],
        monsters: monsters.map((monster) =>
          monster.placeId === 1 ? { ...monster, stars: stars.map(makeInfoMonsterStar) } : monster,
        ),
      }),
    )
    await userEvent.type(search(), "龍")
    await press("4")
    await userEvent.click(card("冰龍"))

    await press(chosen, detail())
    await press("關閉")

    expect(pressed("星數")).toEqual([chosen])
    expect(placeNames()).toContain("魔法森林")
    expect(card("冰龍")).toHaveTextContent(levels)
  })

  // 規格「The request fails」
  it("a failed request can be retried", async () => {
    const getInfoMonsters = vi
      .fn<() => Promise<InfoMonstersVo>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(makeInfoMonsters())
    render(
      <InfoPage
        api={{
          getInfoJobs: async () => makeInfoJobs(),
          getInfoMonsters,
          getInfoItems: async () => makeInfoItems(),
          getInfoGuide: async () => makeInfoGuide(),
        }}
      />,
    )
    expect(await screen.findByText("讀取失敗")).toBeInTheDocument()

    await press("重試")

    expect(await screen.findByRole("region", { name: "中央平原" })).toBeInTheDocument()
    expect(getInfoMonsters).toHaveBeenCalledTimes(2)
  })
})

describe("the monster detail window", () => {
  const values = (area: HTMLElement = detail()) =>
    Object.fromEntries(
      within(area)
        .getAllByRole("term")
        .map((term) => [term.textContent, term.nextElementSibling?.textContent]),
    )
  const drops = () =>
    within(detail())
      .queryAllByRole("listitem")
      .filter((item) => item.querySelector('[data-asset^="items/"]'))
      .map((item) => item.textContent)

  // 規格「Opening a detail」
  it("opens over the list with the star level kept", async () => {
    await openPage("/info/monsters?stars=2")

    await userEvent.click(card("史萊姆王"))

    expect(within(detail()).getByRole("heading", { level: 2 })).toHaveTextContent("史萊姆王")
    expect(address()).toBe("/info/monsters/monster-7?area=central&stars=2")
    expect(placeNames()).toContain("中央平原")
    expect(detail().querySelector('[data-asset="monsters/monster-7"]')).not.toBeNull()
    expect(detail().querySelector('[data-asset="battlefields/1"]')).not.toBeNull()
    expect(within(detail()).getByText("稀有")).toBeInTheDocument()
    expect(within(detail()).getByText("水屬性")).toBeInTheDocument()
  })

  // 規格「A detail opened from a search keeps the list's area」
  it("a monster found by searching keeps the area of the list after a reload", async () => {
    const api = await openPage("/info/monsters")
    await userEvent.type(screen.getByRole("textbox", { name: "怪物名稱" }), "冰龍")
    await userEvent.click(card("冰龍"))
    expect(address()).toBe("/info/monsters/monster-2?area=central")

    cleanup()
    render(<InfoPage api={api} />)
    await loaded()

    expect(address()).toBe("/info/monsters/monster-2?area=central")
    expect(within(detail()).getByRole("heading", { level: 2 })).toHaveTextContent("冰龍")
    expect(placeNames()).toContain("中央平原")
    expect(placeNames()).not.toContain("魔法森林")
  })

  // 規格「Closing returns to the list」
  it("closing returns the focus to the card", async () => {
    await openPage("/info/monsters?stars=2")
    await userEvent.click(card("史萊姆王"))

    await press("關閉")

    expect(screen.queryByRole("dialog")).toBeNull()
    expect(address()).toBe("/info/monsters?stars=2")
    expect(card("史萊姆王")).toHaveFocus()
  })

  // 規格「Where the monster is met」的例子表
  it.each([
    [[], "中央平原"],
    [["香茅綠地"], "中央平原　香茅綠地"],
  ])("met in %j reads %s", async (subPlaces, line) => {
    await openPage("/info/monsters/monster-1", withMonster({ subPlaces }))

    expect(
      within(detail()).getByText(
        (_, element) => element?.textContent === line && element.tagName === "P",
      ),
    ).toBeInTheDocument()
  })

  // 規格「Stats follow the star level」
  it("the stats follow the star level chosen in the detail", async () => {
    const first = makeInfoMonsterStar({
      minimumLevel: 3,
      maximumLevel: 4,
      minimum: { healthPoints: 110, experience: 55, money: 22 },
      maximum: { healthPoints: 116, experience: 58, money: 23 },
    })
    const second = makeInfoMonsterStar({
      stars: 2,
      minimumLevel: 15,
      maximumLevel: 15,
      minimum: { healthPoints: 1198 },
      maximum: { healthPoints: 1198 },
    })
    await openPage(
      "/info/monsters/monster-1",
      withMonster({ stars: [first, second] }, { stars: levelsPerStar(1, 5, [1, 2]) }),
    )
    expect(detail()).toHaveTextContent("Lv 3～4")
    expect(values()).toMatchObject({ HP: "110～116", 經驗: "55～58", 金錢: "22～23" })

    await press("2", detail())

    expect(within(detail()).getByText("Lv 15")).toBeInTheDocument()
    expect(values()).toMatchObject({ HP: "1,198" })
    expect(address()).toBe("/info/monsters/monster-1?area=central&stars=2")
    expect(pressed("星數", document.querySelector("main")!)).toEqual(["2"])
  })

  // 規格「Skills」
  it("lists the skills with their rate and effects", async () => {
    const skill = {
      id: "skill-1",
      name: "火球",
      rate: 15,
      level: 1,
      rows: [
        { kind: "Cost", text: "SP 5" },
        { kind: "Effect", text: "魔法傷害 120%" },
      ],
    } as const
    const stars = levelsPerStar(1, 1).map((levels) =>
      makeInfoMonsterStar({ ...levels, skills: [skill] }),
    )
    await openPage("/info/monsters/monster-1", withMonster({ stars }))

    const skills = within(detail()).getByRole("region", { name: "技能" })
    expect(skills).toHaveTextContent("火球")
    expect(skills).toHaveTextContent("發動率 15%")
    expect(skills).toHaveTextContent("魔法傷害 120%")
    expect(skills).not.toHaveTextContent("SP 5")
    expect(skills).not.toHaveTextContent("沒有技能")
  })

  it("says so when the monster has no skill", async () => {
    await openPage("/info/monsters/monster-1")

    expect(within(detail()).getByRole("region", { name: "技能" })).toHaveTextContent("沒有技能")
  })

  // 規格「Drops are merged and ordered」
  it("merges the monster's drops with the place's", async () => {
    await openPage(
      "/info/monsters/monster-1",
      withMonster(
        {
          stars: [
            makeInfoMonsterStar({
              drops: [
                {
                  itemId: "item-1",
                  itemName: "甲",
                  denominator: 100,
                  minimumMonsterLevel: null,
                  maximumMonsterLevel: null,
                },
              ],
            }),
          ],
        },
        {
          drops: [
            {
              itemId: "item-2",
              itemName: "乙",
              denominator: 3,
              minimumMonsterLevel: null,
              maximumMonsterLevel: null,
            },
            {
              itemId: "item-3",
              itemName: "丙",
              denominator: 100,
              minimumMonsterLevel: null,
              maximumMonsterLevel: null,
            },
          ],
        },
      ),
    )

    expect(drops()).toEqual(["乙33.3%", "甲1%", "丙1%"])
  })

  // 規格「A drop outside the level range is left out」「A place drop limited by monster level」
  it("leaves out a drop the levels do not reach", async () => {
    const drop = {
      itemId: "item-4",
      itemName: "丁",
      denominator: 100,
      minimumMonsterLevel: 10,
      maximumMonsterLevel: null,
    }
    const stars = levelsPerStar(3, 4).map((levels) =>
      makeInfoMonsterStar({ ...levels, drops: [drop] }),
    )
    await openPage(
      "/info/monsters/monster-1",
      withMonster({ stars }, { drops: [{ ...drop, itemName: "戊" }] }),
    )
    expect(drops()).toEqual([])

    await press("2", detail())

    expect(drops()).toEqual(["丁1%", "戊1%"])
  })

  it("lists the drops of the selected star level", async () => {
    const dropsAt = [
      ["素材", "石頭一"],
      ["素材", "石頭二"],
      ["素材", "石頭二", "星髓"],
    ]
    const stars = levelsPerStar(1, 2, [1, 2, 3]).map((levels, index) =>
      makeInfoMonsterStar({
        ...levels,
        drops: dropsAt[index].map((itemName) => ({
          itemId: itemName,
          itemName,
          denominator: 100,
          minimumMonsterLevel: null,
          maximumMonsterLevel: null,
        })),
      }),
    )
    await openPage("/info/monsters/monster-1", withMonster({ stars }))
    expect(drops()).toEqual(["素材1%", "石頭一1%"])

    await press("2", detail())
    expect(drops()).toEqual(["素材1%", "石頭二1%"])

    await press("3", detail())
    expect(drops()).toEqual(["素材1%", "石頭二1%", "星髓1%"])
  })

  // 規格「Opening a monster that is not met at the selected star level」
  it("a monster met only from a higher star level opens at its lowest", async () => {
    const stars = levelsPerStar(3, 4, [3, 4, 5]).map(makeInfoMonsterStar)
    await openPage("/info/monsters/monster-1", withMonster({ stars }))

    await waitFor(() => expect(new URLSearchParams(window.location.search).get("stars")).toBe("3"))
    const choices = within(detail()).getByRole("group", { name: "星數" })
    expect(
      within(choices)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["3", "4", "5"])
    expect(pressed("星數", detail())).toEqual(["3"])
    expect(pressed("星數", document.querySelector("main")!)).toEqual(["3"])
  })
})
