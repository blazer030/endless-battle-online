import { useEffect, useState, type CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import { bartonGreeting, hallChip, miraGreeting, stableChip } from "../../game/companions"
import type { MercenaryOverviewVo } from "../../game/mercenaries"
import type { PetsVo } from "../../game/pets"
import { CompanionsEntranceFadeSeconds } from "../../motion/timings"
import { useStage } from "../stage/stageContext"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { BackButton } from "./BackButton"
import { HallPage } from "./HallPage"
import { StablePage } from "./StablePage"
import mira from "../../assets/companions/mira.webp"
import barton from "../../assets/companions/barton.webp"
import "../inn/InnScreen.css"
import "./CompanionsScreen.css"

export type CompanionsApi = Pick<
  ApiClient,
  | "getPets"
  | "carryPet"
  | "storePet"
  | "releasePet"
  | "renamePet"
  | "feedPet"
  | "absorbPets"
  | "getMercenaries"
  | "hireMercenary"
  | "deployMercenary"
  | "restMercenary"
  | "renameMercenary"
  | "dismissMercenary"
  | "getWorld"
  | "getMyCharacter"
>

type CompanionsPage = "entrance" | "stable" | "hall"

type Props = {
  api: CompanionsApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 勳章所簽完傭兵來的：直接開在傭兵所，返回鍵是「勳章所」、按了呼叫這個
  onBackToHonour?: () => void
  // 入口按「城門」：回城鎮城門口
  onBack: () => void
}

type Entrance = { pets: PetsVo; mercenaries: MercenaryOverviewVo } | "failed" | null

// 同伴（設計板 CompanionsFit）：入口兩扇門（米菈的獸欄、巴頓的傭兵所），點門進各頁
export const CompanionsScreen = ({
  api,
  character,
  onCharacterChange,
  onBackToHonour,
  onBack,
}: Props) => {
  const stage = useStage()
  const [page, setPage] = useState<CompanionsPage>(
    onBackToHonour === undefined ? "entrance" : "hall",
  )
  // 從頁面回入口時淡入；第一次進來不淡入（外層已經圓形展開）
  const [returned, setReturned] = useState(false)
  const [entrance, setEntrance] = useState<Entrance>(null)
  const [attempt, setAttempt] = useState(0)

  // 回到入口時重讀，寵物與契約才是最新的
  useEffect(() => {
    if (page !== "entrance") return
    let isCurrent = true
    Promise.all([api.getPets(), api.getMercenaries()]).then(
      ([pets, mercenaries]) => {
        if (isCurrent) setEntrance({ pets, mercenaries })
      },
      () => {
        if (isCurrent) setEntrance("failed")
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, page, attempt])

  const open = (target: CompanionsPage) => {
    // 回入口時清掉上一次讀到的，重讀完成前對話框留空、不放小籤
    if (target === "entrance") setEntrance(null)
    setPage(target)
    setReturned(true)
  }

  const pageProps = { api, character, onCharacterChange, onBack: () => open("entrance") }
  if (onBackToHonour !== undefined)
    return <HallPage {...pageProps} backLabel="勳章所" onBack={onBackToHonour} />
  if (page === "stable") return <StablePage {...pageProps} />
  if (page === "hall") return <HallPage {...pageProps} />

  const loaded = entrance !== null && entrance !== "failed" ? entrance : null
  const failed = entrance === "failed"
  const miraLine = loaded === null ? "" : miraGreeting(loaded.pets.pets)
  const bartonLine = loaded === null ? "" : bartonGreeting(loaded.mercenaries.contract)

  return (
    <div
      className={`companions-entrance${returned ? " companions-entrance--returned" : ""}`}
      style={
        {
          "--h": `${stage.height}px`,
          "--entrance-fade": `${CompanionsEntranceFadeSeconds}s`,
        } as CSSProperties
      }
    >
      <button
        type="button"
        className="companions-door companions-door--stable"
        aria-label="獸欄"
        // 讀取成功前門不能按
        disabled={loaded === null}
        onClick={() => open("stable")}
      >
        <img className="companions-door__keeper" src={mira} alt="" />
        {!failed && (
          <p className="companions-door__bubble" data-testid="mira-line">
            {miraLine}
          </p>
        )}
        <span className="companions-door__sign">
          <b>獸欄</b>
          <small className={loaded === null ? "companions-door__chip--pending" : undefined}>
            {loaded === null ? "\u00a0" : stableChip(loaded.pets)}
          </small>
        </span>
      </button>
      <button
        type="button"
        className="companions-door companions-door--hall"
        aria-label="傭兵所"
        // 讀取成功前門不能按
        disabled={loaded === null}
        onClick={() => open("hall")}
      >
        <img className="companions-door__keeper" src={barton} alt="" />
        {!failed && (
          <p className="companions-door__bubble" data-testid="barton-line">
            {bartonLine}
          </p>
        )}
        <span className="companions-door__sign">
          <b>傭兵所</b>
          <small className={loaded === null ? "companions-door__chip--pending" : undefined}>
            {loaded === null ? "\u00a0" : hallChip(loaded.mercenaries.contract)}
          </small>
        </span>
      </button>
      <i className="companions-entrance__beam" aria-hidden="true" />
      {loaded === null && <LoadingStatus />}
      <BackButton label="城門" onClick={onBack} />
      {failed && (
        <LoadFailurePopup
          leave="town"
          onRetry={() => {
            setEntrance(null)
            setAttempt((count) => count + 1)
          }}
          onLeave={onBack}
        />
      )}
    </div>
  )
}
