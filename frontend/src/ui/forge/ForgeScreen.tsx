import { useEffect, useRef, useState, type CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import { closedBook, nextBook, type BookEvent, type BookState } from "../../game/book"
import type { CharacterVo } from "../../game/character"
import type { RecipeVo } from "../../game/forge"
import {
  ledgerOffset,
  ledgers,
  ledgerScale,
  ledgerTop,
  shelfGesture,
  smithLine,
  turnLedger,
} from "../../game/forgeScreen"
import { formatNumber } from "../../game/format"
import type { InventoryVo } from "../../game/inventory"
import {
  createForgeLedgerBook,
  type LedgerBook,
  type LedgerBookFactory,
} from "../../render/forgeLedgerBook"
import { BackButton } from "../companions/BackButton"
import { useStage } from "../stage/stageContext"
import purse from "../../assets/town/purse.webp"
import smith from "../../assets/forge/smith.webp"
import refineCover from "../../assets/forge/ledger-refine.webp"
import socketCover from "../../assets/forge/ledger-socket.webp"
import synthesisCover from "../../assets/forge/ledger-synthesis.webp"
import "../inn/InnScreen.css"
import "./ForgeScreen.css"

export type { LedgerBookFactory } from "../../render/forgeLedgerBook"

export type ForgeScreenApi = Pick<ApiClient, "getMyCharacter" | "getInventory" | "getRecipes">

type Props = {
  api: ForgeScreenApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 左上「公會前」：回公會前
  onBack: () => void
  // 帳簿的翻書動畫（測試換成不播動畫的版本）
  createLedgerBook?: LedgerBookFactory
}

type ForgeData = {
  readonly character: CharacterVo
  readonly inventory: InventoryVo
  readonly recipes: readonly RecipeVo[]
}
type Load = ForgeData | "failed" | null

const covers = [refineCover, socketCover, synthesisCover]
const position = (offset: number) => (offset < 0 ? "left" : offset > 0 ? "right" : "middle")

const loadAll = async (api: ForgeScreenApi): Promise<ForgeData> => {
  const [character, inventory, recipes] = await Promise.all([
    api.getMyCharacter(),
    api.getInventory(),
    api.getRecipes(),
  ])
  if (character === null) throw new Error("沒有角色")
  return { character, inventory, recipes }
}

// 鐵舖頁（設計板 ForgeFit）：鐵匠與櫃檯上的三本帳簿，中間那本點了翻開成整頁
export const ForgeScreen = ({
  api,
  onCharacterChange,
  onBack,
  createLedgerBook = createForgeLedgerBook,
}: Props) => {
  const stage = useStage()
  const [load, setLoad] = useState<Load>(null)
  const [ledger, setLedger] = useState(0)
  const [book, setBook] = useState<BookState>(closedBook)
  const bookRef = useRef(book)
  const ledgerBookRef = useRef<LedgerBook | null>(null)
  const pixiRef = useRef<HTMLDivElement>(null)
  const heightRef = useRef(stage.height)
  // 帳簿架上按下的位置；滑過之後放開的 click 不算點到書
  const dragStart = useRef<number | null>(null)
  const swiped = useRef(false)
  const data = load !== null && load !== "failed" ? load : null

  useEffect(() => {
    heightRef.current = stage.height
  }, [stage.height])

  useEffect(() => {
    let isCurrent = true
    loadAll(api).then(
      (loaded) => {
        if (!isCurrent) return
        setLoad(loaded)
        onCharacterChange(loaded.character)
      },
      () => {
        if (isCurrent) setLoad("failed")
      },
    )
    return () => {
      isCurrent = false
    }
    // onCharacterChange 每次重繪都是新的函式，只在打開時讀
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api])

  useEffect(() => {
    const host = pixiRef.current
    if (host === null) return
    let isCurrent = true
    let created: LedgerBook | null = null
    createLedgerBook(host, heightRef.current).then(
      (ledgerBook) => {
        if (!isCurrent) {
          ledgerBook?.dispose()
          return
        }
        created = ledgerBook
        ledgerBookRef.current = ledgerBook
      },
      (error: unknown) => console.error("帳簿的翻書動畫起不來", error),
    )
    return () => {
      isCurrent = false
      created?.dispose()
      ledgerBookRef.current = null
    }
  }, [createLedgerBook])

  const update = (next: BookState) => {
    bookRef.current = next
    setBook(next)
  }

  const send = (event: BookEvent, play: (ledgerBook: LedgerBook) => Promise<void>) => {
    const ledgerBook = ledgerBookRef.current
    const current = bookRef.current
    const next = nextBook(current, event, ledgerBook !== null)
    if (next === current) return
    update(next)
    if (ledgerBook === null) return
    play(ledgerBook)
      .catch((error: unknown) => console.error("翻書動畫失敗", error))
      .finally(() => {
        if (bookRef.current === next) update(nextBook(next, { type: "finished" }, true))
      })
  }

  const pick = (index: number) => {
    if (swiped.current || book.phase !== "closed") return
    const offset = ledgerOffset(index, ledger)
    if (offset !== 0) {
      setLedger(turnLedger(ledger, offset))
      return
    }
    send({ type: "open" }, (ledgerBook) => ledgerBook.open(index, heightRef.current))
  }

  const moment = book.phase === "turning" ? "open" : book.phase
  const line = smithLine(ledger, moment)
  const busy = book.phase !== "closed"

  return (
    <div
      className="forge"
      style={
        {
          "--h": `${stage.height}px`,
          "--s": ledgerScale(stage.height),
          "--bt": `${ledgerTop(stage.height)}px`,
        } as CSSProperties
      }
    >
      <div className="forge__hero">
        <img className="forge__smith" src={smith} alt="鐵匠 洛岡" />
      </div>
      <BackButton label="公會前" onClick={onBack} />
      {line !== null && (
        <p className="forge__bubble" data-testid="smith-line">
          {line.replaceAll("／", "\n")}
        </p>
      )}
      <div className="forge__counter" aria-hidden="true" />
      <div className="forge__plank" aria-hidden="true" />
      <div className="forge__money" aria-label="持有金錢">
        <img src={purse} alt="" aria-hidden="true" />
        <b>{data === null ? "" : formatNumber(data.character.money)}</b>
      </div>
      <div
        className={`forge__shelf${busy ? " forge__shelf--busy" : ""}`}
        role="group"
        aria-label="帳簿"
        onPointerDown={(event) => {
          dragStart.current = event.clientX
          swiped.current = false
        }}
        onPointerUp={(event) => {
          if (dragStart.current === null) return
          const gesture = shelfGesture(event.clientX - dragStart.current)
          dragStart.current = null
          if (gesture.kind === "click" || busy) return
          swiped.current = true
          setLedger((current) => turnLedger(current, gesture.delta))
          // 這次放開後的 click 不算點到書
          setTimeout(() => {
            swiped.current = false
          }, 0)
        }}
      >
        {ledgers.map((info, index) => (
          <button
            key={info.id}
            type="button"
            className={`forge__ledger forge__ledger--${position(ledgerOffset(index, ledger))}`}
            style={{ "--cover": `url(${covers[index]})` } as CSSProperties}
            aria-label={info.name}
            onClick={() => pick(index)}
          />
        ))}
      </div>
      <div className="forge__label" data-testid="ledger-name">
        {ledgers[ledger].name}
      </div>
      <div className="forge__dots" aria-hidden="true">
        {ledgers.map((info, index) => (
          <i key={info.id} className={index === ledger ? "forge__dot--on" : undefined} />
        ))}
      </div>
      <div className="forge__pixi" ref={pixiRef} aria-hidden="true" />
    </div>
  )
}
