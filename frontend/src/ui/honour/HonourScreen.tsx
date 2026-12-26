import { useEffect, useRef, useState, type CSSProperties } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import {
  clerkGreeting,
  clerkLine,
  MedalKeys,
  medalCase,
  medalOfExchange,
  rackHeight,
  type ClerkLine,
  type CounterState,
  type HonourExchange,
} from "../../game/honour"
import type { HonourShopVo } from "../../game/honour"
import { ContentImage } from "../ContentImage"
import { BackButton } from "../companions/BackButton"
import { useStage } from "../stage/stageContext"
import { ActionWait } from "../feedback/ActionWait"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { HonourRack } from "./HonourRack"
import { HonourSheet } from "./HonourSheet"
import "../companions/CompanionsScreen.css"
import clerk from "../../assets/title/clerk.webp"
import "../inn/InnScreen.css"
import "./HonourScreen.css"

export type HonourScreenApi = Pick<ApiClient, "getHonourShop" | "exchangeHonour" | "getMyCharacter">

type Props = {
  api: HonourScreenApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 從鐵舖來：直接打開這項兌換的吊牌，不經過櫃檯
  arrivalExchangeId?: string | null
  // 櫃檯按「公會前」：回城鎮公會前；從鐵舖來的按「鐵舖」回鐵舖
  onBack: () => void
}

type Shop = HonourShopVo | "failed" | null

// 勳章所（設計板 HonourFit）：櫃檯的莉瑟與勳章盒；點一枚勳章，陳列板降下來掛著它換得到的吊牌
export const HonourScreen = ({
  api,
  onCharacterChange,
  arrivalExchangeId = null,
  onBack,
}: Props) => {
  const stage = useStage()
  const [shop, setShop] = useState<Shop>(null)
  const [attempt, setAttempt] = useState(0)
  const fromForge = arrivalExchangeId !== null
  // null＝櫃檯（從鐵舖來時是那項兌換要的勳章）；有值＝陳列板正在看這種勳章
  const [pickedMedalId, setMedalId] = useState<string | null>(null)
  const [visit, setVisit] = useState<CounterState["visit"]>("first")
  // 打開的吊牌（羊皮紙詳情）、送出中、莉瑟在羊皮紙裡說的話
  const [sheetId, setSheetId] = useState<string | null>(arrivalExchangeId)
  const feedback = useActionFeedback()
  const busy = feedback.phase !== "idle"
  const { unlessBusy } = feedback
  const [say, setSay] = useState<ClerkLine | null>(null)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  useEffect(() => {
    let isCurrent = true
    api.getHonourShop().then(
      (loaded) => {
        if (isCurrent) setShop(loaded)
      },
      () => {
        if (isCurrent) setShop("failed")
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, attempt])

  const loaded = shop !== null && shop !== "failed" ? shop : null
  const layout = medalCase(stage.height)
  const greeting = clerkGreeting({
    load: loaded === null ? "loading" : "ready",
    medals: loaded?.medals.reduce((total, medal) => total + medal.owned, 0) ?? 0,
    visit,
  })
  const medalId =
    pickedMedalId ??
    (loaded === null || !fromForge ? null : medalOfExchange(loaded, arrivalExchangeId))
  const atCounter = medalId === null && !fromForge
  const medal = loaded?.medals.find((entry) => entry.itemId === medalId)
  const sheet =
    medal === undefined ? undefined : loaded?.exchanges.find((entry) => entry.id === sheetId)

  // 兌換（共用等待，墨點收掉後才換畫面）：成功時整個畫面換成回傳的資料、羊皮紙留著可再換；失敗時莉瑟說原因並重讀勳章所
  const exchange = async (entry: HonourExchange) => {
    setSay(null)
    const outcome = await feedback.run(() => api.exchangeHonour(entry.id))
    if (!alive.current) return
    if (outcome.ok) {
      const next = outcome.value
      setShop(next)
      setVisit("exchanged")
      setSay(
        clerkLine(
          entry.kind === "mercenary"
            ? { kind: "exchangedMercenary", name: next.hiredMercenaryName ?? entry.rewardName }
            : { kind: "exchangedItem" },
        ),
      )
      void reloadCharacter(api, (character) => {
        if (alive.current) onCharacterChange(character)
      })
      return
    }
    const { error } = outcome
    setSay(
      clerkLine(
        error instanceof ApiError && error.reasons.length > 0
          ? { kind: "refused", reasons: error.reasons, category: entry.item?.category ?? null }
          : { kind: "failed" },
      ),
    )
    api.getHonourShop().then(
      (latest) => {
        if (alive.current) setShop(latest)
      },
      () => undefined,
    )
  }

  const openSheet = (exchangeId: string | null) => {
    setSay(null)
    setSheetId(exchangeId)
  }

  const backToCounter = () => {
    setMedalId(null)
    openSheet(null)
    setVisit((current) => (current === "exchanged" ? current : "browsed"))
  }

  return (
    <div
      className={`honour${atCounter ? " honour--counter" : ""}`}
      style={
        {
          "--h": `${stage.height}px`,
          "--case-top": `${layout.top}px`,
          "--case-width": `${layout.width}px`,
          "--case-height": `${layout.height}px`,
          "--rack-height": `${rackHeight(stage.height)}px`,
        } as CSSProperties
      }
    >
      <img className="honour__clerk" src={clerk} alt="" aria-hidden={!atCounter} />
      {atCounter && shop !== "failed" && (
        <p className="honour__bubble" role="status" data-testid="clerk-line">
          {greeting}
        </p>
      )}

      {loaded !== null && medal !== undefined && (
        <HonourRack
          shop={loaded}
          medal={medal}
          onPick={(exchangeId) => {
            // 送出中不換吊牌，回來的結果才會說在送出的那張羊皮紙裡
            if (!busy) openSheet(exchangeId)
          }}
        />
      )}

      <div className="honour__counter" aria-hidden="true" />
      <div className="honour__plank" aria-hidden="true" />
      <div className="honour-case" role="group" aria-label="持有勳章">
        {(loaded?.medals ?? placeholderMedals).map((entry, index) => (
          <button
            key={entry.itemId}
            type="button"
            className={`honour-case__medal${entry.itemId === medalId ? " honour-case__medal--on" : ""}${loaded !== null && entry.owned === 0 ? " honour-case__medal--zero" : ""}${loaded === null ? " honour-case__medal--wait" : ""}`}
            style={{ left: `${medalSlots[index] ?? 0}%` }}
            aria-label={`${entry.name} ${loaded === null ? "" : entry.owned}`.trim()}
            aria-pressed={entry.itemId === medalId}
            disabled={loaded === null}
            onClick={() => {
              if (!busy) setMedalId(entry.itemId)
            }}
          >
            <ContentImage category="items" assetKey={entry.itemId} alt="" />
            <span className="honour-case__count">{loaded === null ? "" : entry.owned}</span>
          </button>
        ))}
      </div>
      {loaded?.hiredMercenaryName != null && (
        <div className="honour__hired">
          僱用中<b>{loaded.hiredMercenaryName}</b>
        </div>
      )}

      {loaded !== null && sheet !== undefined && (
        <HonourSheet
          exchange={sheet}
          hiredMercenaryName={loaded.hiredMercenaryName}
          busy={busy}
          say={say}
          onExchange={() => void exchange(sheet)}
          onClose={() => openSheet(null)}
        />
      )}

      {fromForge ? (
        <BackButton label="鐵舖" onClick={unlessBusy(onBack)} />
      ) : atCounter ? (
        <BackButton label="公會前" onClick={unlessBusy(onBack)} />
      ) : (
        <BackButton label="櫃檯" onClick={unlessBusy(backToCounter)} />
      )}
      {loaded === null && <LoadingStatus />}
      {shop === "failed" && (
        <LoadFailurePopup
          leave={fromForge ? "close" : "town"}
          onRetry={() => {
            setShop(null)
            setAttempt((count) => count + 1)
          }}
          onLeave={onBack}
        />
      )}
      <ActionWait feedback={feedback} />
    </div>
  )
}

// 勳章盒五格的左緣（盒寬的百分比，照設計稿）
const medalSlots = [5.9, 24.3, 42, 59.7, 77.6]

// 還沒讀到時勳章盒照樣畫五枚勳章（不寫數字、不能點）
const placeholderMedals = MedalKeys.map((itemId) => ({ itemId, name: "勳章", owned: 0 }))
