import { Fragment, useEffect, useState, type CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import { innCounterTop } from "../../game/inn"
import {
  abilityRowTexts,
  keptItemLines,
  levelProgress,
  retainScale,
  type RebirthPreviewVo,
} from "../../game/rebirth"
import { BackButton } from "../companions/BackButton"
import { useStage } from "../stage/stageContext"
import priest from "../../assets/temple/priest.webp"
import quill from "../../assets/temple/quill.webp"
import "../inn/InnScreen.css"
import "./TempleScreen.css"

export type TempleApi = Pick<ApiClient, "getRebirth" | "rebirth">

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
export const TempleScreen = ({ api, character, onBack }: Props) => {
  const stage = useStage()
  const [preview, setPreview] = useState<RebirthPreviewVo | null>(null)

  useEffect(() => {
    let isCurrent = true
    void api.getRebirth().then((loaded) => {
      if (isCurrent) setPreview(loaded)
    })
    return () => {
      isCurrent = false
    }
  }, [api])

  return (
    <div className="temple" style={{ "--pt": `${innCounterTop(stage.height)}px` } as CSSProperties}>
      <div className="temple__interior" aria-hidden="true" />
      <img className="temple__priest" src={priest} alt="祭司 瑟蕾娜" />
      <BackButton label="公會前" onClick={onBack} />
      {preview !== null && <Oath preview={preview} character={character} />}
    </div>
  )
}

type OathProps = { preview: RebirthPreviewVo; character: CharacterVo }

// 誓約書：標題固定；中段捲動（保留比例、能力六列或未達進度）；下緣立誓列固定
const Oath = ({ preview, character }: OathProps) => {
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
        <button type="button" className="temple-stamp" disabled={!preview.available}>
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
