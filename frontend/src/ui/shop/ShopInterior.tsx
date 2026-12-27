import { useEffect, useRef, useState, type CSSProperties } from "react"
import type { CharacterVo } from "../../game/character"
import { bookLine, closedBook, nextBook, type BookEvent, type BookState } from "../../game/book"
import { formatNumber } from "../../game/format"
import type { InventoryItem, InventoryVo } from "../../game/inventory"
import { bookmarkCategories, type ShopInfo } from "../../game/shop"
import { menuLinesOf } from "../../game/shopMenu"
import type { MenuBook, MenuBookFactory } from "../../render/shopMenuBook"
import { BackButton } from "../companions/BackButton"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { useStage } from "../stage/stageContext"
import purse from "../../assets/town/purse.webp"
import { MenuPage, type Goods } from "./MenuPage"
import { shopBackground, shopKeeper } from "./shopImages"
import { bubbleStyle, keeperStyle } from "./shopLayout"

type Props = {
  shop: ShopInfo
  character: CharacterVo | null
  // 角色與背包還沒讀好（讀不到時也是，外層的讀取失敗彈窗蓋在上面）
  loading: boolean
  // 角色與背包讀不到（外層的讀取失敗彈窗蓋在上面，店長不說話）
  loadFailed: boolean
  inventory: InventoryVo | null
  goods: Goods
  leaving: boolean
  createMenuBook: MenuBookFactory
  onRetryGoods: () => void
  onBuy: (item: InventoryItem, quantity: number) => Promise<boolean>
  // 從鐵舖為了這件來的：一打開菜單就翻在它那頁、購買卡開著，返回鍵是「鐵舖」
  arrivalItemId: string | null
  onBack: () => void
}

// 封面名牌的字色從 theme.css 讀（翻書貼圖是 canvas 畫的）
const menuInk = (element: HTMLElement) =>
  getComputedStyle(element).getPropertyValue("--shop-menu-ink").trim()

// 店內：上半部店長與對話框、櫃檯與金錢紙籤，櫃檯上的菜單點了翻開成整頁
export const ShopInterior = ({
  shop,
  character,
  loading,
  loadFailed,
  inventory,
  goods,
  leaving,
  createMenuBook,
  onRetryGoods,
  onBuy,
  arrivalItemId,
  onBack,
}: Props) => {
  const stage = useStage()
  const fromForge = arrivalItemId !== null
  const [book, setBook] = useState<BookState>(fromForge ? { phase: "open", page: 0 } : closedBook)
  // 還停在要買的那件那頁；翻過頁、闔上過就照一般的菜單
  const [atArrival, setAtArrival] = useState(fromForge)
  const bookRef = useRef(book)
  const menuBookRef = useRef<MenuBook | null>(null)
  const pixiRef = useRef<HTMLDivElement>(null)
  const heightRef = useRef(stage.height)
  useEffect(() => {
    heightRef.current = stage.height
  }, [stage.height])

  useEffect(() => {
    const host = pixiRef.current
    if (host === null) return
    let isCurrent = true
    let created: MenuBook | null = null
    createMenuBook(host, heightRef.current, shop, menuInk(host)).then(
      (menuBook) => {
        if (!isCurrent) {
          menuBook?.dispose()
          return
        }
        created = menuBook
        menuBookRef.current = menuBook
      },
      (error: unknown) => console.error("菜單的翻書動畫起不來", error),
    )
    return () => {
      isCurrent = false
      created?.dispose()
      menuBookRef.current = null
    }
  }, [createMenuBook, shop])

  const update = (next: BookState) => {
    bookRef.current = next
    setBook(next)
  }

  const send = (event: BookEvent, play: (menuBook: MenuBook) => Promise<void>) => {
    // 正在離店淡出：不再開書
    if (leaving) return
    const menuBook = menuBookRef.current
    const current = bookRef.current
    const next = nextBook(current, event, menuBook !== null)
    if (next === current) return
    update(next)
    if (menuBook === null) return
    play(menuBook)
      .catch((error: unknown) => console.error("翻書動畫失敗", error))
      .finally(() => {
        if (bookRef.current === next) update(nextBook(next, { type: "finished" }, true))
      })
  }

  const categories = goods === null || goods === "failed" ? [] : bookmarkCategories(goods)
  const line = bookLine(book, { greeting: shop.greeting, ...menuLinesOf(shop.level) })
  const arrivalCategory =
    goods === null || goods === "failed" || !atArrival
      ? undefined
      : goods.find((item) => item.itemId === arrivalItemId)?.category
  const page =
    arrivalCategory !== undefined
      ? categories.indexOf(arrivalCategory)
      : book.phase === "turning"
        ? book.target
        : book.page
  const pageShown = book.phase === "open" || book.phase === "turning"
  // 離開要買的那頁前，先讓書的狀態停在畫面上的那一頁
  const leaveArrival = () => {
    if (!atArrival) return
    update({ phase: "open", page })
    setAtArrival(false)
  }
  const money = character === null ? "" : formatNumber(character.money)

  return (
    <div
      className={`shop-interior${fromForge && pageShown ? " shop-interior--forge-page" : ""}${leaving ? " shop-interior--leaving" : ""}`}
    >
      <div
        className="shop-interior__hero"
        style={{ "--bg": `url(${shopBackground(shop.level)})` } as CSSProperties}
      >
        <img
          className="shop-interior__keeper"
          src={shopKeeper(shop.level)}
          alt={shop.keeper}
          style={keeperStyle(shop.level)}
        />
      </div>
      <BackButton
        label={fromForge ? "鐵舖" : "商店街"}
        disabled={!fromForge && book.phase !== "closed"}
        onClick={() => {
          if (fromForge || bookRef.current.phase === "closed") onBack()
        }}
      />
      {line !== null && !loadFailed && goods !== "failed" && (
        <p className="shop-interior__bubble" style={bubbleStyle(shop.level)}>
          {line}
        </p>
      )}
      <div className="shop-interior__desk">
        <div className="shop-interior__counter" aria-hidden="true" />
        <div className="shop-interior__plank" aria-hidden="true" />
        <div className="shop-interior__money" aria-label="持有金錢">
          <img src={purse} alt="" aria-hidden="true" />
          <b>{money}</b>
        </div>
        <button
          type="button"
          className={`shop-interior__menu${book.phase === "closed" ? "" : " shop-interior__menu--away"}`}
          aria-label={`${shop.name} 的菜單`}
          onClick={() => send({ type: "open" }, (menuBook) => menuBook.open(heightRef.current))}
        >
          <span>Lv {shop.level}</span>
          <b>{shop.name}</b>
        </button>
      </div>
      <div className="shop-interior__pixi" ref={pixiRef} aria-hidden="true" />
      {pageShown && (
        <MenuPage
          shop={shop}
          character={character}
          inventory={inventory}
          goods={goods}
          categories={categories}
          page={page}
          arrivalItemId={atArrival ? arrivalItemId : null}
          onTurn={(target) => {
            if (target === page) return
            leaveArrival()
            send({ type: "turn", page: target }, (menuBook) => menuBook.turn())
          }}
          onClose={() => {
            leaveArrival()
            send({ type: "close" }, (menuBook) => menuBook.close(heightRef.current))
          }}
          onBuy={onBuy}
        />
      )}
      {/* 菜單翻開、商品還在讀或讀不到時，菜單頁自己會說讀取中 */}
      {loading && !(pageShown && (goods === null || goods === "failed")) && <LoadingStatus />}
      {/* 角色與背包也讀不到時只留外層的彈窗，整頁重讀好了才換這個 */}
      {goods === "failed" && !loadFailed && !leaving && (
        <LoadFailurePopup leave="close" onRetry={onRetryGoods} onLeave={onBack} />
      )}
    </div>
  )
}
