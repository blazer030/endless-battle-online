import { useEffect, useRef, useState, type CSSProperties } from "react"
import { ApiError, type ApiClient } from "../../api/client"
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
import { forgeFailureText } from "../../game/forgeResults"
import type { InventoryVo } from "../../game/inventory"
import {
  createForgeLedgerBook,
  type LedgerBook,
  type LedgerBookFactory,
} from "../../render/forgeLedgerBook"
import { BackButton } from "../companions/BackButton"
import { ActionWait } from "../feedback/ActionWait"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { FailurePopup } from "../feedback/FailurePopup"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { useStage } from "../stage/stageContext"
import purse from "../../assets/town/purse.webp"
import smith from "../../assets/forge/smith.webp"
import refineCover from "../../assets/forge/ledger-refine.webp"
import socketCover from "../../assets/forge/ledger-socket.webp"
import synthesisCover from "../../assets/forge/ledger-synthesis.webp"
import { EquipmentLedger } from "./EquipmentLedger"
import type { ForgeAction } from "./forgeAction"
import { MergeCard } from "./MergeCard"
import { RecipeCard, type Synthesized } from "./RecipeCard"
import { RecipeLedger } from "./RecipeLedger"
import { RefineCard } from "./RefineCard"
import { CellHoles, SocketCard } from "./SocketCard"
import "../inn/InnScreen.css"
import "../shop/ShopScreen.css"
import "../shop/ShopInterior.css"
import "./ForgeScreen.css"
import "./ForgePage.css"

export type { LedgerBookFactory } from "../../render/forgeLedgerBook"

export type ForgeScreenApi = Pick<
  ApiClient,
  | "getMyCharacter"
  | "getInventory"
  | "getRecipes"
  | "refine"
  | "socket"
  | "unsocket"
  | "drill"
  | "synthesize"
  | "mergeStones"
  | "mergeCrossStones"
>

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
  const [attempt, setAttempt] = useState(0)
  // 帳簿裡選中的那件（卡片打開）；換書籤、闔書時收起
  const [selected, setSelected] = useState<number | null>(null)
  const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null)
  const [selectedStone, setSelectedStone] = useState<number | null>(null)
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
  const feedback = useActionFeedback()
  const [failure, setFailure] = useState<string | null>(null)

  // 等待層收掉後：成功換成回傳的背包，失敗跳失敗彈窗（卡片照舊）
  const perform: ForgeAction = async (send, inventoryOf, bagCategory) => {
    const outcome = await feedback.run(send)
    if (!outcome.ok) {
      const reasons = outcome.error instanceof ApiError ? outcome.error.reasons : null
      setFailure(forgeFailureText(reasons, bagCategory))
      if (reasons?.includes("NOT_ENOUGH_MONEY")) void reloadCharacter(api, changeCharacter)
      return null
    }
    const inventory = inventoryOf(outcome.value)
    setLoad((current) =>
      current === null || current === "failed" ? current : { ...current, inventory },
    )
    return outcome.value
  }

  // 合成會花錢：送出後重讀角色（讀不到留舊的）
  const synthesize = async (recipeId: string, attempts: number): Promise<Synthesized> => {
    const result = await api.synthesize(recipeId, attempts)
    const character = await api.getMyCharacter().catch(() => null)
    return { result, character }
  }

  // 拆的是身上的裝備時，後端可能把目前 HP 壓到新上限：成功後重讀角色（讀不到留舊的）
  const unsocketWorn = async (inventoryId: number, hole: number) => {
    const result = await api.unsocket(inventoryId, hole)
    void reloadCharacter(api, changeCharacter)
    return result
  }

  const changeCharacter = (character: CharacterVo) => {
    setLoad((current) =>
      current === null || current === "failed" ? current : { ...current, character },
    )
    onCharacterChange(character)
  }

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
    // onCharacterChange 每次重繪都是新的函式，只在打開與重試時讀
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, attempt])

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

  const turn = (target: number) => {
    setSelected(null)
    setSelectedRecipe(null)
    setSelectedStone(null)
    send({ type: "turn", page: target }, (ledgerBook) => ledgerBook.turn())
  }

  const closeBook = () => {
    setSelected(null)
    setSelectedRecipe(null)
    setSelectedStone(null)
    send({ type: "close" }, (ledgerBook) => ledgerBook.close(ledger, heightRef.current))
  }

  const retry = () => {
    setLoad(null)
    setAttempt((count) => count + 1)
  }

  const page = book.phase === "turning" ? book.target : book.page
  const pageShown = book.phase === "open" || book.phase === "turning"
  const info = ledgers[ledger]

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
      <BackButton label="公會前" disabled={busy} onClick={onBack} />
      {line !== null && load !== "failed" && (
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
      {pageShown &&
        (info.id === "synthesis" ? (
          <RecipeLedger
            ledger={info}
            character={data?.character ?? null}
            inventory={data?.inventory ?? null}
            recipes={data?.recipes ?? null}
            page={page}
            selected={selectedRecipe}
            onSelect={(recipeId) =>
              setSelectedRecipe((current) => (current === recipeId ? null : recipeId))
            }
            onTurn={turn}
            onClose={closeBook}
            renderCard={(recipe) =>
              data === null ? null : (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  inventory={data.inventory}
                  money={data.character.money}
                  synthesize={synthesize}
                  perform={perform}
                  onCharacter={changeCharacter}
                  onClose={() => setSelectedRecipe(null)}
                />
              )
            }
            selectedStone={selectedStone}
            onSelectStone={(inventoryId) =>
              setSelectedStone((current) => (current === inventoryId ? null : inventoryId))
            }
            renderStoneCard={(inventoryId) =>
              data === null ? null : (
                <MergeCard
                  key={inventoryId}
                  stoneId={inventoryId}
                  inventory={data.inventory}
                  mergeStones={api.mergeStones}
                  mergeCrossStones={api.mergeCrossStones}
                  perform={perform}
                  onClose={() => setSelectedStone(null)}
                />
              )
            }
          />
        ) : (
          <EquipmentLedger
            ledger={{ ...info, id: info.id }}
            character={data?.character ?? null}
            inventory={data?.inventory ?? null}
            page={page}
            selected={selected}
            onSelect={(inventoryId) =>
              setSelected((current) => (current === inventoryId ? null : inventoryId))
            }
            onTurn={turn}
            onClose={closeBook}
            renderCard={(item) => {
              if (data === null) return null
              const worn = data.inventory.equipment.some(
                (entry) => entry.item.inventoryId === item.inventoryId,
              )
              return info.id === "refine" ? (
                <RefineCard
                  key={item.inventoryId}
                  item={item}
                  inventory={data.inventory}
                  worn={worn}
                  refine={api.refine}
                  perform={perform}
                  onClose={() => setSelected(null)}
                />
              ) : (
                <SocketCard
                  key={item.inventoryId}
                  item={item}
                  inventory={data.inventory}
                  worn={worn}
                  socket={api.socket}
                  unsocket={worn ? unsocketWorn : api.unsocket}
                  drill={api.drill}
                  perform={perform}
                  onClose={() => setSelected(null)}
                />
              )
            }}
            renderHoles={(item) => <CellHoles item={item} />}
          />
        ))}
      {data === null && <LoadingStatus />}
      {load === "failed" && <LoadFailurePopup leave="town" onRetry={retry} onLeave={onBack} />}
      <ActionWait feedback={feedback} />
      {failure !== null && <FailurePopup text={failure} onClose={() => setFailure(null)} />}
    </div>
  )
}
