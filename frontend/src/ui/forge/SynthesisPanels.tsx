import { useState, type ReactNode } from "react"
import type { RecipeMaterial, RecipeVo } from "../../game/forge"
import { forgeListName, type ForgeData } from "../../game/forgePlaces"
import { recipeBookmarks, type RecipeBookmarkId } from "../../game/forgeRecipeRules"
import {
  lowestMakeableLevel,
  recipePage,
  recipeRow,
  recipesInTab,
  refineStoneLevels,
} from "../../game/forgeSynthesis"
import { LevelRow } from "../kit/LevelRow"
import { EmptyList, ListRow, PinnedRow, PlaceholderRows, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { RequirementTag } from "../kit/RequirementTag"
import { SectionHeading } from "../kit/SectionHeading"
import { StatusTag } from "../kit/StatusTag"
import { Tabs } from "../kit/Tabs"
import { SocketedItemPicture } from "../items/SocketedItemPicture"
import { tagsOf } from "../items/tagsOf"

type ListPanelProps = {
  // 讀取中是 null
  data: ForgeData | null
  open: boolean
  onSelect: (recipeId: string) => void
}

export const SynthesisListPanel = ({ data, open, onSelect }: ListPanelProps) => {
  const [tab, setTab] = useState<RecipeBookmarkId>("stone")
  // 選到精鍊石分類時才決定停在哪一級，之後材料變了也不跟著跳
  const [level, setLevel] = useState<number | null>(null)
  if (tab === "refineStone" && level === null && data !== null) setLevel(lowestMakeableLevel(data))
  const title = forgeListName("synthesis")
  const recipes = data === null ? null : recipesInTab(data, tab, level ?? 1)
  return (
    <Panel
      title={title}
      tall
      open={open}
      scrollKey={`${tab}-${level ?? ""}`}
      header={
        <>
          <Tabs
            label={`${title}的分類`}
            tabs={recipeBookmarks}
            selected={tab}
            onSelect={(next) => {
              setTab(next)
              setLevel(null)
            }}
          />
          {tab === "refineStone" && (
            <LevelRow levels={refineStoneLevels} selected={level ?? 1} onSelect={setLevel} />
          )}
        </>
      }
    >
      {data === null || recipes === null ? (
        <PlaceholderRows />
      ) : recipes.length === 0 ? (
        <EmptyList>沒有配方</EmptyList>
      ) : (
        <RowList label="配方">
          {recipes.map((recipe) => (
            <li key={recipe.id}>
              <RecipeListRow recipe={recipe} data={data} onSelect={() => onSelect(recipe.id)} />
            </li>
          ))}
        </RowList>
      )}
    </Panel>
  )
}

type RecipeListRowProps = { recipe: RecipeVo; data: ForgeData; onSelect: () => void }

const RecipeListRow = ({ recipe, data, onSelect }: RecipeListRowProps) => {
  const row = recipeRow(recipe, data)
  return (
    <ListRow
      picture={
        <SocketedItemPicture itemId={recipe.resultItemId} category={recipe.resultCategory} />
      }
      name={row.name}
      status={row.makeable === null ? undefined : <StatusTag>{row.makeable}</StatusTag>}
      side={row.side}
      sideTone={row.low ? "bad" : "good"}
      tags={tagsOf(row.tags)}
      requirements={
        <>
          <span>{row.lockText ?? "材料"}</span>
          {row.materials.map(({ name, amount, short }, index) => (
            <RequirementTag key={index} name={name} value={amount} unmet={short} />
          ))}
        </>
      }
      unavailable={row.lockText !== null}
      onSelect={onSelect}
    />
  )
}

type RecipePageProps = {
  recipe: RecipeVo
  data: ForgeData
  open: boolean
  onSynthesize: () => void
  renderSources: (material: RecipeMaterial) => ReactNode
}

export const RecipePage = ({
  recipe,
  data,
  open,
  onSynthesize,
  renderSources,
}: RecipePageProps) => {
  const page = recipePage(recipe, data)
  return (
    <Panel
      label={page.name}
      tall
      open={open}
      header={
        <PinnedRow
          picture={
            <SocketedItemPicture itemId={recipe.resultItemId} category={recipe.resultCategory} />
          }
          name={page.name}
          side={page.side}
          sideTone={page.low ? "bad" : "good"}
          tags={tagsOf(page.tags)}
          requirements={
            page.requirements.length === 0 ? undefined : (
              <>
                <span>需要</span>
                {page.requirements.map((requirement) => (
                  <RequirementTag key={requirement.name} {...requirement} />
                ))}
              </>
            )
          }
          unmet={page.requirements.some(({ unmet }) => unmet)}
        />
      }
      action={{ label: "合成", ...page.bar, onAction: onSynthesize }}
    >
      <SectionHeading title="材料" />
      <RowList label="材料">
        {page.materials.map(({ material, name, amount, short }, index) => (
          <li key={index}>
            <ListRow
              picture={<SocketedItemPicture itemId={material.itemId} category="Material" />}
              name={name}
              side={amount}
              sideTone={short ? "bad" : "plain"}
            >
              {renderSources(material)}
            </ListRow>
          </li>
        ))}
      </RowList>
    </Panel>
  )
}
