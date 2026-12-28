import { useContext, type ReactNode } from "react"
import { PutAwayContext } from "./backStep"

// 一直掛著、用樣式收起來或被別頁蓋住的地方：收起時裡面的層都不算數，裡面再有開著的面板也一樣
export const PutAway = ({ when, children }: { when: boolean; children: ReactNode }) => {
  const isOutsidePutAway = useContext(PutAwayContext)
  return <PutAwayContext value={isOutsidePutAway || when}>{children}</PutAwayContext>
}
