import { useState } from "react"
import type { ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import type { SourceDestination } from "../../game/itemSources"
import { ForgeWithSources } from "../forge/ForgeWithSources"
import { SourceVisit, type SourceVisitHandlers } from "../SourceVisit"
import { MissionsScreen } from "./MissionsScreen"

type Props = SourceVisitHandlers & {
  api: ApiClient
  character: CharacterVo
  greets: boolean
  // 正在收回時按到的取得方式不打開
  closing: boolean
  onBack: () => void
  onOpenStable: () => void
}

// 任務板與從它打開的地圖、商店、勳章所、鐵舖配方：那些地方蓋在任務板上，回來時還是同一張委託
export const MissionsWithSources = ({ greets, closing, onBack, onOpenStable, ...visit }: Props) => {
  const [destination, setDestination] = useState<SourceDestination | null>(null)
  const comeBack = () => setDestination(null)
  const { api, character, onCharacterChange } = visit
  return (
    <>
      <MissionsScreen
        api={api}
        character={character}
        onCharacterChange={onCharacterChange}
        onBack={onBack}
        greets={greets}
        onOpenStable={onOpenStable}
        away={destination !== null}
        onOpenSource={(target) => {
          if (!closing) setDestination(target)
        }}
      />
      {destination?.kind === "recipe" && (
        <ForgeWithSources {...visit} arrivalRecipeId={destination.recipeId} onBack={comeBack} />
      )}
      {destination !== null && destination.kind !== "recipe" && (
        <SourceVisit {...visit} source={destination} visitor="任務板" onBack={comeBack} />
      )}
    </>
  )
}
