import type { CSSProperties, ReactNode } from "react"
import type { CharacterVo } from "../../game/character"
import { formatNumber } from "../../game/format"
import type { LedgerInfo } from "../../game/forgeScreen"
import { Seal } from "../title/Seal"
import purse from "../../assets/town/purse.webp"
import bookmarkWarrior from "../../assets/title/bookmark-warrior.webp"
import bookmarkThief from "../../assets/title/bookmark-thief.webp"
import bookmarkSorcerer from "../../assets/title/bookmark-sorcerer.webp"
import bookmarkBard from "../../assets/title/bookmark-bard.webp"

// 書籤輪流用四色緞帶
const ribbons = [bookmarkWarrior, bookmarkThief, bookmarkSorcerer, bookmarkBard]

export type LedgerBookmark = {
  readonly id: string
  readonly label: string
  // 有圖示的畫圖示，沒有的寫字（全部、魔石…）
  readonly icon: string | null
}

const SkeletonRows = 6

export type ScrollHints = { readonly top: boolean; readonly bottom: boolean }

export const LedgerScrollArrow = ({
  direction,
  testId,
  className = "",
}: {
  direction: "up" | "down"
  testId: string
  className?: string
}) => (
  <div
    className={`shop__arrow shop-menu__arrow shop-menu__arrow--${direction} ${className}`}
    aria-hidden="true"
    data-testid={testId}
  >
    <svg width="12" height="12" viewBox="0 0 24 24">
      <path d="M5 9l7 7 7-7" />
    </svg>
  </div>
)

type Props = {
  ledger: LedgerInfo
  character: CharacterVo | null
  // null＝讀取中；書籤只在讀完時出現
  bookmarks: readonly LedgerBookmark[] | null
  failed: boolean
  // 正在顯示的書籤（翻頁時已經是目標頁）
  page: number
  // 有卡片打開時清單淡出
  picking: boolean
  hints: ScrollHints
  onTurn: (page: number) => void
  onClose: () => void
  onRetry: () => void
  // 書頁清單（讀完才有）；ref、onScroll 由呼叫端接到捲動的元素上
  list: ReactNode
  card: ReactNode
}

// 翻開的帳簿整頁：上緣書籤、書名與金錢、清單、右下皮扣帶闔上；讀取中 6 列空白，讀取失敗一句話加「再試一次」
export const LedgerPage = ({
  ledger,
  character,
  bookmarks,
  failed,
  page,
  picking,
  hints,
  onTurn,
  onClose,
  onRetry,
  list,
  card,
}: Props) => (
  <section
    className={`shop-menu forge-page${picking ? " shop-menu--picking" : ""}`}
    aria-label={ledger.name}
  >
    {bookmarks !== null && !failed && (
      <div
        className={`shop-menu__marks${bookmarks.length < 5 ? " shop-menu__marks--few" : ""}`}
        role="tablist"
        aria-label="分類"
      >
        {bookmarks.map((bookmark, index) => (
          <button
            key={bookmark.id}
            type="button"
            role="tab"
            className={`shop-menu__mark${bookmark.icon === null ? " forge-page__mark--text" : ""}`}
            aria-selected={index === page}
            aria-label={bookmark.label}
            style={
              {
                "--m": `url(${ribbons[index % ribbons.length]})`,
                ...(bookmark.icon === null ? {} : { "--ic": `url(${bookmark.icon})` }),
              } as CSSProperties
            }
            onClick={() => onTurn(index)}
          >
            {bookmark.icon === null && <span>{bookmark.label}</span>}
          </button>
        ))}
      </div>
    )}
    <div className="shop-menu__header">
      <h3>{ledger.name}</h3>
      <span className="shop-menu__money" aria-label="持有金錢">
        <img src={purse} alt="" aria-hidden="true" />
        <b>{character === null ? "" : formatNumber(character.money)}</b>
      </span>
    </div>
    {failed ? (
      <div className="shop__failed shop-menu__failed" role="alert">
        <p>鐵舖的資料讀不到。</p>
        <Seal className="shop__retry" label="再試一次" onClick={onRetry} />
      </div>
    ) : bookmarks === null ? (
      <div className="shop-menu__body" aria-hidden="true">
        {Array.from({ length: SkeletonRows }, (_, index) => (
          <i key={index} className="shop-menu__skeleton" data-testid="ledger-skeleton">
            <b />
            <span>
              <em />
              <em />
            </span>
          </i>
        ))}
      </div>
    ) : (
      <>
        {list}
        {hints.top && <LedgerScrollArrow direction="up" testId="ledger-up" />}
        {hints.bottom && <LedgerScrollArrow direction="down" testId="ledger-down" />}
      </>
    )}
    <button type="button" className="shop-menu__strap" aria-label="闔上帳簿" onClick={onClose} />
    {card}
  </section>
)
