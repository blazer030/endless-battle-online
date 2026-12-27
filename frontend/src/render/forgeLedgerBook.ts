import { Assets, type Texture } from "pixi.js"
import pageUrl from "../assets/title/book-page.webp"
import insideUrl from "../assets/shop/menu-inside.webp"
import refineCoverUrl from "../assets/forge/ledger-refine.webp"
import socketCoverUrl from "../assets/forge/ledger-socket.webp"
import synthesisCoverUrl from "../assets/forge/ledger-synthesis.webp"
import { ledgerScale, ledgerTop } from "../game/forgeLedgers"
import { createBookFlip, type BookFlip, type BookRect } from "./bookFlip"

// 櫃檯上的帳簿翻成整頁：共用翻書模組＋各本的封面；動畫播完時 Promise 結束
export type LedgerBook = {
  open(ledgerIndex: number, stageHeight: number): Promise<void>
  close(ledgerIndex: number, stageHeight: number): Promise<void>
  turn(): Promise<void>
  dispose(): void
}

// 畫面換成測試用的替身時用這個型別；PixiJS 起不來回 null
export type LedgerBookFactory = (
  host: HTMLElement,
  stageHeight: number,
) => Promise<LedgerBook | null>

export type LedgerBookDependencies = {
  readonly createFlip: (
    host: HTMLElement,
    stageHeight: number,
    pageUrl: string,
  ) => Promise<BookFlip | null>
  readonly loadTexture: (url: string) => Promise<Texture>
}

const defaultDependencies: LedgerBookDependencies = {
  createFlip: (host, stageHeight, url) => createBookFlip(host, stageHeight, url),
  loadTexture: (url) => Assets.load<Texture>(url),
}

// 三本依精鍊、鑲嵌、合成；紙頁闔著時縮在封面不透明範圍裡的比例（上、右、下、左 %）
const ledgerArt: readonly {
  readonly cover: string
  readonly insets: readonly [number, number, number, number]
}[] = [
  { cover: refineCoverUrl, insets: [4.8, 5.2, 4.1, 1.5] },
  { cover: socketCoverUrl, insets: [5.7, 3.3, 4.1, 2.5] },
  { cover: synthesisCoverUrl, insets: [6.2, 5, 4.8, 2.5] },
]

// 中間那本：以舞台中線為準縮放，原尺寸 222×340
const StageCenter = 195
const CoverWidth = 222
const CoverHeight = 340
const closedRect = (stageHeight: number): BookRect => {
  const scale = ledgerScale(stageHeight)
  return {
    x: StageCenter - (CoverWidth / 2) * scale,
    y: ledgerTop(stageHeight),
    w: CoverWidth * scale,
    h: CoverHeight * scale,
  }
}

// PixiJS 起不來回 null，畫面改用翻書狀態的直接切換
export const createForgeLedgerBook = async (
  host: HTMLElement,
  stageHeight: number,
  dependencies: LedgerBookDependencies = defaultDependencies,
): Promise<LedgerBook | null> => {
  const flip = await dependencies.createFlip(host, stageHeight, pageUrl)
  if (flip === null) return null

  const play = async (direction: "open" | "close", ledgerIndex: number, height: number) => {
    const art = ledgerArt[ledgerIndex]
    const [cover, inside] = await Promise.all([
      dependencies.loadTexture(art.cover),
      dependencies.loadTexture(insideUrl),
    ])
    flip.resize(height)
    await flip.play(direction, {
      cover,
      inside,
      closedRect: closedRect(height),
      insets: art.insets,
    })
  }

  return {
    open: (ledgerIndex, height) => play("open", ledgerIndex, height),
    close: (ledgerIndex, height) => play("close", ledgerIndex, height),
    turn: () => flip.turn(),
    // 封面與內側由 Assets 快取共用，不跟著銷毀
    dispose: () => flip.dispose(),
  }
}
