import type { AdventureOfflineVo } from "./battleEvents"
import type { CharacterVo } from "./character"

// 標題頁的狀態。start：Touch to Start；form：登入或註冊的面板；opening：打開網頁時已經登入過、讀角色中；
// loading：登入或註冊後讀角色中；failed：讀不到；welcome：歡迎回來；leaving：沒有角色，準備去建立角色
export type TitlePlace = "start" | "form" | "opening" | "loading" | "failed" | "welcome" | "leaving"

export type TitleSide = "signIn" | "register"

export type TitleField = "username" | "password" | "confirmation"

type SignIn = { readonly username: string; readonly password: string }
type Registration = SignIn & { readonly confirmation: string }

// serial 是第幾次出錯：連續兩次一樣的錯誤也看得出是新的一次
type TitleError = { readonly text: string; readonly serial: number }

export type TitleState = {
  readonly place: TitlePlace
  readonly side: TitleSide
  readonly signIn: SignIn
  readonly registration: Registration
  readonly error: TitleError | null
  readonly errorCount: number
  readonly isSending: boolean
  // 讀不到角色幾次
  readonly loadFailureCount: number
  // 角色讀到了，離開太久、還在一段一段補算
  readonly isSettlingAway: boolean
  // 歡迎回來時才有
  readonly character: CharacterVo | null
  // 補算完的離開期間報告，交給城鎮
  readonly awayReport: AdventureOfflineVo | null
}

const PasswordsDiffer = "兩次密碼不一樣"

const emptySignIn: SignIn = { username: "", password: "" }
const emptyRegistration: Registration = { ...emptySignIn, confirmation: "" }

const stateAt = (place: TitlePlace, username = ""): TitleState => ({
  place,
  side: "signIn",
  signIn: { ...emptySignIn, username },
  registration: emptyRegistration,
  error: null,
  errorCount: 0,
  isSending: false,
  loadFailureCount: 0,
  isSettlingAway: false,
  character: null,
  awayReport: null,
})

export const openTitle = (hasToken: boolean) => stateAt(hasToken ? "opening" : "start")

// 登出、登入失效、離開建立角色、登入過但讀不到角色：直接開登入面板
export const returnToTitle = (username = "") => stateAt("form", username)

export const start = (state: TitleState): TitleState => ({ ...state, place: "form" })

// 現在這一邊填的
export const fieldsOf = ({ side, signIn, registration }: TitleState) =>
  side === "signIn" ? signIn : registration

export const typeInto = (state: TitleState, field: TitleField, text: string): TitleState => {
  if (state.isSending) return state
  return state.side === "signIn"
    ? { ...state, signIn: { ...state.signIn, [field]: text }, error: null }
    : { ...state, registration: { ...state.registration, [field]: text }, error: null }
}

export const switchSide = (state: TitleState): TitleState =>
  state.isSending
    ? state
    : { ...state, side: state.side === "signIn" ? "register" : "signIn", error: null }

export const canSend = (state: TitleState) =>
  Object.values(fieldsOf(state)).every((text) => text !== "")

const withError = (state: TitleState, text: string): TitleState => ({
  ...state,
  isSending: false,
  error: { text, serial: state.errorCount + 1 },
  errorCount: state.errorCount + 1,
})

// 回傳的狀態 isSending 變成 true 才送出
export const send = (state: TitleState): TitleState => {
  if (state.isSending || !canSend(state)) return state
  const { password, confirmation } = state.registration
  if (state.side === "register" && password !== confirmation)
    return withError(state, PasswordsDiffer)
  return { ...state, isSending: true, error: null }
}

export const refused = withError

// 帳號已經建好，再註冊同一個只會失敗：換到登入、填好帳號，註冊那邊清空
export const registeredWithoutSignIn = (state: TitleState, text: string): TitleState =>
  withError(
    {
      ...state,
      side: "signIn",
      signIn: { username: state.registration.username, password: "" },
      registration: emptyRegistration,
    },
    text,
  )

// 欄位留著：面板淡出時內容才不會先變空
export const signedIn = (state: TitleState): TitleState => ({
  ...state,
  place: "loading",
  isSending: false,
  signIn: { ...state.signIn, username: fieldsOf(state).username },
})

export const loadFailed = (state: TitleState): TitleState => ({
  ...state,
  place: "failed",
  isSettlingAway: false,
  loadFailureCount: state.loadFailureCount + 1,
})

export const retryLoading = (state: TitleState): TitleState => ({ ...state, place: "loading" })

export const settlingAway = (state: TitleState): TitleState => ({ ...state, isSettlingAway: true })

// 沒有角色時去建立角色
export const loaded = (
  state: TitleState,
  character: CharacterVo | null,
  awayReport: AdventureOfflineVo | null = null,
): TitleState => ({
  ...state,
  place: character === null ? "leaving" : "welcome",
  isSettlingAway: false,
  character,
  awayReport,
})

export const isLoadingCharacter = ({ place }: TitleState) =>
  place === "opening" || place === "loading"
