import type { WornEquipment } from "../../game/equipmentActivity"
import { inactiveConfirmRow } from "../../game/inactiveConfirm"
import { CardBlock } from "../kit/CardBlock"
import { number, sans, serif } from "../kit/classes"

type Props = {
  from: string
  to: string
  // 等級用數字字型
  isLevel?: boolean
  retained?: string
  // 之後會失效的裝備，沒有就不列
  equipment: readonly WornEquipment[]
}

const line = "flex items-baseline justify-between gap-[8px] text-[13px] leading-[23px]"

// 確認轉職、轉生時的資料卡：從什麼變成什麼、會失效的裝備
export const ConfirmationCard = ({ from, to, isLevel = false, retained, equipment }: Props) => (
  <>
    <div
      className={`flex items-baseline justify-center gap-[10px] pt-[2px] pb-[4px] text-[20px] leading-[1.4] ${isLevel ? `${number} font-bold` : `${serif} font-black`}`}
    >
      <b className="text-[16px] text-secondary-200">{from}</b>
      <span className="text-secondary-300">→</span>
      <b>{to}</b>
    </div>
    {retained !== undefined && (
      <CardBlock>
        <div className={line}>
          <span>保留</span>
          <b className="text-success-200">{retained}</b>
        </div>
      </CardBlock>
    )}
    {equipment.length > 0 && (
      <CardBlock>
        <h4 className={`m-0 ${sans} text-[12px] leading-[17px] font-medium text-tertiary-100`}>
          會失效的裝備
        </h4>
        <ul className="m-0 list-none p-0" aria-label="會失效的裝備">
          {equipment.map((worn) => {
            const { name, slot } = inactiveConfirmRow(worn)
            return (
              <li key={worn.slot} className={line}>
                <span className="truncate">{name}</span>
                <b className="flex-none text-error-300" data-error="">
                  {slot}
                </b>
              </li>
            )
          })}
        </ul>
      </CardBlock>
    )}
  </>
)
