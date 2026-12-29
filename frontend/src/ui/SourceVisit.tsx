import type { AdventureOfflineVo, MoveVo } from "../game/battleEvents"
import type { CharacterVo } from "../game/character"
import type { SourceTarget, SourceVisitor } from "../game/itemSources"
import type { ApiClient } from "../api/client"
import { AdventureMap } from "./adventure/AdventureMap"
import { HonourScreen } from "./honour/HonourScreen"
import { ShopScreen } from "./shop/ShopScreen"

// 從取得方式打開的地方會用到的：去了就不回來的（移動、派遣）由外層換畫面
export type SourceVisitHandlers = {
  readonly onCharacterChange: (character: CharacterVo) => void
  // 在地圖按了「前往」
  readonly onMoved: (move: MoveVo) => void
  // 簽下傭兵後「去派遣」
  readonly onDeploy: () => void
  readonly onAdventureSettled: (report: AdventureOfflineVo) => void
}

type Props = SourceVisitHandlers & {
  api: ApiClient
  character: CharacterVo
  source: SourceTarget
  // 打開它的畫面，返回回到那裡
  visitor: SourceVisitor
  onBack: () => void
}

// 取得方式的那個地方，蓋在打開它的畫面上
export const SourceVisit = ({
  api,
  character,
  source,
  visitor,
  onCharacterChange,
  onMoved,
  onDeploy,
  onAdventureSettled,
  onBack,
}: Props) => {
  switch (source.kind) {
    case "shop":
      return (
        <ShopScreen
          api={api}
          character={character}
          onCharacterChange={onCharacterChange}
          arrival={{ level: source.level, itemId: source.itemId, visitor }}
          onBack={onBack}
        />
      )
    case "honour":
      return (
        <HonourScreen
          api={api}
          onCharacterChange={onCharacterChange}
          arrival={{ exchangeId: source.exchangeId, visitor }}
          onBack={onBack}
          onDeploy={onDeploy}
        />
      )
    case "place":
      return (
        <div className="adventure-screen">
          <AdventureMap
            api={api}
            character={character}
            backLabel={visitor}
            arrival={source}
            onClose={onBack}
            onMoved={onMoved}
            onBattleRestarted={(change) => onCharacterChange(change.character)}
            onAreaStarsChange={() => undefined}
            onAdventureSettled={onAdventureSettled}
          />
        </div>
      )
  }
}
