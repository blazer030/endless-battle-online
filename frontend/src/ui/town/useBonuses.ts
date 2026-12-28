import { useEffect, useRef, useState } from "react"
import type { ApiClient } from "../../api/client"
import type { BuffVo } from "../../game/buffs"
import type { InnVo } from "../../game/inn"
import { bonusRows, expiredSince, type BonusRow } from "../../game/town"
import { CountdownTickMilliseconds } from "../../motion/timings"

export type BonusesApi = Pick<ApiClient, "getBuffs" | "getInn">

type Loaded = { buffs: readonly BuffVo[]; inn: InnVo; at: Date }

// 生效中的住宿與密藥；剩餘時間用本機時鐘倒數，有一項到期就重新讀一次
export const useBonuses = (api: BonusesApi): readonly BonusRow[] => {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [version, setVersion] = useState(0)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let isCurrent = true
    Promise.all([api.getBuffs(), api.getInn()]).then(
      ([buffs, inn]) => {
        if (isCurrent) setLoaded({ buffs, inn, at: new Date() })
      },
      // 讀不到就不顯示加成列；城鎮不顯示連線錯誤
      () => {
        if (isCurrent) setLoaded(null)
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, version])

  // 倒數的計時器讀最新一次讀到的資料
  const latest = useRef(loaded)
  useEffect(() => {
    latest.current = loaded
  })

  useEffect(() => {
    const timer = setInterval(() => {
      const current = new Date()
      setNow(current)
      const data = latest.current
      // 讀進來時還有效、現在到期了：重新讀一次（讀到後 at 換新，不會重複觸發）
      if (data !== null && expiredSince(data.buffs, data.inn.lodging, data.at, current))
        setVersion((value) => value + 1)
    }, CountdownTickMilliseconds)
    return () => clearInterval(timer)
  }, [])

  if (loaded === null) return []
  return bonusRows(loaded.buffs, loaded.inn.lodging, loaded.inn.rooms, now)
}
