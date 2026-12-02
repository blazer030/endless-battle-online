import type { Gem } from "../../game/bag"
import gemBlue from "../../assets/bag/gem-blue.webp"
import gemGreen from "../../assets/bag/gem-green.webp"
import gemPurple from "../../assets/bag/gem-purple.webp"
import gemRed from "../../assets/bag/gem-red.webp"
import gemWhite from "../../assets/bag/gem-white.webp"
import gemYellow from "../../assets/bag/gem-yellow.webp"
import socketEmpty from "../../assets/bag/socket-empty.webp"

// 孔圖：空孔與六色寶石
export const gemImages: Record<Gem | "empty", string> = {
  red: gemRed,
  purple: gemPurple,
  blue: gemBlue,
  white: gemWhite,
  green: gemGreen,
  yellow: gemYellow,
  empty: socketEmpty,
}
