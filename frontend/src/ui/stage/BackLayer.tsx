import type { BackStep } from "../../game/backSteps"
import { useBackStep } from "./backStep"

// 放在只在顯示時才畫的那一塊裡：出現時登記，拿掉時取消
export const BackLayer = ({ onBack }: { onBack: BackStep }) => {
  useBackStep(onBack)
  return null
}
