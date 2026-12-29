import { acceptName, emptyDraft, type CreationDraft } from "./creationDraft"
import type { CreationOption, CreationOptionsVo } from "./creationOptions"
import { errorTextOf } from "./errorText"
import type { JobVo } from "./jobBook"

// 建立角色時莉瑟一題一題問：走到哪一步、登記證寫了什麼、這時候說什麼

export type Question = "name" | "sex" | "birth" | "job"
export type CreationStep = "greeting" | Question | "confirmation"

type Failure = { readonly heading: string; readonly line: string }

export type Creation = {
  readonly step: CreationStep
  readonly draft: CreationDraft
  // 名字輸入框裡的字，還沒按「就這樣」的也在這裡
  readonly nameInput: string
  // 輸入框右邊的提示；改了字才能再按
  readonly nameError: string | null
  // 剛答完的那一題：下一句先回應它
  readonly answered: Question | null
  // 職業介紹正在看的職業；沒打開是 null
  readonly shownJobId: string | null
  readonly isLeaving: boolean
  readonly failure: Failure | null
  // 失敗過幾次：連續兩次一樣的失敗也看得出是新的一次
  readonly failureCount: number
}

export const newCreation: Creation = {
  step: "greeting",
  draft: emptyDraft,
  nameInput: "",
  nameError: null,
  answered: null,
  shownJobId: null,
  isLeaving: false,
  failure: null,
  failureCount: 0,
}

const NameLengthError = "2～12 個字"
const NameTakenError = "已被使用"

const greetingLine = "初次見面！我是公會接待員莉瑟。\n來幫您辦一張登記證吧。"
const leavingLine = "登記證還沒辦好呢，\n確定現在就要離開嗎？"
const departLine = "這樣就可以出發了嗎？"
const questionLines: Record<Question, string> = {
  name: "請問該怎麼稱呼您呢？",
  sex: "請問是先生還是小姐呢？",
  birth: "您是從哪裡來的呢？",
  job: "接下來，為您介紹每一種職業吧。",
}
const nameTaken: Failure = {
  heading: "名字已被使用",
  line: "哎呀，已經有人登記了……\n換一個名字好嗎？",
}
const noResponse: Failure = {
  heading: "連線失敗",
  line: "咦，登記簿那邊沒有回應……\n再試一次好嗎？",
}

// 性別選項的稱呼；登記證上寫 API 的名稱（男、女）
const sexAddresses: Record<number, string> = { 1: "先生", 2: "小姐" }

export const sexAddress = ({ id, name }: CreationOption) => sexAddresses[id] ?? name

const birthReplies: Record<number, string> = {
  1: "中央大陸啊，跟我是同鄉呢！",
  2: "魔法王國來的？難怪氣質不太一樣。",
  3: "從蠻荒邊境一路過來，辛苦了！",
  4: "末日王城……那裡現在還好嗎？",
}

export const nextStep = ({ name, sex, birth, jobId }: CreationDraft): CreationStep => {
  if (name === null) return "name"
  if (sex === null) return "sex"
  if (birth === null) return "birth"
  return jobId === null ? "job" : "confirmation"
}

export const begin = (state: Creation): Creation => ({ ...state, step: "name" })

const answer = (state: Creation, question: Question, given: Partial<CreationDraft>): Creation => {
  const draft = { ...state.draft, ...given }
  return {
    ...state,
    draft,
    step: nextStep(draft),
    answered: question,
    shownJobId: null,
    failure: null,
  }
}

export const typeName = (state: Creation, nameInput: string): Creation => ({
  ...state,
  nameInput,
  nameError: null,
})

export const canAcceptName = ({ nameInput, nameError }: Creation) =>
  nameInput.trim() !== "" && nameError === null

export const acceptTypedName = (state: Creation): Creation => {
  if (!canAcceptName(state)) return state
  const accepted = acceptName(state.draft, state.nameInput)
  return accepted === null
    ? { ...state, nameError: NameLengthError }
    : answer(state, "name", { name: accepted.name })
}

export const chooseSex = (state: Creation, sex: number) => answer(state, "sex", { sex })

export const chooseBirth = (state: Creation, birth: number) => answer(state, "birth", { birth })

export const openJobs = (state: Creation, jobId: string): Creation => ({
  ...state,
  shownJobId: state.draft.jobId ?? jobId,
})

export const showJob = (state: Creation, jobId: string): Creation => ({
  ...state,
  shownJobId: jobId,
})

export const takeJob = (state: Creation, jobId: string) => answer(state, "job", { jobId })

// 不改登記證：還沒選過回職業那一句，選過回確認
export const closeJobs = (state: Creation): Creation => ({
  ...state,
  step: nextStep(state.draft),
  shownJobId: null,
  failure: null,
})

// 點登記證填過的一列回去改；職業直接開介紹
export const revisit = (state: Creation, question: Question): Creation =>
  question === "job"
    ? { ...state, shownJobId: state.draft.jobId }
    : {
        ...state,
        step: question,
        nameInput: state.draft.name ?? state.nameInput,
        // 沒被接受的字還在輸入框裡，回來時一樣不能送
        nameError: question === "name" ? null : state.nameError,
        answered: null,
        failure: null,
      }

export const askToLeave = (state: Creation): Creation => ({ ...state, isLeaving: true })

export const stay = (state: Creation): Creation => ({ ...state, isLeaving: false })

const NameReasonPrefix = "CHARACTER_NAME_"

// 建立失敗。reasons 是回應的原因代碼，連不上時是空的。
// 名字不能用時登記證上的名字擦掉，字留在輸入框裡改
export const refuse = (state: Creation, reasons: readonly string[]): Creation => {
  const failed = { ...state, answered: null, failureCount: state.failureCount + 1 }
  if (reasons.length === 0) return { ...failed, failure: noResponse }
  const isTaken = reasons.includes("CHARACTER_NAME_TAKEN")
  const failure = isTaken ? nameTaken : { heading: "登記失敗", line: errorTextOf(reasons) }
  if (!isTaken && !reasons[0].startsWith(NameReasonPrefix)) return { ...failed, failure }
  return {
    ...failed,
    failure,
    step: "name",
    draft: { ...state.draft, name: null },
    nameInput: state.draft.name ?? state.nameInput,
    nameError: isTaken ? NameTakenError : null,
  }
}

export type CreationSpeech = {
  readonly line: string
  readonly result?: { readonly kind: "failure"; readonly text: string; readonly serial: number }
}

// 剛答完名字或出身時的回應；其他沒有
const replyTo = ({ answered, draft }: Creation) => {
  if (answered === "name") return `${draft.name}，好名字！`
  return answered === "birth" ? birthReplies[draft.birth ?? 0] : undefined
}

const jobNameOf = (jobs: readonly JobVo[], jobId: string | null) =>
  jobs.find(({ id }) => id === jobId)?.name ?? ""

export const creationSpeech = (state: Creation, jobs: readonly JobVo[]): CreationSpeech => {
  const { step, draft, answered, failure, failureCount } = state
  if (state.isLeaving) return { line: leavingLine }
  if (failure !== null)
    return {
      line: failure.line,
      result: { kind: "failure", text: failure.heading, serial: failureCount },
    }
  if (step === "greeting") return { line: greetingLine }
  const reply = replyTo(state)
  if (step !== "confirmation")
    return { line: [reply, questionLines[step]].filter(Boolean).join("\n") }
  const confirmed =
    answered === "job"
      ? `「${jobNameOf(jobs, draft.jobId)}」對吧，寫好了！`
      : (reply ?? `都寫好了，${draft.name}！`)
  return { line: `${confirmed}\n${departLine}` }
}

export const departedLine = (name: string) => `路上小心，${name}！\n期待您的好消息。`

export type CardRow = {
  readonly question: Question
  readonly label: string
  // 還沒填是空字串
  readonly value: string
  // 正在問的那一列
  readonly asked: boolean
  readonly canRevisit: boolean
}

const optionName = (options: readonly CreationOption[], chosen: number | null) =>
  options.find(({ id }) => id === chosen)?.name ?? ""

export const cardRows = (
  { step, draft, isLeaving }: Creation,
  options: CreationOptionsVo,
  jobs: readonly JobVo[],
): CardRow[] => {
  const values: [Question, string, string][] = [
    // 正在問名字時字在輸入框裡，登記證上先空著
    ["name", "名字", step === "name" ? "" : (draft.name ?? "")],
    ["sex", "性別", optionName(options.sexes, draft.sex)],
    ["birth", "出身", optionName(options.births, draft.birth)],
    ["job", "職業", jobNameOf(jobs, draft.jobId)],
  ]
  return values.map(([question, label, value]) => ({
    question,
    label,
    value,
    asked: step === question,
    canRevisit: value !== "" && step !== question && !isLeaving,
  }))
}
