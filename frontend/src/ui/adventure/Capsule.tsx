import { sans } from "../kit/classes"

type Props = {
  text: string | null
  // 冒險頁在加成列下面，整頁的地圖在底下
  place?: "top" | "bottom"
}

// 朗讀的區域一直在，換了字才念得到
export const Capsule = ({ text, place = "top" }: Props) => (
  <div
    className={`pointer-events-none absolute inset-x-0 flex justify-center ${place === "top" ? "top-[112px]" : "top-[calc(100%-52px)]"}`}
    role="status"
  >
    {text !== null && (
      <span
        className={`rounded-[16px] bg-black/80 px-[16px] ${sans} text-[14px] leading-[32px] font-medium whitespace-nowrap text-secondary-50 transition-opacity duration-200 starting:opacity-0`}
      >
        {text}
      </span>
    )}
  </div>
)
