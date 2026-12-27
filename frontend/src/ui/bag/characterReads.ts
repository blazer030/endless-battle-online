import type { CharacterVo } from "../../game/character"

type Read = () => Promise<CharacterVo | null>

// 動作之後角色在背景重讀：記住最後一次讀到了沒，要用最新的角色判斷時才等它。
// read 讀不到就給 null
export const createCharacterReads = () => {
  let current = true
  let last: Promise<CharacterVo | null> = Promise.resolve(null)
  const refresh = (read: Read) => {
    current = false
    const reading = read().then((character) => {
      if (last === reading) current = character !== null
      return character
    })
    last = reading
    return reading
  }
  return {
    refresh,
    // 手上的角色是不是最後一次動作之後讀到的
    isCurrent: () => current,
    // 等最後那次讀完；沒讀到就用 read 再讀一次，還是不行就是 null
    settle: async (read: Read) => (await last) ?? refresh(read),
  }
}
