import { retainedTexts, type RebirthResultVo } from "../../game/rebirth"
import { Popup } from "../feedback/Popup"

type Props = { result: RebirthResultVo; onClose: () => void }

// 轉生完成（證書紙）：Lv 1、保留 %、六項各留多少，數字都用回應的
export const RebirthDonePopup = ({ result, onClose }: Props) => (
  <Popup label="轉生完成" className="popup--certificate rebirth-done" onClose={onClose}>
    <h3 className="rebirth-done__title">
      <b>轉生完成</b>
      <i>Reborn</i>
    </h3>
    <p className="rebirth-done__level">
      Lv 1<small>保留 {result.retainPercent}%</small>
    </p>
    <ul className="rebirth-done__kept">
      {retainedTexts(result).map((kept) => (
        <li key={kept.name}>
          <span>{kept.name}</span>
          <b>{kept.amount}</b>
        </li>
      ))}
    </ul>
  </Popup>
)
