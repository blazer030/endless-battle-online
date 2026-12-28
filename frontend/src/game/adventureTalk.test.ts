import { describe, expect, it } from "vitest"
import {
  awayLine,
  changeFailureTalk,
  levelUpLine,
  mapLoadFailureTalk,
  moveFailureTalk,
} from "./adventureTalk"

describe("adventure talk", () => {
  it("reports the fights while away", () => {
    expect(awayLine("1,234")).toBe("打了 1,234 場，\n收穫還不錯！")
    expect(levelUpLine).toBe("感覺力氣變大了，\n再往前走走看吧！")
  })

  it("says the map cannot be read", () => {
    expect(mapLoadFailureTalk).toEqual({
      result: { kind: "failure", text: "讀取失敗" },
      line: "奇怪，地圖攤不開……",
    })
  })

  it.each([
    [null, "連線失敗"],
    [["SOMETHING_NEW"], "連線失敗"],
    [["SOMETHING_NEW", "SUB_PLACE_REQUIRED"], "請選擇子地區"],
  ])("a move refused with %j reads %s", (reasons, text) => {
    expect(moveFailureTalk(reasons)).toEqual({
      result: { kind: "failure", text },
      line: "路好像不通……\n我等一下再出發。",
    })
  })

  it.each([
    [null, "連線失敗"],
    [["ITEMS_MISSING"], "道具不夠"],
    [["OBJECTIVE_INCOMPLETE"], "目標還沒達成"],
    [["STARS_ALL_LIBERATED"], "已經全部解放"],
    [["INVALID_PERCENT"], "門檻必須是 0～100 的整數"],
    [["INVALID_POTION"], "這個藥水不能用"],
    [["NOT_LEARNED"], "尚未學會這個技能"],
  ])("a change refused with %j reads %s", (reasons, text) => {
    expect(changeFailureTalk(reasons)).toEqual({
      result: { kind: "failure", text },
      line: "剛才沒有換好……\n我再試一次。",
    })
  })
})
