import { useState } from "react"
import type { ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import type { SourceTarget } from "../../game/itemSources"
import { SourceVisit, type SourceVisitHandlers } from "../SourceVisit"
import { ForgeScreen } from "./ForgeScreen"

type Props = SourceVisitHandlers & {
  api: ApiClient
  character: CharacterVo
  // 從任務板來的，直接看這張配方
  arrivalRecipeId?: string
  // 正在收回時按到的取得方式不打開
  closing?: boolean
  onBack: () => void
}

// 鐵舖與從它打開的地圖、商店、勳章所：那些地方蓋在鐵舖上，回來時鐵舖照舊
export const ForgeWithSources = ({ arrivalRecipeId, closing = false, onBack, ...visit }: Props) => {
  const [source, setSource] = useState<SourceTarget | null>(null)
  const { api, character, onCharacterChange } = visit
  return (
    <>
      <ForgeScreen
        api={api}
        character={character}
        onCharacterChange={onCharacterChange}
        onBack={onBack}
        arrivalRecipeId={arrivalRecipeId}
        away={source !== null}
        onOpenSource={(target) => {
          if (!closing) setSource(target)
        }}
      />
      {source !== null && (
        <SourceVisit {...visit} source={source} visitor="鐵舖" onBack={() => setSource(null)} />
      )}
    </>
  )
}
