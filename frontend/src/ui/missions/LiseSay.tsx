import type { LiseLine } from "../../game/missions"

// 莉瑟在委託單裡傳話：頭像＋一句，失敗的那句偏紅
export const LiseSay = ({ line }: { line: LiseLine }) => (
  <div
    className={`lise-say${line.failed ? " lise-say--failed" : ""}`}
    role={line.failed ? "alert" : "status"}
  >
    <span className="lise-say__face" aria-hidden="true" />
    <p>{line.text}</p>
  </div>
)
