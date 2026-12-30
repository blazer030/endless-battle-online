import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from "react"
import { clearAccessToken } from "../../api/authStorage"
import { ApiError, type ApiClient } from "../../api/client"
import { catchUp, settlingAwayText } from "../../game/awayCatchUp"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import type { CreationOptionsVo } from "../../game/creationOptions"
import { errorTextOf, GenericErrorText } from "../../game/errorText"
import type { JobVo } from "../../game/jobBook"
import { timeOfDay } from "../../game/timeOfDay"
import {
  isLoadingCharacter,
  loaded,
  loadFailed,
  refused,
  registeredWithoutSignIn,
  retryLoading,
  returnToTitle,
  send,
  settlingAway,
  signedIn,
  start,
  switchSide,
  typeInto,
  type TitleState,
} from "../../game/titleScreen"
import {
  FailureRetryMilliseconds,
  OpeningRequestAttempts,
  TouchToStartPulseMilliseconds,
  WarmLightCoverMilliseconds,
  WelcomeBackMilliseconds,
} from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import { LoadingDots } from "../feedback/WaitDots"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { plainButton } from "../kit/classes"
import { TalkLayer } from "../kit/TalkLayer"
import { useBackStep } from "../stage/backStep"
import { preloadImages } from "../stage/preloadImages"
import { creationImages, townImages } from "../stage/screenImages"
import { TitlePanel } from "./TitlePanel"
import { TitleSign, TownView, WelcomeBack } from "./TitleScene"
import { WarmLight } from "./WarmLight"
import "./TitleScreen.css"

export type TitleApi = Pick<
  ApiClient,
  | "login"
  | "register"
  | "getMyCharacter"
  | "catchUp"
  | "getPublicJobs"
  | "getCreationOptions"
  | "getAccount"
>

// 建立角色要用的東西，先讀好才換畫面
export type CreationStart = {
  jobs: readonly JobVo[]
  options: CreationOptionsVo
  // 離開時填回登入面板的帳號
  account: string
}

type Props = {
  api: TitleApi
  initial: TitleState
  // 歡迎回來之後；awayReport 是這次補算的離開期間報告
  onEnter: (character: CharacterVo, awayReport: AdventureOfflineVo | null) => void
  // 沒有角色
  onCreate: (creation: CreationStart) => void
}

// 文字依回應的第一個原因代碼；連不上（不是 ApiError）時用通用句
const textOf = (error: unknown) =>
  error instanceof ApiError ? errorTextOf(error.reasons) : GenericErrorText

const isUnauthorized = (error: unknown) => error instanceof ApiError && error.status === 401

// 失敗時隔一下重送，總共最多送 OpeningRequestAttempts 次；登入失效或沒人在等就不再送
const withRetries = async <T,>(request: () => Promise<T>, isWanted: () => boolean): Promise<T> => {
  for (let sent = 1; ; sent += 1) {
    try {
      return await request()
    } catch (error) {
      if (isUnauthorized(error) || sent >= OpeningRequestAttempts) throw error
      await new Promise((resolve) => setTimeout(resolve, FailureRetryMilliseconds))
      if (!isWanted()) throw error
    }
  }
}

// ask 決定失敗時要不要重送
type Ask = <T>(request: () => Promise<T>) => Promise<T>

const loadCreation = async (api: TitleApi, username: string, ask: Ask): Promise<CreationStart> => {
  const [jobs, options, account] = await Promise.all([
    ask(() => api.getPublicJobs()),
    ask(() => api.getCreationOptions()),
    // 打開網頁時已經登入過，帳號沒有經過輸入；問不到就空著，不擋建立角色；
    // 登入已經失效的話建不了，照讀取失敗處理
    username ||
      ask(() => api.getAccount()).then(
        (known) => known.username,
        (error: unknown) => {
          if (isUnauthorized(error)) throw error
          return ""
        },
      ),
  ])
  return { jobs, options, account }
}

// 標題：Touch to Start、登入與註冊的面板、讀角色、歡迎回來
export const TitleScreen = ({ api, initial, onEnter, onCreate }: Props) => {
  const [state, setState] = useState(initial)
  const [creation, setCreation] = useState<CreationStart | null>(null)
  const feedback = useActionFeedback()
  const { place, character } = state
  const isOpening = place === "opening"
  const isLoading = isLoadingCharacter(state)

  const attempt = async (sent: TitleState): Promise<(current: TitleState) => TitleState> => {
    const isRegistering = sent.side === "register"
    const { username, password } = isRegistering ? sent.registration : sent.signIn
    if (isRegistering) {
      try {
        await api.register(username, password)
      } catch (error) {
        return (current) => refused(current, textOf(error))
      }
    }
    try {
      await api.login(username, password)
    } catch (error) {
      const failed = isRegistering ? registeredWithoutSignIn : refused
      return (current) => failed(current, textOf(error))
    }
    return signedIn
  }

  const submit = async () => {
    const next = send(state)
    setState(next)
    if (next === state || !next.isSending) return
    const answer = await feedback.run(() => attempt(next))
    if (answer.ok) setState(answer.value)
  }

  // 有角色：離開期間補算完才算讀好，角色用補算完的
  const load = useEffectEvent(async (isWanted: () => boolean) => {
    // 登入後的失敗有「重試」可以按；打開網頁時沒有，先自己重送
    const ask: Ask = (request) => (isOpening ? withRetries(request, isWanted) : request())
    const found = await ask(() => api.getMyCharacter())
    if (found === null)
      return { found, report: null, needed: await loadCreation(api, state.signIn.username, ask) }
    if (!isWanted()) return null
    const report = await catchUp({
      request: () => ask(() => api.catchUp()),
      onBehind: () => {
        if (isWanted()) setState(settlingAway)
      },
      isWanted,
    })
    return report && { found: report.character, report, needed: null }
  })
  const fail = useEffectEvent((error: unknown) => {
    // 打開網頁時重送過還是讀不到，不論原因都先當成登入失敗：清 token、回登入面板
    if (isOpening) {
      clearAccessToken()
      setState(returnToTitle())
      return
    }
    // 401 已由 client 清掉 token；其他失敗（斷線、5xx）讓玩家重試
    setState(isUnauthorized(error) ? returnToTitle(state.signIn.username) : loadFailed(state))
  })
  useEffect(() => {
    if (!isLoading) return
    let isCurrent = true
    load(() => isCurrent).then(
      (result) => {
        if (!isCurrent || result === null) return
        const { found, report, needed } = result
        setCreation(needed)
        setState((current) => loaded(current, found, report))
      },
      (error: unknown) => {
        if (isCurrent) fail(error)
      },
    )
    return () => {
      isCurrent = false
    }
  }, [isLoading])

  // 點一下與時間到只進一次
  const hasEntered = useRef(false)
  const enter = () => {
    if (character === null || hasEntered.current) return
    hasEntered.current = true
    onEnter(character, state.awayReport)
  }
  const enterInTime = useEffectEvent(enter)
  useEffect(() => {
    if (place !== "welcome") return
    // 停留的這段時間先把城鎮的圖載好，進城時不會一張張冒出來
    void preloadImages(townImages(timeOfDay(new Date().getHours())))
    const timer = setTimeout(() => enterInTime(), WelcomeBackMilliseconds)
    return () => clearTimeout(timer)
  }, [place])

  const create = useEffectEvent(() => {
    if (creation !== null) onCreate(creation)
  })
  useEffect(() => {
    if (place !== "leaving") return
    void preloadImages(creationImages())
    const timer = setTimeout(() => create(), WarmLightCoverMilliseconds)
    return () => clearTimeout(timer)
  }, [place])

  useBackStep(
    place === "form" && state.side === "register" ? () => setState(switchSide(state)) : null,
  )

  // 打開網頁時已經登入過的不出現招牌，除非讀不到、回到登入面板
  const [hasSign, setHasSign] = useState(!isOpening)
  if (!hasSign && place === "form") setHasSign(true)

  return (
    <section className="absolute inset-0 overflow-clip" aria-label="標題">
      <TalkLayer
        open={place === "failed"}
        // 沒有退一步可走：裝置的返回鍵交給瀏覽器
        isMenu
        result={
          state.loadFailureCount > 0
            ? { kind: "failure", text: "讀取失敗", serial: state.loadFailureCount }
            : undefined
        }
        line="公會那邊沒有回音……"
        wideOptions
        options={[
          { label: "重試", kind: "primary", onSelect: () => setState(retryLoading(state)) },
        ]}
      >
        <TownView
          near={isLoading || place === "welcome" || place === "leaving"}
          talking={place === "failed"}
        />
        {hasSign && <TitleSign shown={place !== "welcome" && place !== "leaving"} />}
        <TitlePanel
          state={state}
          onType={(field, text) => setState(typeInto(state, field, text))}
          onSend={() => void submit()}
          onSwitchSide={() => setState(switchSide(state))}
        />
      </TalkLayer>
      {place === "start" && (
        <button
          type="button"
          className={`${plainButton} title-start absolute inset-0 bg-transparent`}
          style={{ "--pulse": `${TouchToStartPulseMilliseconds}ms` } as CSSProperties}
          onClick={() => setState(start(state))}
        >
          <span>Touch to Start</span>
        </button>
      )}
      {place === "welcome" && character !== null && (
        <div className="absolute inset-0 cursor-pointer" onClick={enter}>
          <WelcomeBack name={character.name} />
        </div>
      )}
      {isLoading && (
        <LoadingDots
          immediately={isOpening}
          note={state.isSettlingAway ? settlingAwayText : undefined}
        />
      )}
      {place === "leaving" && <WarmLight covering />}
      <ActionWait feedback={feedback} />
    </section>
  )
}
