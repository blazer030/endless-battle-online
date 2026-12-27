import { Assets, type Texture } from "pixi.js"
import pageUrl from "../assets/title/book-page.webp"
import insideUrl from "../assets/shop/menu-inside.webp"
import type { ShopInfo } from "../game/shop"
import { menuTop } from "../game/shopMenu"
import { createBookFlip } from "./bookFlip"
import { createShopMenuCover, menuCoverBoard, menuCoverSize } from "./shopMenuCover"

// 櫃檯上的菜單翻成整頁：翻書模組＋寫上店名的封面；動畫播完時 Promise 結束
export type MenuBook = {
  open(stageHeight: number): Promise<void>
  close(stageHeight: number): Promise<void>
  turn(): Promise<void>
  dispose(): void
}

// ink：封面名牌字色（畫面從 theme.css 讀進來）；PixiJS 起不來回 null
export type MenuBookFactory = (
  host: HTMLElement,
  stageHeight: number,
  shop: ShopInfo,
  ink: string,
) => Promise<MenuBook | null>

export const MenuLeft = 84
// 紙頁闔著時縮在封面不透明範圍裡的比例（上、右、下、左）
const PageInsets = [0.4, 0.4, 0.4, 0.4] as const

export const createShopMenuBook: MenuBookFactory = async (host, stageHeight, shop, ink) => {
  const flip = await createBookFlip(host, stageHeight, pageUrl)
  if (flip === null) return null
  let textures: Promise<readonly [{ cover: Texture; under: Texture }, Texture]> | null = null
  const load = () =>
    (textures ??= Promise.all([
      createShopMenuCover(shop.level, shop.name, ink),
      Assets.load<Texture>(insideUrl),
    ]))

  const play = async (direction: "open" | "close", height: number) => {
    const [{ cover, under }, inside] = await load()
    flip.resize(height)
    const top = menuTop(height)
    await flip.play(direction, {
      cover,
      inside,
      closedRect: menuCoverBoard(MenuLeft, top),
      insets: PageInsets,
      under: {
        texture: under,
        rect: { x: MenuLeft, y: top, w: menuCoverSize.width, h: menuCoverSize.height },
      },
    })
  }

  return {
    open: (height) => play("open", height),
    close: (height) => play("close", height),
    turn: () => flip.turn(),
    dispose: () => {
      flip.dispose()
      // 封面是這本菜單自己畫的貼圖，跟著銷毀；內側由 Assets 快取共用
      textures?.then(
        ([{ cover, under }]) => {
          cover.destroy(true)
          under.destroy(true)
        },
        () => {},
      )
    },
  }
}
