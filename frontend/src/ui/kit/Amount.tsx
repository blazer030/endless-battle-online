import purse from "../../assets/town/purse.webp"
import { formatNumber } from "../../game/format"
import { sans } from "./classes"

type Props = {
  // 還不知道多少時是 null，寫「—」
  value: number | null
}

export const Amount = ({ value }: Props) => (
  <span
    className={`inline-flex items-center gap-[5px] ${sans} text-[15px] leading-[1.5] font-bold tracking-normal tabular-nums`}
  >
    <img className="size-[20px] object-contain" src={purse} alt="" />
    {value === null ? "—" : formatNumber(value)}
  </span>
)
