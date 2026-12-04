import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react"
import { ApiError, type ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import { formatNumber } from "../../game/format"
import type { InventoryItem, InventoryVo } from "../../game/inventory"
import { purchaseFailureText, purchaseNotice, shopOf, shops } from "../../game/shop"
import {
  ShopLeaveMilliseconds,
  ShopNoticeMilliseconds,
  ShopZoomMilliseconds,
} from "../../motion/timings"
import { createShopMenuBook, type MenuBookFactory } from "../../render/shopMenuBook"
import { BackButton } from "../companions/BackButton"
import { useStage } from "../stage/stageContext"
import { Seal } from "../title/Seal"
import { ActionWait } from "../feedback/ActionWait"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { FailurePopup } from "../feedback/FailurePopup"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { hintAttributes, useScrollHints } from "../bag/useScrollHints"
import { preloadImages } from "../stage/preloadImages"
import { shopInteriorImages } from "../stage/screenImages"
import purse from "../../assets/town/purse.webp"
import { shopBackground, shopKeeper } from "./shopImages"
import { ShopInterior } from "./ShopInterior"
import "../inn/InnScreen.css"
import "./ShopScreen.css"
import "./ShopInterior.css"

export type { MenuBookFactory } from "../../render/shopMenuBook"

export type ShopScreenApi = Pick<
  ApiClient,
  "getMyCharacter" | "getInventory" | "getShopGoods" | "buy"
>

type Props = {
  api: ShopScreenApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 店列表左上「市集」：回市集
  onBack: () => void
  // 菜單的翻書動畫（測試換成不播動畫的版本）
  createMenuBook?: MenuBookFactory
}

type ShopData = { readonly character: CharacterVo; readonly inventory: InventoryVo }
type Load = ShopData | "failed" | null

// 點卡片時卡片在舞台上的位置，背景從這裡放大到上半部
type Zoom = {
  readonly level: number
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
}
// 讀過的店不重讀；讀取失敗的店按「再試一次」重讀
type GoodsByLevel = Readonly<Record<number, readonly InventoryItem[] | "failed">>

const loadAll = async (api: ShopScreenApi): Promise<ShopData> => {
  const [character, inventory] = await Promise.all([api.getMyCharacter(), api.getInventory()])
  if (character === null) throw new Error("沒有角色")
  return { character, inventory }
}

const ScrollArrow = ({ direction, testId }: { direction: "up" | "down"; testId: string }) => (
  <div className={`shop__arrow shop__arrow--${direction}`} aria-hidden="true" data-testid={testId}>
    <svg width="12" height="12" viewBox="0 0 24 24">
      <path d="M5 9l7 7 7-7" />
    </svg>
  </div>
)

export const Money = ({ data, className }: { data: ShopData | null; className: string }) => (
  <div className={className} aria-label="持有金錢">
    <img src={purse} alt="" aria-hidden="true" />
    <b>{data === null ? "" : formatNumber(data.character.money)}</b>
  </div>
)

// 商店頁（設計板 ShopFit）：商店街的店列表 → 進店（店長與櫃檯上的菜單）→ 翻開整頁選商品
export const ShopScreen = ({
  api,
  onCharacterChange,
  onBack,
  createMenuBook = createShopMenuBook,
}: Props) => {
  const stage = useStage()
  const [load, setLoad] = useState<Load>(null)
  const [attempt, setAttempt] = useState(0)
  const [zoom, setZoom] = useState<Zoom | null>(null)
  const [entered, setEntered] = useState<number | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [goods, setGoods] = useState<GoodsByLevel>({})
  const requested = useRef(new Set<number>())
  // 進店時列表捲到的位置，回列表時捲回去
  const listScrollTop = useRef(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const data = load !== null && load !== "failed" ? load : null
  const feedback = useActionFeedback()
  const [failure, setFailure] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // 店裡的圖（菜單、櫃檯）打開商店街才載，城鎮只預載店列表
  useEffect(() => {
    void preloadImages(shopInteriorImages())
  }, [])

  useEffect(() => {
    if (notice === null) return
    const timer = window.setTimeout(() => setNotice(null), ShopNoticeMilliseconds)
    return () => window.clearTimeout(timer)
  }, [notice])

  // 錢不夠被拒時錢可能在別處花掉了：重讀角色換成最新的金錢，讀不到就維持原樣
  const reloadCharacter = async () => {
    const character = await api.getMyCharacter().catch(() => null)
    if (character === null) return
    setLoad((current) =>
      current === null || current === "failed" ? current : { ...current, character },
    )
    onCharacterChange(character)
  }

  // 買：等待層收掉後換成新背包、重讀角色（讀不到留舊的）、跳提示；失敗跳失敗彈窗，購買卡留著
  const buy = async (item: InventoryItem, quantity: number): Promise<boolean> => {
    setNotice(null)
    const outcome = await feedback.run(async () => {
      const inventory = await api.buy(item.itemId, quantity)
      const character = await api.getMyCharacter().catch(() => null)
      return { inventory, character }
    })
    if (!outcome.ok) {
      const reasons = outcome.error instanceof ApiError ? outcome.error.reasons : null
      setFailure(purchaseFailureText(reasons, item.category))
      if (reasons?.includes("NOT_ENOUGH_MONEY")) void reloadCharacter()
      return false
    }
    const { inventory, character } = outcome.value
    setLoad((current) =>
      current === null || current === "failed"
        ? current
        : { inventory, character: character ?? current.character },
    )
    if (character !== null) onCharacterChange(character)
    setNotice(purchaseNotice(item.name, quantity))
    return true
  }

  const loadGoods = (level: number) => {
    if (requested.current.has(level)) return
    requested.current.add(level)
    api.getShopGoods(level).then(
      (items) => setGoods((current) => ({ ...current, [level]: items })),
      () => {
        requested.current.delete(level)
        setGoods((current) => ({ ...current, [level]: "failed" }))
      },
    )
  }

  const retryGoods = (level: number) => {
    setGoods((current) =>
      Object.fromEntries(Object.entries(current).filter(([key]) => Number(key) !== level)),
    )
    loadGoods(level)
  }

  const enter = (level: number, event: MouseEvent<HTMLButtonElement>) => {
    if (zoom !== null || entered !== null) return
    loadGoods(level)
    listScrollTop.current = listRef.current?.scrollTop ?? 0
    const card = event.currentTarget.getBoundingClientRect()
    const root = rootRef.current?.getBoundingClientRect() ?? card
    const scale = stage.scale || 1
    setZoom({
      level,
      x: (card.left - root.left) / scale,
      y: (card.top - root.top) / scale,
      w: card.width / scale,
      h: card.height / scale,
    })
  }

  useEffect(() => {
    if (zoom === null) return
    const timer = window.setTimeout(() => {
      setEntered(zoom.level)
      setZoom(null)
    }, ShopZoomMilliseconds)
    return () => window.clearTimeout(timer)
  }, [zoom])

  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(() => {
      setEntered(null)
      setLeaving(false)
    }, ShopLeaveMilliseconds)
    return () => window.clearTimeout(timer)
  }, [leaving])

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

  const {
    ref: listRef,
    hints,
    onScroll,
    scrollTo,
  } = useScrollHints<HTMLUListElement>(`${stage.height}|${load === "failed" ? "failed" : "list"}`)

  useLayoutEffect(() => {
    if (entered === null) scrollTo(listScrollTop.current)
  }, [entered, scrollTo])

  if (entered !== null) {
    const shop = shopOf(entered)
    return (
      <div className="shop" ref={rootRef} style={{ "--h": `${stage.height}px` } as CSSProperties}>
        <ShopInterior
          shop={shop}
          character={data?.character ?? null}
          inventory={data?.inventory ?? null}
          goods={goods[entered] ?? null}
          leaving={leaving}
          createMenuBook={createMenuBook}
          onRetryGoods={() => retryGoods(entered)}
          onBuy={buy}
          onBack={() => setLeaving(true)}
        />
        {load === null && <LoadingStatus />}
        {notice !== null && (
          <div className="shop__notice" role="status">
            {notice}
          </div>
        )}
        <ActionWait feedback={feedback} />
        {failure !== null && <FailurePopup text={failure} onClose={() => setFailure(null)} />}
      </div>
    )
  }

  return (
    <div
      className={`shop${zoom === null ? "" : " shop--zooming"}`}
      ref={rootRef}
      style={{ "--h": `${stage.height}px` } as CSSProperties}
    >
      <Money data={data} className="shop__money" />
      {load === null && <LoadingStatus />}
      <BackButton label="市集" onClick={onBack} />
      <h2 className="shop__title">
        <i />
        <span>商店街</span>
        <i />
      </h2>
      {load === "failed" ? (
        <div className="shop__failed" role="alert">
          <p>商店街的資料讀不到。</p>
          <Seal
            className="shop__retry"
            label="再試一次"
            onClick={() => {
              setLoad(null)
              setAttempt((count) => count + 1)
            }}
          />
        </div>
      ) : (
        <>
          <ul
            ref={listRef}
            className="shop__list"
            aria-label="商店"
            onScroll={onScroll}
            {...hintAttributes(hints)}
          >
            {shops.map((shop) => (
              <li key={shop.level}>
                <button
                  type="button"
                  className="shop__card"
                  aria-label={`Lv ${shop.level} ${shop.name}`}
                  style={{ "--bg": `url(${shopBackground(shop.level)})` } as CSSProperties}
                  onClick={(event) => enter(shop.level, event)}
                >
                  <span className="shop__card-background" aria-hidden="true" />
                  <span className="shop__card-keeper" aria-hidden="true">
                    <img src={shopKeeper(shop.level)} alt="" />
                  </span>
                  <span className="shop__card-text">
                    <span className="shop__level">Lv {shop.level}</span>
                    <span className="shop__card-name">{shop.name}</span>
                    <span className="shop__card-keeper-name">{shop.keeper}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {hints.top && <ScrollArrow direction="up" testId="shops-up" />}
          {hints.bottom && <ScrollArrow direction="down" testId="shops-down" />}
        </>
      )}
      {zoom !== null && (
        <div
          className="shop__zoom"
          aria-hidden="true"
          style={
            {
              "--bg": `url(${shopBackground(zoom.level)})`,
              "--x": `${zoom.x}px`,
              "--y": `${zoom.y}px`,
              "--w": `${zoom.w}px`,
              "--zh": `${zoom.h}px`,
            } as CSSProperties
          }
        />
      )}
    </div>
  )
}
