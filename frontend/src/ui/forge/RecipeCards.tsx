import { useState } from "react"
import type { CharacterVo } from "../../game/character"
import type { RecipeVo } from "../../game/forge"
import type { SourceTarget } from "../../game/itemSources"
import type { InventoryVo } from "../../game/inventory"
import type { ForgeAction } from "./forgeAction"
import { RecipeCard, type Synthesized } from "./RecipeCard"

type Props = {
  // 清單上點的那一條
  recipe: RecipeVo
  recipes: readonly RecipeVo[]
  inventory: InventoryVo
  money: number
  synthesize: (recipeId: string, attempts: number) => Promise<Synthesized>
  perform: ForgeAction
  onCharacter: (character: CharacterVo) => void
  onOpenSource: (target: SourceTarget) => void
  onClose: () => void
}

type OpenedRecipe = { readonly recipe: RecipeVo; readonly count: number }

// 從清單打開的配方卡，以及經由材料的「配方」一路開下去的那幾張；每張記得自己的次數
export const RecipeCards = ({ recipe, recipes, ...rest }: Props) => {
  const [opened, setOpened] = useState<readonly OpenedRecipe[]>([{ recipe, count: 1 }])
  const depth = opened.length - 1
  const current = opened[depth]

  const follow = (recipeId: string) => {
    const next = recipes.find((candidate) => candidate.id === recipeId)
    if (next !== undefined) setOpened([...opened, { recipe: next, count: 1 }])
  }

  return (
    <RecipeCard
      key={depth}
      {...rest}
      recipe={current.recipe}
      count={current.count}
      onCount={(count) => setOpened([...opened.slice(0, depth), { ...current, count }])}
      onRecipe={follow}
      onPrevious={depth === 0 ? null : () => setOpened(opened.slice(0, depth))}
    />
  )
}
