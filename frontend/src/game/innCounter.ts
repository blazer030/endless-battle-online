import {
  activeRoom,
  clampToStart,
  remainingClock,
  roomEffect,
  stayRemainingClock,
  type InnRoom,
  type Lodging,
} from "./inn"

// 舊旅館畫面（木台、橫幅、泡泡）才用的字；新畫面不引用

export function lodgingLine(
  lodging: Lodging | null,
  rooms: readonly InnRoom[],
  now: Date,
): string | null {
  const room = activeRoom(lodging, rooms, now)
  if (room === undefined || lodging === null) return null
  // 角色頁舊外殼的密藥效果卡：維持 H:MM（分鐘進位）
  return `${room.name}・${roomEffect(room)}（剩 ${remainingClock(lodging.endsAt, clampToStart(lodging, now))}）`
}

// 詳情上的取代說明：換別間是警示，同一間是「正在住這間」；沒有生效中的住宿時沒有說明
export function replaceNotice(
  lodging: Lodging | null,
  rooms: readonly InnRoom[],
  roomId: string,
  now: Date,
): { text: string; replacing: boolean } | null {
  const current = activeRoom(lodging, rooms, now)
  if (current === undefined || lodging === null) return null
  const left = stayRemainingClock(lodging, now)
  return current.id === roomId
    ? { text: `正在住這間，剩 ${left}`, replacing: false }
    : { text: `會取代目前的${current.name}（${roomEffect(current)}，剩 ${left}）`, replacing: true }
}

export type InnkeeperEvent =
  | { kind: "booked"; roomName: string }
  | { kind: "notEnoughMoney" }
  | { kind: "bookFailed" }
  | { kind: "thresholdFailed" }

// 入住、存門檻失敗與錢不夠的台詞要讓讀屏軟體馬上念出來
const failureKinds: ReadonlySet<InnkeeperEvent["kind"]> = new Set([
  "notEnoughMoney",
  "bookFailed",
  "thresholdFailed",
])
export const isInnkeeperFailure = (event: InnkeeperEvent | null) =>
  event !== null && failureKinds.has(event.kind)

// 老闆娘瑪莎的台詞：最近的事件優先，沒有事件時依有沒有入住打招呼
export function innkeeperLine(event: InnkeeperEvent | null, hasStay: boolean): string {
  switch (event?.kind) {
    case "booked":
      return `${event.roomName}收拾好了，好好睡一覺吧！`
    case "notEnoughMoney":
      return "哎呀，這間的錢好像還差一點呢。"
    case "bookFailed":
      return "咦，登記簿沒寫上去……等會兒再來吧。"
    case "thresholdFailed":
      return "剛剛那個沒記下來，再調一次好嗎？"
    case undefined:
      return hasStay ? "房間還幫你留著呢。要換一間，還是續住？" : "歡迎光臨暖爐亭！今晚想住哪一間？"
  }
}
