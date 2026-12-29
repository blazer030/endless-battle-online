import { BackButton } from "../kit/BackButton"
import { MoneyPill } from "../kit/MoneyPill"
import { TopBar } from "../kit/TopBar"

type Props = {
  label: string
  money: number
  // 管理人正在說話。打招呼時前層蓋著整個舞台，頂列要在它上面才按得到；其他時候只能在前層裡操作
  speaking?: "greeting" | "talk" | null
  onBack: () => void
}

export const CompanionsTopBar = ({ label, money, speaking = null, onBack }: Props) => (
  <div
    className={`absolute inset-x-0 top-0 ${speaking === "greeting" ? "z-1" : ""}`}
    inert={speaking === "talk"}
  >
    <TopBar>
      <BackButton label={label} onClick={onBack} />
      <span data-testid="companions-money">
        <MoneyPill amount={money} />
      </span>
    </TopBar>
  </div>
)
