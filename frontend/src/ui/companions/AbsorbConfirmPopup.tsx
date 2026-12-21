import { absorbPreview } from "../../game/companions"
import { formatNumber } from "../../game/format"
import type { Pet } from "../../game/pets"
import { ContentImage } from "../ContentImage"
import { Popup } from "../feedback/Popup"
import petSilhouette from "../../assets/companions/pet-silhouette.webp"
import "../feedback/FailurePopup.css"

type Props = {
  pet: Pet
  absorbed: Pet
  onCancel: () => void
  onConfirm: () => void
}

const PetFigure = ({ pet, fed }: { pet: Pet; fed: boolean }) => (
  <span className={`absorb-confirm__pet${fed ? " absorb-confirm__pet--fed" : ""}`}>
    <ContentImage
      className="absorb-confirm__image"
      category="monsters"
      assetKey={pet.monsterId}
      alt=""
      placeholder={petSilhouette}
    />
    <b>{pet.name}</b>
    <span>{`Lv ${pet.level}`}</span>
  </span>
)

// 餵寵物的確認：被吃的那隻 → 吃的那隻、得到的經驗、等級前後、吃完的經驗條；按「確定餵食」才送出
export const AbsorbConfirmPopup = ({ pet, absorbed, onCancel, onConfirm }: Props) => {
  const preview = absorbPreview(pet, absorbed)
  const leveledUp = preview.levelAfter > preview.levelBefore
  return (
    <Popup
      label="餵寵物"
      className="failure-popup absorb-confirm"
      onClose={onCancel}
      actions={(close) => (
        <div className="absorb-confirm__actions">
          <button type="button" className="popup__button" onClick={close}>
            取消
          </button>
          <button type="button" className="popup__button popup__button--go" onClick={onConfirm}>
            確定餵食
          </button>
        </div>
      )}
    >
      <span className="failure-popup__mark" aria-hidden="true">
        ！
      </span>
      <div className="absorb-confirm__pets">
        <PetFigure pet={absorbed} fed />
        <svg className="absorb-confirm__arrow" viewBox="0 0 30 20" aria-hidden="true">
          <path d="M2 10h24M18 3l8 7-8 7" />
        </svg>
        <PetFigure pet={pet} fed={false} />
      </div>
      <p className="absorb-confirm__worth">
        <span>經驗</span>
        <b>{`+${formatNumber(absorbed.absorbWorth)}`}</b>
      </p>
      <p className="absorb-confirm__levels">
        <span>{`Lv ${preview.levelBefore}`}</span>
        <i aria-hidden="true">→</i>
        <b className={leveledUp ? "absorb-confirm__level--up" : undefined}>
          {`Lv ${preview.levelAfter}`}
        </b>
      </p>
      <div
        className={`absorb-confirm__bar${preview.experience.max ? " absorb-confirm__bar--max" : ""}`}
      >
        <span className="absorb-confirm__track">
          <i
            role="progressbar"
            aria-label="餵完的經驗"
            style={{ width: `${Math.round(preview.experience.ratio * 1000) / 10}%` }}
          />
        </span>
        <b>{preview.experience.text}</b>
      </div>
    </Popup>
  )
}
