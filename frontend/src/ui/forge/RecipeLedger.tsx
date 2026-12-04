import type { ReactNode } from "react"
import type { CharacterVo } from "../../game/character"
import type { RecipeVo } from "../../game/forge"
import { recipeBookmarks, recipeRow, recipesOf } from "../../game/forgeRecipes"
import type { LedgerInfo } from "../../game/forgeScreen"
import type { InventoryVo } from "../../game/inventory"
import { ItemPicture } from "../bag/BagCell"
import { hintAttributes, useScrollHints } from "../bag/useScrollHints"
import { LedgerPage, type LedgerBookmark } from "./LedgerPage"

type Props = {
  ledger: LedgerInfo
  character: CharacterVo | null
  inventory: InventoryVo | null
  recipes: readonly RecipeVo[] | null
  failed: boolean
  page: number
  // 選中的配方（卡片打開時）
  selected: string | null
  onSelect: (recipeId: string) => void
  onTurn: (page: number) => void
  onClose: () => void
  onRetry: () => void
  renderCard: (recipe: RecipeVo) => ReactNode
}

const bookmarks: LedgerBookmark[] = recipeBookmarks.map((mark) => ({ ...mark, icon: null }))

// 合成帳簿：六個文字書籤；配方一條一列（成品、材料、成功率、可做次數），點了打開配方卡
export const RecipeLedger = ({
  ledger,
  character,
  inventory,
  recipes,
  failed,
  page,
  selected,
  onSelect,
  onTurn,
  onClose,
  onRetry,
  renderCard,
}: Props) => {
  const bookmark = recipeBookmarks[page] ?? recipeBookmarks[0]
  const loaded = character !== null && inventory !== null && recipes !== null
  const rows = loaded
    ? recipesOf(recipes, bookmark.id).map((recipe) => ({
        recipe,
        row: recipeRow(recipe, inventory, character.money),
      }))
    : []
  const picked =
    selected === null ? null : (rows.find(({ recipe }) => recipe.id === selected) ?? null)
  const { ref, hints, onScroll } = useScrollHints<HTMLUListElement>(
    `${bookmark.id}|${rows.length}|${picked === null}`,
  )

  return (
    <LedgerPage
      ledger={ledger}
      character={character}
      bookmarks={loaded ? bookmarks : null}
      failed={failed}
      page={page}
      picking={picked !== null}
      hints={hints}
      onTurn={onTurn}
      onClose={onClose}
      onRetry={onRetry}
      list={
        <ul
          key={bookmark.id}
          ref={ref}
          className="shop-menu__body forge-page__recipes"
          aria-label="配方"
          onScroll={onScroll}
          {...hintAttributes(hints)}
        >
          {rows.map(({ recipe, row }) => {
            const chosen = picked?.recipe.id === recipe.id
            return (
              <li key={recipe.id}>
                <button
                  type="button"
                  className={`forge-recipe${row.dimmed ? " forge-recipe--dimmed" : ""}${chosen ? " forge-recipe--selected" : ""}`}
                  aria-label={row.ariaLabel}
                  aria-pressed={chosen}
                  onClick={() => onSelect(recipe.id)}
                >
                  <span className="forge-recipe__result">
                    <ItemPicture
                      item={{ itemId: recipe.resultItemId, category: recipe.resultCategory }}
                    />
                    {row.quantityLabel !== null && <i>{row.quantityLabel}</i>}
                  </span>
                  <span className="forge-recipe__text">
                    <b>{recipe.resultName}</b>
                    <span className="forge-recipe__materials">
                      {row.materials.map((material, index) => (
                        <span
                          key={index}
                          className={material.short ? "forge-recipe__short" : undefined}
                        >
                          {material.text}
                        </span>
                      ))}
                    </span>
                    {row.lockText !== null && (
                      <em className="forge-recipe__lock">{row.lockText}</em>
                    )}
                  </span>
                  <span className="forge-recipe__side">
                    <em>{row.rate}</em>
                    {row.status !== null && <small>{row.status}</small>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      }
      card={picked === null ? null : renderCard(picked.recipe)}
    />
  )
}
