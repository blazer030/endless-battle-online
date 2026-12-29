import { useCallback, useEffect, useRef, useState } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import hall from "../../assets/honour/hall.webp"
import type { CharacterVo } from "../../game/character"
import type { HonourExchange, HonourShopVo } from "../../game/honour"
import {
  confirmationTalk,
  failureTalk,
  greetingTalk,
  loadFailureTalk,
  successTalk,
  tabOf,
  type HonourAction,
  type HonourTabId,
  type HonourTalk,
} from "../../game/honourTalk"
import type { SourceVisitor } from "../../game/itemSources"
import { ClerkTalk, type Speech } from "../clerk/ClerkTalk"
import { ActionWait } from "../feedback/ActionWait"
import { createAnswerOrder } from "../feedback/answerOrder"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { useLoad } from "../feedback/useLoad"
import { BackButton } from "../kit/BackButton"
import { SceneBackground } from "../kit/SceneBackground"
import { TopBar } from "../kit/TopBar"
import { ExchangeCard } from "./ExchangeCard"
import { ExchangePanel, type ListView } from "./ExchangePanel"
import { RepeatCard } from "./RepeatCard"

export type HonourScreenApi = Pick<
  ApiClient,
  "getHonourShop" | "exchangeHonour" | "getInventory" | "getMyCharacter"
>

export type HonourArrival = { readonly exchangeId: string; readonly visitor: SourceVisitor }

type Props = {
  api: HonourScreenApi
  // 伺服器確認過的角色交給外層保管，離開時顯示
  onCharacterChange: (character: CharacterVo) => void
  // 從別的畫面的取得方式來：不說招呼，直接開著這項兌換的確認
  arrival?: HonourArrival | null
  // 從傭兵所回來：不說招呼，清單停在這個分頁
  returnTab?: HonourTabId | null
  // 「公會前」回城鎮公會前；從別的畫面來的是那個畫面
  onBack: () => void
  // 簽下傭兵後「去派遣」
  onDeploy: () => void
}

// 莉瑟正在說的事；serial 是第幾次的結果
type Step =
  | { readonly kind: "greeting" }
  | { readonly kind: "confirmation"; readonly exchangeId: string; readonly serial: number }
  // times 是從確認打開算起換了幾次
  | {
      readonly kind: "success"
      readonly exchangeId: string
      readonly times: number
      readonly serial: number
    }
  | { readonly kind: "failure"; readonly talk: HonourTalk; readonly serial: number }

type Sent = {
  // 換好之後的清單，沒換成是 null
  readonly exchanged: HonourShopVo | null
  // 沒換成的原因，沒連到伺服器是 null
  readonly reasons: readonly string[] | null
  // 已經有傭兵時重讀的清單：要說契約的名字，等它回來才說
  readonly latest: HonourShopVo | null
}

// 登入過期時外層會回標題，回 null：不再說話、也不再送請求（通知比卸載早一步，看畫面還在不在擋不住）
const sendExchange = async (
  api: HonourScreenApi,
  exchangeId: string,
  isShown: () => boolean,
): Promise<Sent | null> => {
  try {
    const exchanged = await api.exchangeHonour(exchangeId)
    return { exchanged, reasons: null, latest: null }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    const reasons = error instanceof ApiError ? error.reasons : null
    const needsName = reasons?.at(0) === "MERCENARY_HIRED" && isShown()
    const latest = needsName ? await api.getHonourShop().catch(() => null) : null
    return { exchanged: null, reasons, latest }
  }
}

// 勳章所：莉瑟打過招呼就看兌換清單；確認、結果與讀取失敗都由莉瑟在前層說
export const HonourScreen = ({
  api,
  onCharacterChange,
  arrival = null,
  returnTab = null,
  onBack,
  onDeploy,
}: Props) => {
  const backLabel = arrival?.visitor ?? "公會前"
  const shop = useLoad(useCallback(() => api.getHonourShop(), [api]))
  const inventory = useLoad(useCallback(() => api.getInventory(), [api]))
  const [view, setView] = useState<ListView>({ tab: returnTab, medalIds: [] })
  const [step, setStep] = useState<Step | null>(
    arrival !== null || returnTab !== null ? null : { kind: "greeting" },
  )
  const feedback = useActionFeedback()

  const data =
    shop.value === null || inventory.value === null
      ? null
      : { shop: shop.value, inventory: inventory.value }
  const hasFailed = shop.failure !== null || inventory.failure !== null
  const findExchange = (exchangeId: string) =>
    data?.shop.exchanges.find(({ id }) => id === exchangeId)

  const serial = useRef(0)
  const nextSerial = () => {
    serial.current += 1
    return serial.current
  }

  // 來的時候要開的那項；資料到了就開它的確認，只開一次
  const [arrivalId, setArrivalId] = useState(arrival?.exchangeId ?? null)
  if (arrivalId !== null && data !== null) {
    setArrivalId(null)
    const exchange = findExchange(arrivalId)
    if (exchange !== undefined) {
      setView({ tab: tabOf(exchange), medalIds: [] })
      setStep({ kind: "confirmation", exchangeId: arrivalId, serial: 0 })
    }
  }

  const speechOf = (): Speech<HonourAction> | null => {
    if (hasFailed)
      return {
        talk: loadFailureTalk(backLabel),
        serial: (shop.failure ?? 0) + (inventory.failure ?? 0),
      }
    if (step === null) return null
    if (step.kind === "greeting")
      return { talk: greetingTalk(shop.value?.medals ?? null), serial: 0 }
    if (step.kind === "failure") return step
    const exchange = findExchange(step.exchangeId)
    if (data === null || exchange === undefined) return null
    if (step.kind === "confirmation")
      return {
        talk: confirmationTalk(exchange, data.shop.hiredMercenaryName),
        serial: step.serial,
        card: <ExchangeCard exchange={exchange} inventory={data.inventory} />,
      }
    const talk = successTalk(exchange, step.times)
    const repeatable = talk.options.some(({ action }) => action === "exchange")
    return {
      talk,
      serial: step.serial,
      hops: repeatable,
      card: repeatable ? <RepeatCard exchange={exchange} times={step.times} /> : undefined,
    }
  }
  const speech = speechOf()
  const isGreeting = step?.kind === "greeting" && !hasFailed
  // 說完之後內容留著，淡出的過程才不會變空
  const [lastSpeech, setLastSpeech] = useState<Speech<HonourAction>>({
    talk: greetingTalk(null),
    serial: 0,
  })

  // 離開後不再送請求；離開後才回來的角色也不交上去，可能比外面的舊
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  const [sendCharacterRead] = useState(createAnswerOrder)

  // 讀不到就維持原來的
  const reloadAfterExchange = () => {
    const inOrder = sendCharacterRead()
    void reloadCharacter(api, (character) =>
      inOrder(() => {
        if (alive.current) onCharacterChange(character)
      }),
    )
    api.getInventory().then(inventory.expectNewer(), () => undefined)
  }

  // 等待時前層照舊；成功用回傳的清單，失敗重讀清單
  const send = async (exchange: HonourExchange, times: number) => {
    const accept = shop.expectNewer()
    const answer = await feedback.run(() => sendExchange(api, exchange.id, () => alive.current))
    if (!answer.ok || answer.value === null || !alive.current) return
    const { exchanged, reasons, latest } = answer.value
    if (exchanged !== null) {
      accept(exchanged)
      setStep({ kind: "success", exchangeId: exchange.id, times, serial: nextSerial() })
      reloadAfterExchange()
      return
    }
    if (latest !== null) shop.expectNewer()(latest)
    else api.getHonourShop().then(shop.expectNewer(), () => undefined)
    const talk = failureTalk(exchange, reasons, latest?.hiredMercenaryName ?? null)
    setStep({ kind: "failure", talk, serial: nextSerial() })
  }

  const sendCurrent = () => {
    if (step?.kind !== "confirmation" && step?.kind !== "success") return
    const exchange = findExchange(step.exchangeId)
    if (exchange === undefined) return
    void send(exchange, step.kind === "success" ? step.times + 1 : 1)
  }

  const select = (action: HonourAction) => {
    switch (action) {
      case "exchange":
        return sendCurrent()
      case "deploy":
        return onDeploy()
      case "leave":
        return onBack()
      case "retry":
        setLastSpeech(speech ?? lastSpeech)
        setStep(null)
        shop.retry()
        inventory.retry()
        return
      case "close":
        // 招呼要等資料到了才點得掉
        if (data === null) return
        setLastSpeech(speech ?? lastSpeech)
        setStep(null)
    }
  }

  return (
    <div className="absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)]">
      <SceneBackground picture={hall} talking={speech !== null} placement="bg-cover bg-top" />
      {/* 招呼時前層蓋著整個舞台，頂列要在它上面才按得到 */}
      <div
        className={`absolute inset-x-0 top-0 ${isGreeting ? "z-1" : ""}`}
        inert={speech !== null && !isGreeting}
      >
        <TopBar>
          <BackButton label={backLabel} onClick={onBack} />
        </TopBar>
      </div>
      <ClerkTalk
        open={speech !== null}
        dimmed={!isGreeting}
        speech={speech ?? lastSpeech}
        onSelect={(action) => feedback.unlessBusy(() => select(action))()}
      >
        <ExchangePanel
          shop={shop.value}
          open={data !== null && !isGreeting}
          view={view}
          onViewChange={setView}
          onSelect={({ id }) =>
            setStep({ kind: "confirmation", exchangeId: id, serial: nextSerial() })
          }
        />
      </ClerkTalk>
      {data === null && !hasFailed && <LoadingStatus />}
      <ActionWait feedback={feedback} />
    </div>
  )
}
