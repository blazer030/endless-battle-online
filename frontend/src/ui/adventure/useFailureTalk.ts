import { useState } from "react"
import type { CharacterTalk } from "../../game/characterTalk"
import type { HeroSpeech } from "./HeroTalk"

// 動作失敗由主角說；點一下收起，留在原來那一頁
export const useFailureTalk = () => {
  const [failure, setFailure] = useState<{ talk: CharacterTalk | null; serial: number }>({
    talk: null,
    serial: 0,
  })
  const speech: HeroSpeech | null =
    failure.talk === null
      ? null
      : { ...failure.talk, onAdvance: () => setFailure({ ...failure, talk: null }) }
  return {
    speech,
    serial: failure.serial,
    fail: (talk: CharacterTalk) => setFailure(({ serial }) => ({ talk, serial: serial + 1 })),
  }
}
