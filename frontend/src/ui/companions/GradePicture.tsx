import { serif } from "../kit/classes"

// 傭兵沒有圖：圖示框裡寫等級的字母
export const GradePicture = ({ name }: { name: string }) => (
  <b
    className={`absolute inset-0 grid place-items-center ${serif} text-[26px] leading-none font-black text-secondary-800`}
    aria-hidden
  >
    {name[0]}
  </b>
)
