// 建立角色之後的過場。walking：暖光蓋滿、角色走到正中間；arriving：已經在城外、對話框還沒出來；
// arrived：說完成的那一句；entering：暖光再蓋滿、準備進城
export type DeparturePhase = "walking" | "arriving" | "arrived" | "entering"

export type Departure = {
  readonly phase: DeparturePhase
  // 點一下跳過動畫：剩下的動畫不播或很快到位
  readonly isCut: boolean
  // 剛到結尾：下一下只跳過動畫，不進城
  readonly isGuarded: boolean
}

export const depart: Departure = { phase: "walking", isCut: false, isGuarded: true }

export const arrive = (state: Departure): Departure =>
  state.phase === "walking" ? { ...state, phase: "arriving" } : state

export const speak = (state: Departure): Departure =>
  state.phase === "arriving" ? { ...state, phase: "arrived" } : state

export const unguard = (state: Departure): Departure => ({ ...state, isGuarded: false })

export const tapDeparture = (state: Departure): Departure => {
  switch (state.phase) {
    case "walking":
      return { ...state, phase: "arrived", isCut: true }
    case "arriving":
      return { phase: "arrived", isCut: true, isGuarded: false }
    case "arrived":
      return state.isGuarded
        ? { ...state, isCut: true, isGuarded: false }
        : { ...state, phase: "entering" }
    case "entering":
      return state
  }
}
