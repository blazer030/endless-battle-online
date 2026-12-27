import { expect, test } from "vitest"
import type { InnRoom } from "./inn"
import { innkeeperLine, lodgingLine, replaceNotice } from "./innCounter"

const room = (overrides: Partial<InnRoom> = {}): InnRoom => ({
  id: "apprentice-loft",
  name: "學徒閣樓",
  kind: "Experience",
  multiplier: 1.1,
  seconds: 28_800,
  price: 600,
  ...overrides,
})

const now = new Date("2026-10-30T00:00:00Z")
const endsIn = (milliseconds: number) => new Date(now.getTime() + milliseconds)

test("lodgingLine_ShowsRemainingHoursAndMinutes", () => {
  const lodging = {
    roomId: "apprentice-loft",
    startsAt: now,
    endsAt: endsIn(7 * 3_600_000 + 5 * 60_000),
  }

  expect(lodgingLine(lodging, [room()], now)).toBe("學徒閣樓・經驗 ×1.10（剩 7:05）")
})

test("lodgingLine_RoundsRemainingMinutesUp", () => {
  const lodging = { roomId: "apprentice-loft", startsAt: now, endsAt: endsIn(59 * 60_000 + 1) }

  expect(lodgingLine(lodging, [room()], now)).toBe("學徒閣樓・經驗 ×1.10（剩 1:00）")
})

test("lodgingLine_IsNullWithoutLodgingExpiredOrUnknownRoom", () => {
  const live = { roomId: "apprentice-loft", startsAt: now, endsAt: endsIn(60_000) }

  expect(lodgingLine(null, [room()], now)).toBeNull()
  expect(lodgingLine({ ...live, endsAt: endsIn(0) }, [room()], now)).toBeNull()
  expect(lodgingLine({ ...live, roomId: "gone" }, [room()], now)).toBeNull()
})

// 規格 inn-screen：innkeeper lines 表
test.each([
  [null, false, "歡迎光臨暖爐亭！今晚想住哪一間？"],
  [null, true, "房間還幫你留著呢。要換一間，還是續住？"],
  [{ kind: "booked", roomName: "學徒閣樓" } as const, true, "學徒閣樓收拾好了，好好睡一覺吧！"],
  [{ kind: "notEnoughMoney" } as const, false, "哎呀，這間的錢好像還差一點呢。"],
  [{ kind: "bookFailed" } as const, false, "咦，登記簿沒寫上去……等會兒再來吧。"],
  [{ kind: "thresholdFailed" } as const, true, "剛剛那個沒記下來，再調一次好嗎？"],
])("innkeeperLine_%#", (event, hasStay, line) => {
  expect(innkeeperLine(event, hasStay)).toBe(line)
})

// 規格 inn-screen：Replacing another room／同一間
test("replaceNotice_NamesTheRoomOrSaysItIsTheSame", () => {
  const lodging = { roomId: "fighters-bunk", startsAt: now, endsAt: endsIn(102 * 60_000) }
  const rooms = [
    room(),
    room({ id: "fighters-bunk", name: "鬥士通鋪", kind: "Attack", multiplier: 1.05 }),
  ]

  expect(replaceNotice(lodging, rooms, "apprentice-loft", now)).toEqual({
    text: "會取代目前的鬥士通鋪（物理傷害 ×1.05，剩 01:42）",
    replacing: true,
  })
  expect(replaceNotice(lodging, rooms, "fighters-bunk", now)).toEqual({
    text: "正在住這間，剩 01:42",
    replacing: false,
  })
  expect(replaceNotice(null, rooms, "apprentice-loft", now)).toBeNull()
})
