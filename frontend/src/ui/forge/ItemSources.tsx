import { useState } from "react"
import type { ItemSources as Sources } from "../../game/forge"
import {
  sourceLines,
  type SourceAction,
  type SourceEntry,
  type SourceTarget,
} from "../../game/itemSources"
import { flatFaces, plainButton, sans } from "../kit/classes"

type Props = {
  itemId: string
  name: string
  sources: Sources
  onOpen: (target: SourceTarget) => void
  onRecipe: (recipeId: string) => void
}

// 材料與精鍊石的取得方式，一種一行；看起來 28 高的小鈕，可按範圍 36
export const ItemSources = ({ itemId, name, sources, onOpen, onRecipe }: Props) => {
  const [expanded, setExpanded] = useState(false)
  const lines = sourceLines(itemId, sources, expanded)

  const go = (target: SourceAction) => {
    if (target.kind === "expand") setExpanded(true)
    else if (target.kind === "recipe") onRecipe(target.recipeId)
    else onOpen(target)
  }
  const entry = ({ text, level, after, target }: SourceEntry, index: number) => (
    <span key={index} className="contents">
      {target === null ? (
        <span>{text}</span>
      ) : (
        <button
          type="button"
          className={`${plainButton} relative h-[28px] rounded-[6px] px-[10px] ${sans} text-[13px] leading-none font-medium transition-colors duration-100 after:absolute after:inset-x-0 after:-inset-y-[4px] ${flatFaces.plain}`}
          onClick={() => go(target)}
        >
          {text}
          {level !== undefined && (
            <>
              {" "}
              <small className="ml-[2px] text-[12px] text-secondary-200">{level}</small>
            </>
          )}
        </button>
      )}
      {after !== undefined && <span>{after}</span>}
    </span>
  )

  return (
    <div
      className={`${sans} text-[12px] text-secondary-200 tabular-nums`}
      role="group"
      aria-label={`${name}的取得方式`}
    >
      {lines.length === 0 && <p className="m-0 mt-[6px]">目前沒有取得方式</p>}
      {lines.map(({ label, entries }) => (
        <div key={label} className="mt-[6px] flex flex-wrap items-center gap-[6px]">
          <span>{label}</span>
          {entries.map(entry)}
        </div>
      ))}
    </div>
  )
}
