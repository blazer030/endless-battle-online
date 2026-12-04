import { act, render, screen, within } from "@testing-library/react"
import { useEffect } from "react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { describePlaybackItem, type LogEntry, type LogLine } from "../../game/battleLog"
import type { BattleEvent } from "../../game/battleEvents"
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
    const played: BattleEvent[] = [
      { type: "round", atSeconds: 0, round: 1 },
      attack({ damage: 74 }),
      { type: "round", atSeconds: 0.8, round: 2 },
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
