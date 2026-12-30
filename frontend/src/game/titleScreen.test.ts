import { expect, test } from "vitest"
import { makeCharacter, makeOffline } from "../test/fixtures"
import {
  canSend,
  loaded,
  loadFailed,
  openTitle,
  registeredWithoutSignIn,
  refused,
  retryLoading,
  returnToTitle,
  send,
  settlingAway,
  signedIn,
  start,
  switchSide,
  typeInto,
  type TitleField,
  type TitleState,
} from "./titleScreen"

const fill = (state: TitleState, fields: Partial<Record<TitleField, string>>) =>
  Object.entries(fields).reduce(
    (current, [field, text]) => typeInto(current, field as TitleField, text),
    state,
  )

const signInPanel = start(openTitle(false))
const registerPanel = switchSide(signInPanel)
const newcomer = { username: "traveler", password: "abcdefgh", confirmation: "abcdefgh" }

// 規格「First visit」「Tapping opens the panel」
test("Title_WithoutAToken_WaitsForTheTapThenOpensAnEmptySignIn", () => {
  expect(openTitle(false).place).toBe("start")

  expect(signInPanel).toMatchObject({
    place: "form",
    side: "signIn",
    signIn: { username: "", password: "" },
    error: null,
  })
})

// 規格「Opening the game while signed in」
test("Title_WithAToken_StartsReadingTheCharacter", () => {
  expect(openTitle(true).place).toBe("opening")
})

// 規格「Where the title opens after leaving the game」
test.each(["", "traveler"])("Title_ComingBack_OpensSignInWithTheAccount (%s)", (account) => {
  expect(returnToTitle(account)).toMatchObject({
    place: "form",
    side: "signIn",
    signIn: { username: account, password: "" },
    error: null,
  })
})

// 規格「The button waits for both fields」；註冊要三欄
test("Title_SendsOnlyWhenEveryFieldIsFilled", () => {
  const half = fill(signInPanel, { username: "ethan" })
  expect(canSend(half)).toBe(false)
  expect(send(half)).toBe(half)
  expect(canSend(fill(half, { password: "abcdefgh" }))).toBe(true)

  const two = fill(registerPanel, { username: "traveler", password: "abcdefgh" })
  expect(canSend(two)).toBe(false)
  expect(canSend(fill(two, { confirmation: "x" }))).toBe(true)
})

// 規格「Passwords do not match」
test("Title_DifferentPasswords_AreNotSent", () => {
  const sent = send(fill(registerPanel, { ...newcomer, confirmation: "abcdefgx" }))

  expect(sent.error?.text).toBe("兩次密碼不一樣")
  expect(sent.isSending).toBe(false)
})

// 規格「Wrong password」：內容留著，改了一欄錯誤就消失；連續兩次一樣的錯誤是兩次
test("Title_ARefusal_KeepsTheFieldsUntilOneChanges", () => {
  const sending = send(fill(signInPanel, { username: "ethan", password: "wrong" }))
  expect(sending.isSending).toBe(true)

  const failed = refused(sending, "帳號或密碼錯誤")
  expect(failed).toMatchObject({
    isSending: false,
    signIn: { username: "ethan", password: "wrong" },
    error: { text: "帳號或密碼錯誤" },
  })
  expect(typeInto(failed, "password", "wrong2").error).toBeNull()
  expect(refused(send(failed), "帳號或密碼錯誤").error?.serial).not.toBe(failed.error?.serial)
})

// 規格「Each side keeps what was typed」；切換清掉錯誤
test("Title_SwitchingSides_KeepsBothAndClearsTheError", () => {
  const signIn = refused(fill(signInPanel, { username: "abc" }), "帳號或密碼錯誤")
  const register = switchSide(signIn)
  expect(register).toMatchObject({ side: "register", error: null })

  const back = switchSide(fill(register, { username: "xyz" }))
  expect(back.signIn.username).toBe("abc")
  expect(back.registration.username).toBe("xyz")
})

test("Title_WhileSending_NothingChanges", () => {
  const sending = send(fill(signInPanel, { username: "ethan", password: "abcdefgh" }))

  expect(switchSide(sending)).toBe(sending)
  expect(send(sending)).toBe(sending)
  expect(typeInto(sending, "password", "x")).toBe(sending)
})

// 規格「Sign-in fails after registering」
test("Title_RegisteredButNotSignedIn_ChangesToSignInWithTheNewAccount", () => {
  const failed = registeredWithoutSignIn(
    send(fill(registerPanel, newcomer)),
    "發生錯誤，請稍後再試",
  )

  expect(failed).toMatchObject({
    side: "signIn",
    isSending: false,
    signIn: { username: "traveler", password: "" },
    registration: { username: "", password: "", confirmation: "" },
    error: { text: "發生錯誤，請稍後再試" },
  })
})

// 註冊後讀角色：帳號記在登入那邊，離開建立角色時用得到
test("Title_SignedIn_LoadsTheCharacterAndRemembersTheAccount", () => {
  const loading = signedIn(send(fill(registerPanel, newcomer)))

  expect(loading).toMatchObject({ place: "loading", isSending: false })
  expect(loading.signIn.username).toBe("traveler")
})

// 規格「Load fails and is retried」「Signing in shows the character name」
test("Title_LoadFailureCanBeRetriedAndSuccessWelcomes", () => {
  const loading = signedIn(send(fill(signInPanel, { username: "ethan", password: "abcdefgh" })))
  const failed = loadFailed(loading)
  expect(failed.place).toBe("failed")
  expect(retryLoading(failed).place).toBe("loading")

  const character = makeCharacter({ name: "收尾者" })
  expect(loaded(loading, character)).toMatchObject({ place: "welcome", character })
  // 沒有角色：暖光蓋滿後換成建立角色
  expect(loaded(loading, null).place).toBe("leaving")
})

// 規格 The time away is settled before the welcome
test("stays loading while the time away is being settled, then hands the report to the town", () => {
  const settling = settlingAway(openTitle(true))
  expect(settling).toMatchObject({ place: "opening", isSettlingAway: true })

  const report = makeOffline()
  expect(loaded(settling, makeCharacter(), report)).toMatchObject({
    place: "welcome",
    awayReport: report,
    isSettlingAway: false,
  })
})

test("a failure while settling the time away starts over without the line", () => {
  const failed = loadFailed(settlingAway(signedIn(returnToTitle())))

  expect(failed).toMatchObject({ place: "failed", isSettlingAway: false })
  expect(retryLoading(failed)).toMatchObject({ place: "loading", isSettlingAway: false })
})
