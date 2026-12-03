import { Assets, Mesh, MeshGeometry, Sprite, type Texture } from "pixi.js"
import {
  BookCanvasLingerMilliseconds,
  BookCoverOpenSeconds,
  BookGrowDelaySeconds,
  BookGrowSeconds,
  BookLeafGapSeconds,
  BookLeafSeconds,
  BookLeafStartSeconds,
  BookTurnSeconds,
} from "../motion/timings"
import { createPixiHost, type PixiHost, type PixiSize } from "./pixiHost"

// 菜單、帳簿共用的翻書動畫（設計：ShopFit 的 bpBook／bpTurn）
// 開書：封面掀開、5 張紙頁捲著飛過去，整本從櫃檯放大到整頁；闔書是同一條時間軸倒著跑
// 翻頁：一張紙從書口捲起、翻過整頁，底下的 DOM 已經是新的那頁

export type BookRect = {
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
}

export type BookOpenOptions = {
  // 封面貼圖（例如寫上店名的菜單封面）與封面內側
  readonly cover: Texture
  readonly inside: Texture
  // 闔著時封面板在櫃檯上的位置
  readonly closedRect: BookRect
  // 紙頁闔著時縮在封面不透明範圍裡（上、右、下、左 %）
  readonly insets: readonly [number, number, number, number]
  // 墊在最底下的整本書（書頁側邊、緞帶），開書一開始就淡掉
  readonly under?: { readonly texture: Texture; readonly rect: BookRect }
}

export type BookFlip = {
  // 動畫播完時 resolve（呼叫端這時切 DOM）；畫布再多蓋兩幀才收
  play(direction: "open" | "close", options: BookOpenOptions): Promise<void>
  turn(): Promise<void>
  resize(stageHeight: number): void
  dispose(): void
}

export type BookFlipDependencies = {
  readonly createHost: (host: HTMLElement, size: PixiSize) => Promise<PixiHost | null>
  readonly loadTexture: (url: string) => Promise<Texture>
}

const defaultDependencies: BookFlipDependencies = {
  createHost: (host, size) => createPixiHost(host, size),
  loadTexture: (url) => Assets.load<Texture>(url),
}

const StageWidth = 390
const Columns = 18
const Rows = 6
// 透視：焦距、只取一半的放大量（紙翹起來才不會比書大）、透視中心 x
const FocalLength = 2600
const PerspectiveShare = 0.5
const PerspectiveCenterX = 78
const LeafCount = 5
const LeafBends = [1.1, 1.3, 0.95, 1.25, 1.05]
const LeafTwists = [0.35, -0.3, 0.45, -0.25, 0.3]
// 最後一張翻到約 170°（已經落到畫面外）就結束
const LeafEndShare = 0.75
// 紙頁在 0.12 秒前還藏在封面後
const LeafRevealSeconds = 0.12
const UnderFadeSeconds = 0.2
// 封面掀到 90° 前，紙頁左緣往內縮最多 4%
const TuckShare = 0.04
const CoverBend = -0.25
const CoverTwist = 0.1
const BendBoost = 1.15
const TurnBend = 1.3
const TurnTwist = 0.45
const TurnEase = 2.2
const TurnFadeFrom = 0.92

type Sheet = { readonly mesh: Mesh; readonly positions: Float32Array }

const easeInOutCubic = (time: number) =>
  time < 0 ? 0 : time > 1 ? 1 : time < 0.5 ? 4 * time ** 3 : 1 - (-2 * time + 2) ** 3 / 2

const mix = (from: BookRect, to: BookRect, progress: number): BookRect => ({
  x: from.x + (to.x - from.x) * progress,
  y: from.y + (to.y - from.y) * progress,
  w: from.w + (to.w - from.w) * progress,
  h: from.h + (to.h - from.h) * progress,
})

const inset = (rect: BookRect, insets: BookOpenOptions["insets"], share: number): BookRect => {
  const [top, right, bottom, left] = insets.map((value) => (value * share) / 100)
  return {
    x: rect.x + rect.w * left,
    y: rect.y + rect.h * top,
    w: rect.w * (1 - left - right),
    h: rect.h * (1 - top - bottom),
  }
}

const createSheet = (texture: Texture): Sheet => {
  const count = (Columns + 1) * (Rows + 1)
  const positions = new Float32Array(count * 2)
  const uvs = new Float32Array(count * 2)
  const indices: number[] = []
  for (let row = 0; row <= Rows; row++)
    for (let column = 0; column <= Columns; column++) {
      const index = row * (Columns + 1) + column
      uvs[index * 2] = column / Columns
      uvs[index * 2 + 1] = row / Rows
    }
  for (let row = 0; row < Rows; row++)
    for (let column = 0; column < Columns; column++) {
      const a = row * (Columns + 1) + column
      const b = a + 1
      const d = a + Columns + 1
      const e = d + 1
      indices.push(a, b, d, b, e, d)
    }
  const geometry = new MeshGeometry({ positions, uvs, indices: new Uint32Array(indices) })
  return { mesh: new Mesh({ geometry, texture }), positions }
}

// 把一張面依角度、彎曲量、扭轉畫到螢幕：rect.x 是書脊
const bend = (
  sheet: Sheet,
  rect: BookRect,
  stageHeight: number,
  angle: number,
  curl: number,
  twist: number,
) => {
  const centerY = stageHeight / 2
  const step = rect.w / Columns
  let cosineTotal = 0
  for (let row = 0; row <= Rows; row++) {
    const v = row / Rows
    let x = 0
    let z = 0
    for (let column = 0; column <= Columns; column++) {
      const u = column / Columns
      const segment = angle + curl * u ** 1.6 * (1 + twist * (v - 0.5) * 2)
      if (column > 0) {
        x += Math.cos(segment) * step
        z += Math.sin(segment) * step
      }
      const screenX = rect.x + x
      const screenY = rect.y + v * rect.h
      const scale = 1 + (FocalLength / (FocalLength - z) - 1) * PerspectiveShare
      const index = (row * (Columns + 1) + column) * 2
      sheet.positions[index] = PerspectiveCenterX + (screenX - PerspectiveCenterX) * scale
      sheet.positions[index + 1] = centerY + (screenY - centerY) * scale
      cosineTotal += Math.abs(Math.cos(segment))
    }
  }
  sheet.mesh.geometry.getBuffer("aPosition").update()
  // 側立時暗、平放時亮；背面再暗一點
  const lit = cosineTotal / ((Rows + 1) * (Columns + 1))
  const gray = Math.round(255 * (0.55 + 0.45 * lit) * (angle > Math.PI / 2 ? 0.9 : 1))
  sheet.mesh.tint = (gray << 16) | (Math.round(gray * 0.97) << 8) | Math.round(gray * 0.92)
}

// Application 起不來或貼圖讀不到回 null，呼叫端改用翻書狀態的直接切換
export const createBookFlip = async (
  host: HTMLElement,
  stageHeight: number,
  pageUrl: string,
  dependencies: BookFlipDependencies = defaultDependencies,
): Promise<BookFlip | null> => {
  const pixi = await dependencies.createHost(host, { width: StageWidth, height: stageHeight })
  if (pixi === null) return null
  let page: Texture
  try {
    page = await dependencies.loadTexture(pageUrl)
  } catch (error) {
    console.error("翻書的紙頁讀不到", error)
    pixi.dispose()
    return null
  }
  const { application } = pixi
  let height = stageHeight
  let generation = 0
  let tick: (() => void) | null = null
  let disposed = false
  host.style.visibility = "hidden"

  const begin = () => {
    generation += 1
    if (tick !== null) application.ticker.remove(tick)
    tick = null
    application.stage.removeChildren().forEach((child) => child.destroy())
    host.style.visibility = "visible"
    return generation
  }

  // DOM 那邊畫好（兩幀＋一小段）再收；這段期間開始了新的動畫就留給新的
  const hideLater = (owner: number) => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        window.setTimeout(() => {
          if (disposed || owner !== generation) return
          application.stage.removeChildren().forEach((child) => child.destroy())
          host.style.visibility = "hidden"
        }, BookCanvasLingerMilliseconds),
      ),
    )
  }

  // 動畫中途卸載時也要讓等待的呼叫端結束
  let settlePending: (() => void) | null = null

  // setup 在清空舞台之後才建立這次要畫的東西，回傳每一幀的函式（播完回 true）
  const run = (setup: () => (seconds: number) => boolean) =>
    new Promise<void>((resolve) => {
      settlePending?.()
      settlePending = resolve
      const owner = begin()
      const frame = setup()
      const started = performance.now()
      const step = () => {
        if (frame((performance.now() - started) / 1000)) {
          application.ticker.remove(step)
          if (tick === step) tick = null
          settlePending = null
          resolve()
          hideLater(owner)
        }
      }
      tick = step
      application.ticker.add(step)
    })

  const play: BookFlip["play"] = (direction, options) => {
    if (disposed) return Promise.resolve()
    const full: BookRect = { x: 0, y: 0, w: StageWidth, h: height }
    return run(() => {
      const stage = application.stage
      const under = options.under === undefined ? null : new Sprite(options.under.texture)
      if (under !== null && options.under !== undefined) {
        const { x, y, w, h } = options.under.rect
        Object.assign(under, { x, y, width: w, height: h })
        stage.addChild(under)
      }
      const base = new Sprite(page)
      stage.addChild(base)
      const leaves = Array.from({ length: LeafCount }, (_, index) => {
        const sheet = createSheet(page)
        stage.addChild(sheet.mesh)
        return {
          sheet,
          start: BookLeafStartSeconds + index * BookLeafGapSeconds + (index % 2) * 0.03,
          duration: BookLeafSeconds + (index % 3) * 0.05,
          curl: LeafBends[index],
          twist: LeafTwists[index],
        }
      })
      const coverFront = createSheet(options.cover)
      const coverBack = createSheet(options.inside)
      stage.addChild(coverFront.mesh, coverBack.mesh)
      const total = Math.max(...leaves.map((leaf) => leaf.start + leaf.duration * LeafEndShare))
      const firstMeshIndex = under === null ? 1 : 2
      return (seconds: number) => {
        const time = direction === "open" ? seconds : total - seconds
        const grow = easeInOutCubic((time - BookGrowDelaySeconds) / BookGrowSeconds)
        const rect = mix(options.closedRect, full, grow)
        const innerClosed = inset(rect, options.insets, 1 - grow)
        const coverProgress = easeInOutCubic(time / BookCoverOpenSeconds)
        const coverAngle = coverProgress * Math.PI
        const tuck = rect.w * TuckShare * (1 - Math.min(1, coverAngle / (Math.PI / 2)))
        const inner = { ...innerClosed, x: innerClosed.x + tuck, w: innerClosed.w - tuck }
        Object.assign(base, { x: inner.x, y: inner.y, width: inner.w, height: inner.h })
        base.visible = time > LeafRevealSeconds
        if (under !== null) under.alpha = 1 - Math.min(1, Math.max(0, time) / UnderFadeSeconds)
        // 由下往上疊：已翻到左邊的在下（先翻的最底）、封面在左堆最下面；還在右邊的，下一張要翻的在最上
        const order: [number, Mesh][] = []
        leaves.forEach((leaf, index) => {
          const progress = easeInOutCubic((time - leaf.start) / leaf.duration)
          const angle = progress * Math.PI
          leaf.sheet.mesh.visible = time > LeafRevealSeconds && progress < 1
          bend(
            leaf.sheet,
            inner,
            height,
            angle,
            leaf.curl * Math.sin(progress * Math.PI) * BendBoost,
            leaf.twist,
          )
          order.push([angle > Math.PI / 2 ? 200 + index : 100 - index, leaf.sheet.mesh])
        })
        const front = coverAngle < Math.PI / 2
        coverFront.mesh.visible = front && coverProgress < 1
        coverBack.mesh.visible = !front && coverProgress < 1
        // 封面跟紙頁共用同一條轉軸，翻開時中間才不會空一條
        const coverRect = {
          x: innerClosed.x,
          y: rect.y,
          w: rect.x + rect.w - innerClosed.x,
          h: rect.h,
        }
        const coverCurl = CoverBend * Math.sin(coverProgress * Math.PI)
        bend(coverFront, coverRect, height, coverAngle, coverCurl, CoverTwist)
        bend(coverBack, coverRect, height, coverAngle, coverCurl, CoverTwist)
        order.push([front ? 300 : 150, coverFront.mesh], [150, coverBack.mesh])
        order
          .sort((left, right) => left[0] - right[0])
          .forEach(([, mesh], index) => stage.setChildIndex(mesh, index + firstMeshIndex))
        return seconds >= total
      }
    })
  }

  const turn: BookFlip["turn"] = () => {
    if (disposed) return Promise.resolve()
    return run(() => {
      const sheet = createSheet(page)
      application.stage.addChild(sheet.mesh)
      return (seconds: number) => {
        const progress = Math.min(1, seconds / BookTurnSeconds)
        const eased = 1 - (1 - progress) ** TurnEase
        bend(
          sheet,
          { x: 0, y: 0, w: StageWidth, h: height },
          height,
          eased * Math.PI,
          TurnBend * Math.sin(eased * Math.PI),
          TurnTwist,
        )
        sheet.mesh.alpha = progress > TurnFadeFrom ? (1 - progress) / (1 - TurnFadeFrom) : 1
        return progress >= 1
      }
    })
  }

  return {
    play,
    turn,
    resize: (stageHeight) => {
      if (disposed || stageHeight === height) return
      height = stageHeight
      application.renderer.resize(StageWidth, height)
    },
    dispose: () => {
      if (disposed) return
      disposed = true
      if (tick !== null) application.ticker.remove(tick)
      settlePending?.()
      settlePending = null
      pixi.dispose()
    },
  }
}
