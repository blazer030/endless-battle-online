import { useState } from "react"
import type { CharacterVo } from "../../game/character"
import type { RecipeVo, SynthesisVo } from "../../game/forge"
import { recipeCard, resultDetails } from "../../game/forgeRecipes"
import { synthesisAgain, synthesisResult, type ForgeResultPopup } from "../../game/forgeResults"
import type { InventoryVo } from "../../game/inventory"
import type { SourceTarget } from "../../game/itemSources"
import { ContentImage } from "../ContentImage"
import { categoryPlaceholders } from "../itemPlaceholders"
import { ForgeCard } from "./ForgeCard"
import { ForgeResultDialog } from "./ForgeResultDialog"
import type { ForgeAction } from "./forgeAction"
import { SourceList } from "./SourceList"
import purse from "../../assets/town/purse.webp"

// 合成後連同重讀的角色一起回來（讀不到是 null）
export type Synthesized = { readonly result: SynthesisVo; readonly character: CharacterVo | null }

type Props = {
  recipe: RecipeVo
  inventory: InventoryVo
  money: number
  count: number
  onCount: (count: number) => void
  synthesize: (recipeId: string, attempts: number) => Promise<Synthesized>
  perform: ForgeAction
  onCharacter: (character: CharacterVo) => void
  // 材料的「配方」：換成那一條的卡片
  onRecipe: (recipeId: string) => void
  onOpenSource: (target: SourceTarget) => void
  // 從別張配方卡開過來時才有「上一張」
  onPrevious: (() => void) | null
  onClose: () => void
}

// 配方卡：成品能力、材料（持有/需要與取得方式）、次數（−、+、最多）、花費與「合成」印章
export const RecipeCard = ({
  recipe,
  inventory,
  money,
  count,
  onCount,
  synthesize,
  perform,
  onCharacter,
  onRecipe,
  onOpenSource,
  onPrevious,
  onClose,
}: Props) => {
  const [popup, setPopup] = useState<ForgeResultPopup | null>(null)
  const card = recipeCard(recipe, inventory, money, count)
  const details = resultDetails(recipe)
  const picture = { itemId: recipe.resultItemId, category: recipe.resultCategory }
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
        onPrevious={onPrevious}
        onClose={onClose}
        footer={
          <>
            {card.lockText !== null && <p className="forge-card__lock">{card.lockText}</p>}
            <div className="forge-card__order">
              <div>
                <div className="forge-card__count">
                  <span>次數</span>
                  <button
                    type="button"
                    aria-label="減少"
                    disabled={card.count <= 1}
                    onClick={() => onCount(card.count - 1)}
                  >
                    −
                  </button>
                  <b aria-label="次數">{card.count}</b>
                  <button
                    type="button"
                    aria-label="增加"
                    disabled={!canAdd}
                    onClick={() => onCount(card.count + 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="forge-card__most"
                    disabled={!canAdd}
                    onClick={() => onCount(card.maximum)}
                  >
                    最多
                  </button>
                </div>
                <div className="forge-card__cost" aria-label="花費">
                  <small>花費</small>
                  <img src={purse} alt="" aria-hidden="true" />
                  <b>{card.cost}</b>
                </div>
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
        {details !== null && (
          <div className="forge-card__result" role="group" aria-label="成品能力">
            {details.stats.length > 0 && (
              <p className="forge-card__stats">
                {details.stats.map(({ label, value }) => (
                  <span key={label}>
                    {label}
                    <b>{value}</b>
                  </span>
                ))}
              </p>
            )}
            {details.effect !== null && (
              <div className="forge-card__pair">
                <span>{details.effect.label}</span>
                <b>{details.effect.text}</b>
              </div>
            )}
            {details.equipment.length > 0 && (
              <p className="forge-card__requirements">
                {details.equipment.map((text) => (
                  <span key={text}>{text}</span>
                ))}
              </p>
            )}
          </div>
        )}
        <div className="forge-card__stones">
          {card.materials.map((material, index) => (
            <div key={index} className="forge-card__material">
              <span className="forge-card__icon" aria-hidden="true">
                <ContentImage
                  category="items"
                  assetKey={material.itemId}
                  alt=""
                  placeholder={categoryPlaceholders.Material}
                />
              </span>
              <div className="forge-card__text">
                <b>{material.name}</b>
                <SourceList
                  itemId={material.itemId}
                  name={material.name}
                  sources={material.sources}
                  onOpen={onOpenSource}
                  onRecipe={onRecipe}
                />
              </div>
              <em className={material.short ? "forge-card__short" : undefined}>{material.count}</em>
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
