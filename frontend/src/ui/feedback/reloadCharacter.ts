import type { CharacterVo } from "../../game/character"

// 錢不夠被拒時錢可能在別處花掉了：重讀角色換成最新的金錢，讀不到就維持原樣
export const reloadCharacter = async (
  api: { getMyCharacter: () => Promise<CharacterVo | null> },
  apply: (character: CharacterVo) => void,
) => {
  const character = await api.getMyCharacter().catch(() => null)
  if (character !== null) apply(character)
}
