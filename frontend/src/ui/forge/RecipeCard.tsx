import { useMemo, useState } from "react"
import type { CharacterVo } from "../../game/character"
import type { RecipeVo, SynthesisVo } from "../../game/forge"
import { recipeCard } from "../../game/forgeRecipes"
import { synthesisAgain, synthesisResult, type ForgeResultPopup } from "../../game/forgeResults"
import type { InventoryVo } from "../../game/inventory"
import { ForgeCard } from "./ForgeCard"
import { ForgeResultDialog } from "./ForgeResultDialog"
import type { ForgeAction } from "./forgeAction"
import purse from "../../assets/town/purse.webp"

// 合成後連同重讀的角色一起回來（讀不到是 null）
export type Synthesized = { readonly result: SynthesisVo; readonly character: CharacterVo | null }

type Props = {
  recipe: RecipeVo
  inventory: InventoryVo
  money: number
  synthesize: (recipeId: string, attempts: number) => Promise<Synthesized>
  perform: ForgeAction
  onCharacter: (character: CharacterVo) => void
  onClose: () => void
}

// 配方卡：材料（需要／持有）、次數（−、+、最多）、花費與「合成」印章
export const RecipeCard = ({
  recipe,
  inventory,
  money,
  synthesize,
  perform,
  onCharacter,
  onClose,
}: Props) => {
  const [count, setCount] = useState(1)
  const [popup, setPopup] = useState<ForgeResultPopup | null>(null)
  const card = recipeCard(recipe, inventory, money, count)
  const picture = useMemo(
    () => ({ itemId: recipe.resultItemId, category: recipe.resultCategory }),
    [recipe],
  )
  const canAdd = card.lockText === null && card.count < card.maximum

  const go = async () => {
    if (card.sealDisabled) return
    const attempts = card.count
    const outcome = await perform(
      () => synthesize(recipe.id, attempts),
      (value) => value.result.inventory,
      recipe.resultCategory,
    )
    if (outcome === null) return
    if (outcome.character !== null) onCharacter(outcome.character)
    const { successes, cost } = outcome.result
    setPopup(synthesisResult({ recipe, successes, attempts: outcome.result.attempts, cost }))
  }

  return (
    <>
      <ForgeCard
        label="配方卡"
        picture={picture}
        title={
          recipe.resultQuantity > 1
            ? `${recipe.resultName} ×${recipe.resultQuantity}`
            : recipe.resultName
        }
        subtitle={card.rate}
        onClose={onClose}
        footer={
          <>
            <div className="forge-card__count">
              <span>次數</span>
              <button
                type="button"
                aria-label="減少"
                disabled={card.count <= 1}
                onClick={() => setCount(card.count - 1)}
              >
                −
              </button>
              <b aria-label="次數">{card.count}</b>
              <button
                type="button"
                aria-label="增加"
                disabled={!canAdd}
                onClick={() => setCount(card.count + 1)}
              >
                +
              </button>
              <button
                type="button"
                className="forge-card__most"
                disabled={!canAdd}
                onClick={() => setCount(card.maximum)}
              >
                最多
              </button>
            </div>
            {card.lockText !== null && <p className="forge-card__lock">{card.lockText}</p>}
            <div className="forge-card__actions">
              <div className="forge-card__cost" aria-label="花費">
                <small>最多</small>
                <img src={purse} alt="" aria-hidden="true" />
                <b>{card.cost}</b>
              </div>
              <button
                type="button"
                className="forge-seal"
                disabled={card.sealDisabled}
                onClick={() => void go()}
              >
                <span>合成</span>
              </button>
            </div>
          </>
        }
      >
        <div className="forge-card__stones">
          {card.materials.map((material, index) => (
            <div key={index} className="forge-card__row forge-card__line">
              <span className="forge-card__text">
                <b>{material.name}</b>
                <small>{material.owned}</small>
              </span>
              <em className={material.short ? "forge-card__short" : undefined}>{material.need}</em>
            </div>
          ))}
        </div>
      </ForgeCard>
      {popup !== null && (
        <ForgeResultDialog
          popup={popup}
          again={synthesisAgain(card)}
          onAgain={() => {
            setPopup(null)
            void go()
          }}
          onClose={() => setPopup(null)}
        />
      )}
    </>
  )
}
