import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { still } from "../../game/poseTimeline"
import { battleSprite, genericBattleSprite } from "../../render/contentAssets"
import { BattleSpriteFigure } from "./BattleSpriteFigure"
import { useBattleSprite } from "./useBattleSprite"

const Figure = ({ monsterId }: { monsterId: string }) => {
  const sprite = useBattleSprite("monster-battle-sprites", monsterId)
  return (
    <BattleSpriteFigure
      sprite={sprite}
      label="怪物"
      poseAt={(_, now) => ({ ...still, frame: now >= 1000 ? 3 : 0 })}
    />
  )
}

const picture = () => screen.getByRole("img", { name: "怪物" })
// 用來得知圖載入好了沒的那張
const probe = () => document.querySelector("img")!

describe("BattleSpriteFigure", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: 0 })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("圖載入完才畫出來", () => {
    render(<Figure monsterId="monster-1001" />)
    const { url } = battleSprite("monster-battle-sprites", "monster-1001")

    expect(probe()).toHaveAttribute("src", url)
    expect(screen.queryByRole("img", { name: "怪物" })).toBeNull()

    fireEvent.load(probe())

    expect(picture().style.backgroundImage).toContain(url)
  })

  // 規格 adventure-screen「A sheet that fails to load」：連格子資料一起換成通用的
  it("載入失敗換成通用戰鬥圖與它的格子大小", () => {
    render(<Figure monsterId="monster-1001" />)
    const generic = genericBattleSprite("monster-battle-sprites")

    fireEvent.error(probe())
    expect(probe()).toHaveAttribute("src", generic.url)
    fireEvent.load(probe())

    expect(picture().style.backgroundImage).toContain(generic.url)
    expect(picture().style.width).toBe("147.5px")
  })

  it("換一隻怪物時重新等牠的圖載入", () => {
    const { rerender } = render(<Figure monsterId="monster-1001" />)
    fireEvent.error(probe())
    fireEvent.load(probe())

    rerender(<Figure monsterId="monster-1002" />)

    expect(probe()).toHaveAttribute(
      "src",
      battleSprite("monster-battle-sprites", "monster-1002").url,
    )
    expect(screen.queryByRole("img", { name: "怪物" })).toBeNull()
  })

  it("每一幀照姿勢換格", () => {
    render(<Figure monsterId="monster-9" />)
    fireEvent.load(probe())
    expect(picture()).toHaveAttribute("data-frame", "0")

    act(() => vi.advanceTimersByTime(1100))

    expect(picture()).toHaveAttribute("data-frame", "3")
    // 通用怪物一格 295、縮一半
    expect(picture().style.backgroundPosition).toBe("-442.5px 0px")
  })
})
