import type { CSSProperties } from "react"
import type { JobChangedPopup as JobChangedPopupData } from "../../game/jobPages"
import { contentArtKeys } from "../../render/contentAssets"
import { ContentImage } from "../ContentImage"
import { Popup } from "../feedback/Popup"
import { PortraitFigure } from "../PortraitFigure"

const portraitKeys = new Set(contentArtKeys("portraits"))

// 彈窗裡的立繪高（人物頭頂到腳底）470；雙腳偏移量以人物高為 1
const PortraitHeight = 470

type Props = { popup: JobChangedPopupData; onClose: () => void }

// 轉職成功：職業場景底＋立繪胸像（沒有立繪寫立繪待補）、英文草書、圖示＋名字、Class
export const JobChangedPopup = ({ popup, onClose }: Props) => (
  <Popup label="轉職成功" className="job-changed-popup popup--certificate" onClose={onClose}>
    <h3 className="learned-popup__title">
      <i />
      轉職成功
      <i />
    </h3>
    <div
      className="job-changed-popup__scene"
      style={{ "--feet-shift": `${-popup.feetOffset * PortraitHeight}px` } as CSSProperties}
    >
      <ContentImage
        className="job-changed-popup__background"
        category="job-scenes"
        assetKey={popup.sceneKey}
        alt=""
      />
      {portraitKeys.has(popup.portraitKey) ? (
        <PortraitFigure
          className="job-changed-popup__portrait"
          portraitKey={popup.portraitKey}
          height={PortraitHeight}
          alt=""
        />
      ) : (
        <span className="job-changed-popup__pending">
          <ContentImage category="job-icons" assetKey={popup.iconKey} alt="" />
          立繪待補
        </span>
      )}
      <span className="job-changed-popup__english" aria-hidden="true">
        {popup.english}
      </span>
    </div>
    <b className="job-changed-popup__name">
      <ContentImage category="job-icons" assetKey={popup.iconKey} alt="" />
      {popup.name}
    </b>
    <span className="job-changed-popup__tier">{popup.tierText}</span>
  </Popup>
)
