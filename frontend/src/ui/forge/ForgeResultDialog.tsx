import type { AgainLine, ForgeResultPopup, ResultPicture } from "../../game/forgeResults"
import { gemImages } from "../bag/gemImages"
import { ContentImage } from "../ContentImage"
import { Popup } from "../feedback/Popup"
import { categoryPlaceholders } from "../itemPlaceholders"

type Props = {
  popup: ForgeResultPopup
  // 鑲嵌、拆下只有「確定」
  again: AgainLine | null
  onAgain: () => void
  onClose: () => void
}

export const ResultImage = ({
  picture,
  small = false,
}: {
  picture: ResultPicture
  small?: boolean
}) => (
  <span className={`forge-result__picture${small ? " forge-result__picture--small" : ""}`}>
    <ContentImage
      category="items"
      assetKey={picture.itemId}
      alt=""
      placeholder={categoryPlaceholders[picture.category]}
    />
  </span>
)

// 結果彈窗（ForgeFit 回饋 B）：標題、主圖與印章、步驟、圓點、得到、明細；下面「確定」＋「再一次」
// 成功類用證書紙，失敗類用正式紙
export const ForgeResultDialog = ({ popup, again, onAgain, onClose }: Props) => (
  <Popup
    label={popup.title}
    className={popup.success ? "forge-result popup--certificate" : "forge-result"}
    onClose={onClose}
    actions={
      again === null
        ? undefined
        : (close) => (
            <>
              <p className="forge-result__next">{again.next}</p>
              <div className="forge-result__buttons">
                <button type="button" className="popup__button" onClick={close}>
                  確定
                </button>
                <button
                  type="button"
                  className="popup__button popup__button--go"
                  disabled={again.disabled}
                  onClick={onAgain}
                >
                  {again.label}
                </button>
              </div>
            </>
          )
    }
  >
    <h3 className={`forge-result__title${popup.success ? "" : " forge-result__title--failed"}`}>
      <i />
      {popup.title}
      <i />
    </h3>
    {popup.hero !== null && (
      <>
        <div className="forge-result__hero">
          <ResultImage picture={popup.hero} />
          <span
            className={`forge-result__stamp${popup.stamp === "成" ? "" : " forge-result__stamp--grey"}`}
            aria-hidden="true"
          >
            {popup.stamp}
          </span>
        </div>
        <b className="forge-result__name">{popup.hero.name}</b>
      </>
    )}
    {popup.step !== null && (
      <div
        className={`forge-result__step${popup.step.note === null ? "" : " forge-result__step--kept"}`}
      >
        {popup.step.note === null && (
          <>
            <span className="forge-result__from">{popup.step.from}</span>
            <span className="forge-result__arrow">→</span>
          </>
        )}
        <span className="forge-result__to">{popup.step.to}</span>
        {popup.step.note !== null && <small>{popup.step.note}</small>}
      </div>
    )}
    {popup.holes !== null && (
      <div className="forge-result__holes" aria-hidden="true">
        {popup.holes.map((hole, index) => (
          <img
            key={index}
            src={gemImages[hole.gem]}
            alt=""
            className={hole.glowing ? "forge-result__hole--new" : undefined}
            data-testid="result-hole"
          />
        ))}
      </div>
    )}
    {popup.dots !== null && (
      <div className="forge-result__dots" aria-hidden="true">
        {popup.dots.map((dot, index) => (
          <i
            key={index}
            className={dot === "failure" ? "forge-result__dot--failed" : undefined}
            data-testid="result-dot"
            data-result={dot}
          />
        ))}
      </div>
    )}
    {popup.tally !== null && <p className="forge-result__tally">{popup.tally}</p>}
    {popup.gains.length > 0 && (
      <div className="forge-result__gains">
        {popup.gains.map((gain) => (
          <span key={gain.itemId} className="forge-result__gain">
            <ResultImage picture={gain} small />
            <b>{gain.name}</b>
            <em>{gain.quantity}</em>
          </span>
        ))}
      </div>
    )}
    {popup.rows.length > 0 && (
      <div className="forge-result__rows">
        {popup.rows.map((row, index) => (
          <div key={index} className="forge-result__row">
            <span>{row.label}</span>
            <b className={row.tone === null ? undefined : `forge-result__value--${row.tone}`}>
              {row.value}
            </b>
          </div>
        ))}
      </div>
    )}
  </Popup>
)
