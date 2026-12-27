import { roomEffect, stayLength, type InnRoom } from "./inn"

// 旅館的位置與瑪莎說的話（規格 inn-screen）

export const InnkeeperName = "瑪莎"

// 入口選項的順序
export const innPanels = ["rooms", "rest"] as const
export type InnPanel = (typeof innPanels)[number]
export type InnPlace = "entrance" | InnPanel

// 面板的標題，也是入口選項的字
export const innPanelNames: Record<InnPanel, string> = { rooms: "客房", rest: "自動住宿" }

export const backLabelOf = (place: InnPlace) => (place === "entrance" ? "市集" : "旅館")

// 剛進旅館，或從面板回到入口
export type InnArrival = "opened" | "returned"

export const entranceLine = (arrival: InnArrival, hasStay: boolean) => {
  if (arrival === "returned") return "還有什麼要幫忙的嗎？"
  return hasStay ? "房間還幫你留著呢。\n今天想做什麼？" : "歡迎光臨暖爐亭！\n今天想做什麼？"
}

const confirmationLine = (room: InnRoom, current: InnRoom | undefined) => {
  if (current === undefined) return "床已經鋪好囉，\n要住下來嗎？"
  if (current.id === room.id) return "還想再住一會兒？\n那就重新算時間囉。"
  return `要換過去嗎？\n${current.name}就先幫你退掉囉。`
}

// current 是正在住的那一間
export const bookingConfirmation = (room: InnRoom, current: InnRoom | undefined) => ({
  subject: { name: room.name, note: `${roomEffect(room)}・${stayLength(room.seconds)}` },
  line: confirmationLine(room, current),
})

export type InnOutcome =
  "booked" | "notEnoughMoney" | "bookFailed" | "saved" | "saveFailed" | "loadFailed"

type InnOutcomeSpeech = {
  readonly kind: "success" | "failure"
  readonly text: string
  readonly line: string
}

export const innOutcomes: Record<InnOutcome, InnOutcomeSpeech> = {
  booked: { kind: "success", text: "入住成功", line: "房間收拾好了，\n好好睡一覺吧！" },
  notEnoughMoney: {
    kind: "failure",
    text: "金錢不足",
    line: "哎呀，這間的錢\n好像還差一點呢。",
  },
  bookFailed: {
    kind: "failure",
    text: "沒有入住成功",
    line: "咦，登記簿沒寫上去……\n等會兒再來吧。",
  },
  saved: { kind: "success", text: "設定好了", line: "好，我記下來了。\n累了就進來躺一下吧。" },
  saveFailed: {
    kind: "failure",
    text: "沒有存成功",
    line: "剛剛那個沒記下來，\n再試一次好嗎？",
  },
  loadFailed: {
    kind: "failure",
    text: "讀取失敗",
    line: "登記簿不知道放哪了，\n我再找找。",
  },
}

// 客房標題右邊：內容裡每間房的時長一樣，用第一間的
export const stayLengthText = (rooms: readonly InnRoom[]) =>
  rooms[0] && `一次 ${stayLength(rooms[0].seconds)}`
