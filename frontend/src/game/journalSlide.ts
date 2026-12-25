// 角色頁的手帳往上滑：整頁只有一個捲動位置，前面一段抬手帳、抬到頂之後才捲內容

export type JournalPosition = {
  // 手帳抬了多少，0（在桌上）～最大偏移（到頂）
  readonly offset: number
  // 手帳裡的內容捲了多少
  readonly content: number
}

// 手帳（含分頁籤）抬到頂時離舞台頂多少
export const JournalRaisedTop = 8

export const fullOffsetOf = (deskTop: number) => deskTop - JournalRaisedTop

// 瀏覽器的捲動位置會取整，差不到 1px 也算到頂
const RoundingAllowance = 1

// 捲動位置拆成手帳偏移與內容位置
export const journalAt = (
  position: number,
  fullOffset: number,
): JournalPosition & { readonly raised: boolean } => ({
  offset: Math.min(Math.max(position, 0), fullOffset),
  content: Math.max(0, position - fullOffset),
  raised: position > fullOffset - RoundingAllowance,
})

// 展開技能卡、打開職業選單後要停在哪裡：下緣超出舞台底 over，先抬手帳、不夠再捲內容；
// room 是目標上緣離職業列下緣多遠，內容最多捲這麼多（負的表示已經被蓋住，要捲回來）
export const revealed = ({
  offset,
  content,
  fullOffset,
  over,
  room,
}: JournalPosition & {
  readonly fullOffset: number
  readonly over: number
  readonly room: number
}): JournalPosition => {
  const needed = Math.max(0, over)
  const raise = Math.min(needed, fullOffset - offset)
  return {
    offset: offset + raise,
    content: Math.max(0, content + Math.min(needed - raise, room)),
  }
}
