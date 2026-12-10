import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import type { WornEquipment } from "../../game/equipmentActivity"
import {
  abilityRowTexts,
  keptItemLines,
  levelProgress,
  priestessLine,
  rebirthInactiveEquipment,
  retainScale,
  withoutLevelUp,
  type PriestessMoment,
  type RebirthPreviewVo,
  type RebirthResultVo,
} from "../../game/rebirth"
import type { InventoryVo } from "../../game/inventory"
import { counterTop } from "../../game/stageLayout"
import { BackButton } from "../companions/BackButton"
import { ActionWait } from "../feedback/ActionWait"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { useStage } from "../stage/stageContext"
import { RebirthConfirmPopup } from "./RebirthConfirmPopup"
import { RebirthDonePopup } from "./RebirthDonePopup"
import priest from "../../assets/temple/priest.webp"
import quill from "../../assets/temple/quill.webp"
import "../inn/InnScreen.css"
import "./TempleScreen.css"

export type TempleApi = Pick<ApiClient, "getRebirth" | "getInventory" | "rebirth">

type Props = {
  api: TempleApi
  character: CharacterVo
  // 轉生回應的角色交給外層保管，回城鎮時顯示
  onCharacterChange: (character: CharacterVo) => void
  // 轉生前先結算的那段離開期間：留到下次進冒險頁才顯示
  onAdventureSettled: (report: AdventureOfflineVo) => void
  onBack: () => void
}

// 神殿（設計板 RebirthFit）：祭司瑟蕾娜與轉生誓約
export const TempleScreen = ({
  api,
  character,
  onCharacterChange,
  onAdventureSettled,
  onBack,
}: Props) => {
  const stage = useStage()
  // 預覽與背包一起讀：確認彈窗要用背包算會失效的裝備，按下去就能馬上問
  const [loaded, setLoaded] = useState<{
    preview: RebirthPreviewVo
    inventory: InventoryVo
  } | null>(null)
  const [asking, setAsking] = useState<readonly WornEquipment[] | null>(null)
  const [completed, setCompleted] = useState<RebirthResultVo | null>(null)
  const [moment, setMoment] = useState<PriestessMoment>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const feedback = useActionFeedback()
  const mounted = useRef(true)

  const load = useCallback(() => {
    Promise.all([api.getRebirth(), api.getInventory()]).then(
      ([preview, inventory]) => {
        if (mounted.current) setLoaded({ preview, inventory })
      },
      () => {
        if (mounted.current) setLoadFailed(true)
      },
    )
  }, [api])

  useEffect(() => {
    mounted.current = true
    load()
    return () => {
      mounted.current = false
    }
  }, [load])

  const ask = () => {
    if (loaded === null) return
    setAsking(rebirthInactiveEquipment(character, loaded.inventory, loaded.preview))
  }
  // 確認後送一次（送出中再按的不送）：先結算的那段留給冒險頁（不帶升級），角色換成回應的；
  // 失敗不跳框，祭司說失敗那句、數字不動
  const send = async () => {
    setAsking(null)
    const outcome = await feedback.run(() => api.rebirth())
    if (!mounted.current) return
    if (!outcome.ok) {
      setMoment("failed")
      return
    }
    const result = outcome.value
    onAdventureSettled(withoutLevelUp(result.offline))
    onCharacterChange(result.character)
    setCompleted(result)
  }
  // 關掉完成彈窗：先收掉舊的誓約書（不留轉生前的數字、朱印不能再按），重新要 Lv 1 的預覽；祭司說完成那句直到離開
  const closeCompleted = useCallback(() => {
    setCompleted(null)
    setMoment("completed")
    setLoaded(null)
    load()
  }, [load])

  const popupOpen = asking !== null || completed !== null
  return (
    <div className="temple" style={{ "--pt": `${counterTop(stage.height)}px` } as CSSProperties}>
      <div className="temple__interior" aria-hidden="true" />
      <img className="temple__priest" src={priest} alt="祭司 瑟蕾娜" />
      <BackButton label="公會前" onClick={onBack} />
      {loaded !== null && !popupOpen && (
        <p
          className={`temple__bubble${moment === "failed" ? " temple__bubble--failed" : ""}`}
          role="status"
          aria-label="祭司"
        >
          <span key={moment}>{priestessLine(loaded.preview, moment)}</span>
        </p>
      )}
      {loaded !== null && <Oath preview={loaded.preview} character={character} onRebirth={ask} />}
      {asking !== null && (
        <RebirthConfirmPopup
          items={asking}
          onCancel={() => setAsking(null)}
          onConfirm={() => void send()}
        />
      )}
      {completed !== null && <RebirthDonePopup result={completed} onClose={closeCompleted} />}
      {loaded === null && <LoadingStatus />}
      {loadFailed && (
        <LoadFailurePopup
          leave="close"
          onRetry={() => {
            setLoadFailed(false)
            load()
          }}
          onLeave={onBack}
        />
      )}
      <ActionWait feedback={feedback} />
    </div>
  )
}

type OathProps = { preview: RebirthPreviewVo; character: CharacterVo; onRebirth: () => void }

// 誓約書：標題固定；中段捲動（保留比例、能力六列或未達進度）；下緣立誓列固定
const Oath = ({ preview, character, onRebirth }: OathProps) => {
  const scale = retainScale(preview)
  const [keptOpen, setKeptOpen] = useState(false)
  return (
    <section className="temple-oath" aria-label="轉生誓約">
      <h2 className="temple-oath__heading">
        <span className="temple-oath__title">轉生誓約</span>
        <i className="temple-oath__english">Oath of Rebirth</i>
        <small className="temple-oath__job">
          {character.jobName} <b>Lv {preview.level}</b>
        </small>
      </h2>
      <div className="temple-oath__body">
        <div className="temple-retain">
          <span className="temple-retain__percent">
            <b>{scale.figure}</b>
            <small>
              保留
              <button
                type="button"
                className="temple-info"
                aria-label="保留的項目"
                aria-expanded={keptOpen}
                onClick={() => setKeptOpen((open) => !open)}
              >
                <i aria-hidden="true">i</i>
              </button>
            </small>
          </span>
          <div className="temple-scale" aria-hidden="true">
            <i className="temple-scale__bar" />
            {scale.marker !== null && (
              <i className="temple-scale__fill" style={{ width: `${scale.marker * 100}%` }} />
            )}
            {scale.thresholds.map((threshold, index) => {
              const last = scale.thresholds.length - 1
              const left = `${threshold.position * 100}%`
              const edge =
                index === 0
                  ? " temple-scale__label--start"
                  : index === last
                    ? " temple-scale__label--end"
                    : ""
              return (
                <Fragment key={threshold.label}>
                  <i className="temple-scale__tick" style={{ left }} />
                  <span
                    className={`temple-scale__label${edge}${threshold.emphasised ? " temple-scale__label--reached" : ""}`}
                    style={{ left }}
                  >
                    {threshold.label}
                  </span>
                </Fragment>
              )
            })}
            {scale.marker !== null && (
              <i className="temple-scale__marker" style={{ left: `${scale.marker * 100}%` }} />
            )}
          </div>
          {keptOpen && (
            <div className="temple-keep" role="note">
              <b>全部保留</b>
              <ul>
                {keptItemLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {preview.available ? <Abilities preview={preview} /> : <LevelLock preview={preview} />}
      </div>
      <footer className="temple-oath__footer">
        <span className="temple-sign">
          <small>立誓者</small>
          <b>
            {character.name}
            <img src={quill} alt="" />
          </b>
        </span>
        <button
          type="button"
          className="temple-stamp"
          disabled={!preview.available}
          onClick={onRebirth}
        >
          <span>轉生</span>
        </button>
      </footer>
    </section>
  )
}

const Abilities = ({ preview }: { preview: RebirthPreviewVo }) => (
  <>
    <h3 className="temple-abilities__title">能力</h3>
    <ul className="temple-abilities">
      {abilityRowTexts(preview).map((row) => (
        <li
          key={row.name}
          className="temple-ability"
          aria-label={`${row.name} ${row.current} → ${row.after}，本輪 ${row.growth}・留 ${row.retained}`}
        >
          <span className="temple-ability__name" aria-hidden="true">
            {row.name}
          </span>
          <span className="temple-ability__now" aria-hidden="true">
            {row.current}
          </span>
          <span className="temple-ability__arrow" aria-hidden="true">
            →
          </span>
          <span className="temple-ability__after" aria-hidden="true">
            {row.after}
          </span>
          <span className="temple-ability__note" aria-hidden="true">
            本輪 {row.growth}・留 <b>{row.retained}</b>
          </span>
        </li>
      ))}
    </ul>
  </>
)

const LevelLock = ({ preview }: { preview: RebirthPreviewVo }) => {
  const progress = levelProgress(preview)
  return (
    <div
      className="temple-lock"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={preview.requiredLevel}
      aria-valuenow={preview.level}
      aria-valuetext={progress.text}
    >
      <b aria-hidden="true">
        Lv {preview.level}
        <small> / {preview.requiredLevel}</small>
      </b>
      <span className="temple-lock__bar" aria-hidden="true">
        <i style={{ width: `${progress.ratio * 100}%` }} />
      </span>
    </div>
  )
}
