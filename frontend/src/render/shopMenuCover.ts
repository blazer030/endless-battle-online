import { Texture } from "pixi.js"
import coverUrl from "../assets/shop/menu-cover.webp"

// 菜單封面的翻書貼圖：在封面名牌寫上 Lv 與店名（同 ShopFit 的 spBook）
// 原圖 741 寬、顯示 222 寬；封面板在原圖 (5, 6) 起 689×899，名牌中心 x 48.7%、Lv 在 25.8%、店名在 31.8% 高

const SourceWidth = 741
const SourceHeight = 1052
const DisplayWidth = 222
const Board = { x: 5, y: 6, w: 689, h: 899 }
const NameplateCenter = 0.487
const LevelLine = 0.258
const NameLine = 0.318
const LevelFontSize = 10
const LevelSpacing = 1.5
const NameFontSize = 14
const NameSpacing = 1.7

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`圖片載入失敗：${url}`))
    image.src = url
  })

const context2d = (canvas: HTMLCanvasElement) => {
  const context = canvas.getContext("2d")
  if (context === null) throw new Error("瀏覽器不支援 canvas 2D")
  return context
}

// 闔著時封面板在螢幕上的位置（菜單 222×315 放在 left 84、top）
export const menuCoverBoard = (left: number, top: number) => {
  const scale = DisplayWidth / SourceWidth
  return {
    x: left + Board.x * scale,
    y: top + Board.y * scale,
    w: Board.w * scale,
    h: Board.h * scale,
  }
}

export const menuCoverSize = {
  width: DisplayWidth,
  height: (DisplayWidth * SourceHeight) / SourceWidth,
}

// ink：名牌字色，由畫面從 theme.css 的 CSS 變數讀進來
export const createShopMenuCover = async (
  level: number,
  name: string,
  ink: string,
): Promise<{ readonly cover: Texture; readonly under: Texture }> => {
  const [image] = await Promise.all([
    loadImage(coverUrl),
    document.fonts.load(`900 47px "Noto Serif TC"`, name),
    document.fonts.load("700 33px Cinzel", "Lv"),
  ])
  const pixelScale = image.naturalWidth / SourceWidth
  const fontScale = image.naturalWidth / DisplayWidth

  const coverCanvas = document.createElement("canvas")
  coverCanvas.width = Math.round(Board.w * pixelScale)
  coverCanvas.height = Math.round(Board.h * pixelScale)
  const cover = context2d(coverCanvas)
  cover.drawImage(
    image,
    Board.x * pixelScale,
    Board.y * pixelScale,
    coverCanvas.width,
    coverCanvas.height,
    0,
    0,
    coverCanvas.width,
    coverCanvas.height,
  )
  const centerX = (NameplateCenter * SourceWidth - Board.x) * pixelScale
  cover.fillStyle = ink
  cover.textAlign = "center"
  cover.textBaseline = "middle"
  cover.font = `700 ${LevelFontSize * fontScale}px Cinzel`
  cover.letterSpacing = `${LevelSpacing * fontScale}px`
  cover.fillText(`Lv ${level}`, centerX, (LevelLine * SourceHeight - Board.y) * pixelScale)
  cover.font = `900 ${NameFontSize * fontScale}px "Noto Serif TC"`
  cover.letterSpacing = `${NameSpacing * fontScale}px`
  cover.fillText(name, centerX, (NameLine * SourceHeight - Board.y) * pixelScale)

  // 底下那層：整本書挖掉封面板，只剩書頁側邊、封底、緞帶
  const underCanvas = document.createElement("canvas")
  underCanvas.width = image.naturalWidth
  underCanvas.height = image.naturalHeight
  const under = context2d(underCanvas)
  under.drawImage(image, 0, 0)
  under.clearRect(
    Board.x * pixelScale,
    Board.y * pixelScale,
    Board.w * pixelScale,
    Board.h * pixelScale,
  )
  return { cover: Texture.from(coverCanvas), under: Texture.from(underCanvas) }
}
