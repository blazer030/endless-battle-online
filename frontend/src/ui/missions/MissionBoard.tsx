import { useRef, type CSSProperties } from "react"
import {
  completedRegular,
  dailyNotes,
  displayTitle,
  kindLabel,
  pageCounts,
  regularNotes,
  type BoardNote,
  type BoardPage,
  type MissionBoardVo,
} from "../../game/missions"
import { formatNumber } from "../../game/format"

type Props = {
  // null＝讀取中（讀取失敗時也維持這個樣子，讀取失敗彈窗蓋在上面）
  board: MissionBoardVo | null
  page: BoardPage
  level: number
  onPage: (page: BoardPage) => void
  onPick: (missionId: string) => void
  onPile: () => void
}

const pageNames: Record<BoardPage, string> = { daily: "每日委託", regular: "一般委託" }
const pages: BoardPage[] = ["daily", "regular"]

// 單子輪流微微傾斜（照設計稿）
const tilts = [-2.5, 1.8, -1.2, 2.6, -1.8, 1.2]
const tilt = (index: number) => ({ "--r": `${tilts[index % tilts.length]}deg` }) as CSSProperties

// 空板只剩幾根圖釘
const pins = [
  { left: "16%", top: "14%" },
  { left: "58%", top: "8%" },
  { left: "80%", top: "46%" },
  { left: "30%", top: "62%" },
  { left: "66%", top: "84%" },
]

const SwipeDistance = 40

// 佈告欄：上緣兩張標題紙換頁（目前頁在前）、左右滑也能換；每日頁 3×3、一般頁在軟木裡捲動
export const MissionBoard = ({ board, page, level, onPage, onPick, onPile }: Props) => {
  const start = useRef<number | null>(null)
  const swiped = useRef(false)
  const notes: BoardNote[] =
    board === null
      ? []
      : page === "daily"
        ? dailyNotes(board)
        : regularNotes(board).map((mission) => ({ mission, done: false }))
  const counts = board === null ? null : pageCounts(board)
  const pile = board === null || page !== "regular" ? [] : completedRegular(board)
  const locked =
    board !== null &&
    page === "daily" &&
    notes.length === 0 &&
    board.firstDailyLevel !== null &&
    level < board.firstDailyLevel

  const go = (next: number) => {
    const target = pages[next]
    if (target !== undefined && target !== page) onPage(target)
  }

  return (
    <section
      className="missions-board"
      aria-label="佈告欄"
      onPointerDown={(event) => {
        start.current = event.clientX
        swiped.current = false
      }}
      onPointerUp={(event) => {
        if (start.current === null) return
        const distance = event.clientX - start.current
        start.current = null
        if (Math.abs(distance) <= SwipeDistance) return
        swiped.current = true
        go(pages.indexOf(page) + (distance < 0 ? 1 : -1))
        // 這次放開後的 click 不算點到單子
        setTimeout(() => {
          swiped.current = false
        }, 0)
      }}
    >
      <div className="missions-board__cork" aria-hidden="true" />
      <div className={`missions-board__page missions-board__page--${page}`} key={page}>
        <div
          className={`missions-board__notes${page === "regular" ? " missions-board__notes--scroll" : ""}`}
          data-testid="board-notes"
          data-scroll={page === "regular"}
        >
          {board === null &&
            Array.from({ length: 6 }, (_, index) => (
              <span
                key={index}
                className="missions-slip missions-slip--wait"
                style={tilt(index)}
                data-testid="board-blank"
                aria-hidden="true"
              />
            ))}
          {notes.map(({ mission, done }, index) => (
            <button
              key={mission.id}
              type="button"
              className={`missions-slip${mission.daily ? " missions-slip--daily" : ""}${done ? " missions-slip--done" : ""}`}
              style={tilt(index)}
              data-testid="board-slip"
              data-done={done}
              aria-label={`${done ? "今天已完成，" : ""}${displayTitle(mission)}，Lv ${formatNumber(mission.level)}`}
              onClick={() => {
                if (!swiped.current) onPick(mission.id)
              }}
            >
              <span className="missions-slip__pin" aria-hidden="true" />
              <b data-testid="slip-title">{displayTitle(mission)}</b>
              <small>{mission.giver}</small>
              <span className="missions-slip__foot">
                <em>{`Lv ${formatNumber(mission.level)}`}</em>
                <i>{kindLabel(mission)}</i>
              </span>
              {done && (
                <span className="missions-slip__done" aria-hidden="true">
                  完
                </span>
              )}
            </button>
          ))}
        </div>
        {board !== null && notes.length === 0 && (
          <div className="missions-board__pins" aria-hidden="true">
            {pins.map((pin, index) => (
              <i key={index} style={pin} />
            ))}
          </div>
        )}
        {locked && (
          <div
            className="missions-board__lock"
            role="img"
            aria-label={`每日委託 Lv ${board.firstDailyLevel} 開放`}
          >
            {`Lv ${board.firstDailyLevel}`}
          </div>
        )}
        {pile.length > 0 && (
          <button
            type="button"
            className="missions-pile"
            aria-label={`完成的委託 ${pile.length} 件`}
            onClick={onPile}
          >
            <span className="missions-pile__pin" aria-hidden="true" />
            <span className="missions-pile__stamp" aria-hidden="true">
              完
            </span>
            <b>{formatNumber(pile.length)}</b>
          </button>
        )}
      </div>
      <div className="missions-board__tabs" role="group" aria-label="佈告欄頁">
        {pages.map((name) => {
          const count = counts === null || name === page ? 0 : counts[name]
          return (
            <button
              key={name}
              type="button"
              className={`missions-tab missions-tab--${name}${name === page ? " missions-tab--on" : ""}`}
              aria-pressed={name === page}
              aria-label={`${pageNames[name]}${count > 0 ? `，${count} 張可接` : ""}`}
              onClick={() => onPage(name)}
            >
              <span className="missions-tab__paper" aria-hidden="true" />
              <span className="missions-tab__pin" aria-hidden="true" />
              {pageNames[name]}
              <span className="missions-tab__pin" aria-hidden="true" />
              {count > 0 && (
                <span className="missions-tab__count" aria-hidden="true">
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
