import { useEffect, useState } from "react"
import type { ApiClient } from "../../api/client"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import type { RebirthPreviewVo } from "../../game/rebirth"
import { BackButton } from "../companions/BackButton"

export type TempleApi = Pick<ApiClient, "getRebirth" | "rebirth">

type Props = {
  api: TempleApi
  character: CharacterVo
  // 轉生回應的角色交給外層保管，回城鎮時顯示
  onCharacterChange: (character: CharacterVo) => void
  // 轉生前先結算的那段離開期間：留到下次進冒險頁才顯示
  onAdventureSettled: (report: AdventureOfflineVo) => void
  onBack: () => void
}

// 神殿（設計板 RebirthFit）：祭司瑟蕾娜與轉生誓約
export const TempleScreen = ({ api, onBack }: Props) => {
  const [, setPreview] = useState<RebirthPreviewVo | null>(null)

  useEffect(() => {
    let isCurrent = true
    void api.getRebirth().then((loaded) => {
      if (isCurrent) setPreview(loaded)
    })
    return () => {
      isCurrent = false
    }
  }, [api])

  return (
    <div className="temple">
      <BackButton label="公會前" onClick={onBack} />
    </div>
  )
}
