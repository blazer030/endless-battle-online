import { act, render, screen, within } from "@testing-library/react"
import { useEffect } from "react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { describePlaybackItem, type LogEntry, type LogLine } from "../../game/battleLog"
import type { BattleEvent, LevelUpEvent } from "../../game/battleEvents"
import { attack } from "./testing"
import { AdventureLog } from "./AdventureLog"
import { useBattleLog } from "./useBattleLog"

const log: { append: (entries: readonly LogEntry[]) => void } = { append: () => {} }

// 照冒險頁的接法：播出的行接在後面
const Harness = () => {
  const { lines, append } = useBattleLog()
  useEffect(() => {
    log.append = append
  })
  return <AdventureLog lines={lines} loaded />
}

const shownLines = () =>
  within(screen.getByRole("list"))
    .queryAllByRole("listitem")
    .map((item) => item.textContent)

describe("AdventureLog", () => {
  // 規格 Tabs filter by kind
  it("AdventureLog_FiltersByKind_WhenATabIsSelected", async () => {
    const user = userEvent.setup()
    const lines: LogLine[] = [
      { id: 1, text: "你攻擊史萊姆，造成 74 點傷害。", kind: "normal" },
      { id: 2, text: "獲得 鐵礦石", kind: "drop" },
      { id: 3, text: "暴擊！你攻擊史萊姆，造成 148 點傷害！", kind: "trigger" },
    ]
    render(<AdventureLog lines={lines} loaded />)

    await user.click(screen.getByRole("button", { name: "掉落" }))
    expect(shownLines()).toEqual(["獲得 鐵礦石"])

    await user.click(screen.getByRole("button", { name: "觸發" }))
    expect(shownLines()).toEqual(["暴擊！你攻擊史萊姆，造成 148 點傷害！"])

    await user.click(screen.getByRole("button", { name: "全部" }))
    expect(shownLines()).toHaveLength(3)
  })

  // 規格 Newest on top：lines 照播出的順序
  it("AdventureLog_ShowsTheNewestLineOnTop", () => {
    render(
      <AdventureLog
        lines={[
          { id: 1, text: "你攻擊史萊姆，造成 74 點傷害。", kind: "normal" },
          { id: 2, text: "獲得 經驗 23。", kind: "normal" },
        ]}
        loaded
      />,
    )

    expect(shownLines()).toEqual(["獲得 經驗 23。", "你攻擊史萊姆，造成 74 點傷害。"])
  })

  // 規格「The level-up tab」：四個分頁；升級那一筆的各行各自成行，只算一筆
  it("AdventureLog_LevelUpTabListsOnlyLevelUps", async () => {
    const user = userEvent.setup()
    const level = (id: number, newLevel: number): LogLine => ({
      id,
      kind: "level",
      level: {
        level: `升級！Lv ${newLevel}`,
        growth: [["HP+44", "SP+8"], ["力量+2"]],
        proficiency: "熟練度 +400",
        proficiencyLevel: null,
        mastered: false,
      },
    })
    const lines: LogLine[] = [
      { id: 1, text: "暴擊！你攻擊史萊姆，造成 148 點傷害！", kind: "trigger" },
      { id: 2, text: "施展 爆氣！", kind: "trigger" },
      level(3, 8),
      level(4, 9),
    ]
    render(<AdventureLog lines={lines} loaded />)

    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "全部",
      "掉落",
      "觸發",
      "升級",
    ])
    await user.click(screen.getByRole("button", { name: "升級" }))
    const items = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(items).toHaveLength(2)
    // 每一行是一個直接子元素；成長的兩組在同一行
    expect(
      Array.from(
        items[0].querySelectorAll(".adventure-log__level-rows > span"),
        (row) => row.textContent,
      ),
    ).toEqual(["升級！Lv 9", "HP+44 SP+8 力量+2", "熟練度 +400"])
    expect(items[1]).toHaveTextContent("升級！Lv 8")

    await user.click(screen.getByRole("button", { name: "觸發" }))
    expect(shownLines()).toEqual(["施展 爆氣！", "暴擊！你攻擊史萊姆，造成 148 點傷害！"])

    await user.click(screen.getByRole("button", { name: "全部" }))
    expect(shownLines()).toHaveLength(4)
  })

  // 規格「Level-up entries carry an icon and a band」：剛加進來的升級那一格帶標記（動畫只播一次），
  // 原本就在的沒有；切過分頁後都沒有；掉落與觸發行沒有 icon
  it("AdventureLog_MarksOnlyTheLevelUpJustAdded", async () => {
    const user = userEvent.setup()
    const level = (id: number): LogLine => ({
      id,
      kind: "level",
      level: {
        level: `升級！Lv ${id}`,
        growth: [],
        proficiency: null,
        proficiencyLevel: null,
        mastered: false,
      },
    })
    const before: LogLine[] = [
      level(1),
      { id: 2, text: "獲得 鐵礦石", kind: "drop" },
      { id: 3, text: "暴擊！你攻擊史萊姆，造成 148 點傷害！", kind: "trigger" },
    ]
    const { rerender } = render(<AdventureLog lines={before} loaded />)

    rerender(<AdventureLog lines={[...before, level(4)]} loaded />)

    const fresh = () =>
      within(screen.getByRole("list"))
        .getAllByRole("listitem")
        .filter((item) => item.dataset.fresh === "true")
        .map((item) => item.textContent)
    expect(fresh()).toEqual(["升級！Lv 4"])
    const items = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(items.map((item) => item.querySelector(".adventure-log__level-icon") !== null)).toEqual([
      true,
      false,
      false,
      true,
    ])

    await user.click(screen.getByRole("button", { name: "升級" }))
    await user.click(screen.getByRole("button", { name: "觸發" }))
    await user.click(screen.getByRole("button", { name: "全部" }))

    expect(fresh()).toEqual([])
  })

  // 升級那一格的動畫只播一次：新的一行加在最上面時，原本那一格還是同一個節點（不重新掛載、不重播）
  it("AdventureLog_KeepsTheLevelUpNode_WhenANewLineArrives", () => {
    const levelLine: LogLine = {
      id: 1,
      kind: "level",
      level: {
        level: "升級！Lv 4",
        growth: [],
        proficiency: null,
        proficiencyLevel: null,
        mastered: false,
      },
    }
    const { rerender } = render(<AdventureLog lines={[levelLine]} loaded />)
    const before = within(screen.getByRole("list")).getByText("升級！Lv 4").closest("li")

    rerender(
      <AdventureLog lines={[levelLine, { id: 2, text: "獲得 鐵礦石", kind: "drop" }]} loaded />,
    )

    expect(within(screen.getByRole("list")).getByText("升級！Lv 4").closest("li")).toBe(before)
  })

  it("AdventureLog_DropsTheOldestLines_BeyondTwoHundred", () => {
    render(<Harness />)

    act(() =>
      log.append(
        Array.from({ length: 201 }, (_, index) => ({ text: `第 ${index + 1} 行`, kind: "normal" })),
      ),
    )

    const lines = shownLines()
    expect(lines).toHaveLength(200)
    expect(lines[0]).toBe("第 201 行")
    expect(lines).not.toContain("第 1 行")
  })

  it("AdventureLog_StartsLinesWithoutARoundNumber", () => {
    render(<Harness />)
    const played: Exclude<BattleEvent, LevelUpEvent>[] = [
      { type: "round", atSeconds: 0, round: 1, skillCooldowns: [] },
      attack({ damage: 74 }),
      { type: "round", atSeconds: 0.8, round: 2, skillCooldowns: [] },
      attack({ damage: 74 }),
    ]

    act(() =>
      log.append(
        played.flatMap((event) => describePlaybackItem({ kind: "event", event }, "史萊姆")),
      ),
    )

    expect(shownLines()).toEqual([
      "你攻擊史萊姆，造成 74 點傷害。",
      "你攻擊史萊姆，造成 74 點傷害。",
    ])
  })
})
