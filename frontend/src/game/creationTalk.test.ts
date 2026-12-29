import { expect, test } from "vitest"
import { makeCreationOptions, makePublicJobs } from "../test/fixtures"
import type { CreationDraft } from "./creationDraft"
import {
  acceptTypedName,
  askToLeave,
  begin,
  canAcceptName,
  cardRows,
  chooseBirth,
  chooseSex,
  closeJobs,
  creationSpeech,
  newCreation,
  nextStep,
  openJobs,
  refuse,
  revisit,
  stay,
  takeJob,
  typeName,
  type Creation,
} from "./creationTalk"

const options = makeCreationOptions()
const jobs = makePublicJobs()

const named = (name: string) => acceptTypedName(typeName(begin(newCreation), name))
const atJob = chooseBirth(chooseSex(named("收尾者"), 1), 1)
const ready = takeJob(openJobs(atJob, "job-6"), "job-6")
const lineOf = (state: Creation) => creationSpeech(state, jobs).line
const valuesOf = (state: Creation) =>
  cardRows(state, options, jobs).map(({ label, value }) => `${label} ${value}`)

// 規格例子「where an answer leads」
test.each<[string, Partial<CreationDraft>, string]>([
  ["名字", { name: "收尾者" }, "sex"],
  ["出身", { name: "收尾者", sex: 1, birth: 1 }, "job"],
  [
    "名字 (changed), all four",
    { name: "收尾者", sex: 1, birth: 1, jobId: "job-6" },
    "confirmation",
  ],
  ["名字 (changed), no 性別", { name: "收尾者", birth: 1, jobId: "job-6" }, "sex"],
])("Creation_AnAnswerLeadsToTheFirstOpenQuestion (%s)", (_, answers, expected) => {
  expect(nextStep({ name: null, sex: null, birth: null, jobId: null, ...answers })).toBe(expected)
})

test("Creation_AsksTheQuestionsInOrder", () => {
  expect(lineOf(newCreation)).toBe("初次見面！我是公會接待員莉瑟。\n來幫您辦一張登記證吧。")
  expect(lineOf(begin(newCreation))).toBe("請問該怎麼稱呼您呢？")
  // 規格「Answers go on to the next question」
  expect(lineOf(named("收尾者"))).toBe("收尾者，好名字！\n請問是先生還是小姐呢？")
  expect(lineOf(chooseSex(named("收尾者"), 2))).toBe("您是從哪裡來的呢？")
  expect(lineOf(atJob)).toBe("中央大陸啊，跟我是同鄉呢！\n接下來，為您介紹每一種職業吧。")
  expect(lineOf(ready)).toBe("「戰士」對吧，寫好了！\n這樣就可以出發了嗎？")
})

// 規格「A short name is not accepted」
test("Creation_ANameOfTheWrongLength_IsNotAcceptedUntilItChanges", () => {
  const empty = begin(newCreation)
  expect(canAcceptName(empty)).toBe(false)
  expect(canAcceptName(typeName(empty, "   "))).toBe(false)

  for (const wrong of ["A", "一二三四五六七八九十甲乙丙"]) {
    const rejected = acceptTypedName(typeName(empty, wrong))
    expect(rejected).toMatchObject({ step: "name", nameError: "2～12 個字" })
    expect(rejected.draft.name).toBeNull()
    expect(canAcceptName(rejected)).toBe(false)
    expect(canAcceptName(typeName(rejected, "AB"))).toBe(true)
  }
  expect(acceptTypedName(typeName(empty, "  艾倫  ")).draft.name).toBe("艾倫")
})

test("Creation_TheCardFollowsTheAnswers", () => {
  expect(valuesOf(named("收尾者"))).toEqual(["名字 收尾者", "性別 ", "出身 ", "職業 "])
  expect(valuesOf(ready)).toEqual(["名字 收尾者", "性別 男", "出身 中央大陸", "職業 戰士"])

  const rows = cardRows(named("收尾者"), options, jobs)
  expect(rows.map(({ asked }) => asked)).toEqual([false, true, false, false])
  expect(rows.map(({ canRevisit }) => canRevisit)).toEqual([true, false, false, false])
  expect(cardRows(askToLeave(ready), options, jobs).some(({ canRevisit }) => canRevisit)).toBe(
    false,
  )
})

// 規格「Going back to change the origin」；改完接著確認
test("Creation_ChangingAnAnswer_ReturnsToTheConfirmation", () => {
  const birth = revisit(ready, "birth")
  expect(birth).toMatchObject({ step: "birth", draft: { birth: 1 } })
  expect(lineOf(birth)).toBe("您是從哪裡來的呢？")

  const changed = chooseBirth(birth, 2)
  expect(changed.step).toBe("confirmation")
  expect(lineOf(changed)).toBe("魔法王國來的？難怪氣質不太一樣。\n這樣就可以出發了嗎？")

  const name = revisit(changed, "name")
  expect(name.nameInput).toBe("收尾者")
  expect(valuesOf(name)[0]).toBe("名字 ")
  expect(lineOf(acceptTypedName(typeName(name, "艾倫")))).toBe(
    "艾倫，好名字！\n這樣就可以出發了嗎？",
  )
  expect(lineOf(chooseSex(revisit(changed, "sex"), 2))).toBe(
    "都寫好了，收尾者！\n這樣就可以出發了嗎？",
  )
})

// 規格「Job introduction panel」：沒選過停在第一個；關掉不改登記證
test("Creation_ClosingTheJobs_LeavesTheCardAlone", () => {
  const first = openJobs(atJob, "job-6")
  expect(first.shownJobId).toBe("job-6")
  expect(closeJobs(first)).toMatchObject({ step: "job", shownJobId: null, draft: { jobId: null } })

  const chosen = takeJob(first, "job-7")
  const again = revisit(chosen, "job")
  expect(again.shownJobId).toBe("job-7")
  expect(closeJobs(again)).toMatchObject({ step: "confirmation", draft: { jobId: "job-7" } })
})

// 規格「Name taken」
test("Creation_NameTaken_AsksForAnotherNameAndKeepsTheRest", () => {
  const taken = refuse(ready, ["CHARACTER_NAME_TAKEN"])

  expect(taken).toMatchObject({
    step: "name",
    nameInput: "收尾者",
    nameError: "已被使用",
    draft: { sex: 1, birth: 1, jobId: "job-6" },
  })
  expect(canAcceptName(taken)).toBe(false)
  expect(creationSpeech(taken, jobs)).toMatchObject({
    result: { kind: "failure", text: "名字已被使用" },
    line: "哎呀，已經有人登記了……\n換一個名字好嗎？",
  })
  expect(acceptTypedName(typeName(taken, "艾倫")).step).toBe("confirmation")
})

// 規格「Submit or leave character creation」：改別題再回來，沒改字就不能原樣再送
test("Creation_NameTaken_StaysRefusedAfterChangingAnotherAnswer", () => {
  const taken = refuse(ready, ["CHARACTER_NAME_TAKEN"])

  const back = chooseSex(revisit(taken, "sex"), 2)

  expect(back).toMatchObject({ step: "name", nameInput: "收尾者", nameError: "已被使用" })
  expect(canAcceptName(back)).toBe(false)
  expect(canAcceptName(typeName(back, "艾倫"))).toBe(true)
})

// 沒通過的字沒寫上登記證：回來時換回原本的名字，提示也跟著消失
test("Creation_RevisitingTheName_RestoresTheAcceptedOne", () => {
  const rejected = acceptTypedName(typeName(revisit(ready, "name"), "A"))
  expect(rejected.nameError).toBe("2～12 個字")

  const back = revisit(chooseSex(revisit(rejected, "sex"), 2), "name")

  expect(back).toMatchObject({ nameInput: "收尾者", nameError: null })
})

// 規格「Another conflict speaks its reason」「Network failure keeps the answers」
test.each([
  [["CONCURRENT_UPDATE"], "confirmation", "登記失敗", "資料正被其他請求使用，請重試"],
  [
    ["CHARACTER_NAME_TOO_COMPLEX"],
    "name",
    "登記失敗",
    "角色名稱含有過多組合字元，請改用較簡單的字",
  ],
  [[], "confirmation", "連線失敗", "咦，登記簿那邊沒有回應……\n再試一次好嗎？"],
])("Creation_Refused_SpeaksTheReason (%s)", (reasons, step, heading, line) => {
  const refused = refuse(ready, reasons)

  expect(refused.step).toBe(step)
  expect(creationSpeech(refused, jobs)).toMatchObject({
    result: { kind: "failure", text: heading },
    line,
  })
})

test("Creation_FailingTwice_IsTwoFailures", () => {
  const once = refuse(ready, [])
  const twice = refuse(once, [])

  expect(creationSpeech(twice, jobs).result?.serial).not.toBe(
    creationSpeech(once, jobs).result?.serial,
  )
})

// 規格「Submit or leave character creation」：繼續填寫回到原來那一步
test("Creation_AskingToLeave_ReturnsToTheSameStep", () => {
  const sex = named("收尾者")
  const leaving = askToLeave(sex)

  expect(lineOf(leaving)).toBe("登記證還沒辦好呢，\n確定現在就要離開嗎？")
  expect(stay(leaving)).toEqual(sex)
})
