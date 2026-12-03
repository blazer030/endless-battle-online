import { Application } from "pixi.js"

// 同一時間只有一個 Pixi Application：各畫面掛載時用這裡建立、卸載時 dispose
// 之後要改成全域共用一個，只改這個檔案（翻書模組與畫面不動）

export type PixiHost = {
  readonly application: Application
  dispose(): void
}

export type PixiSize = { readonly width: number; readonly height: number }

const MaxResolution = 2

// 建立失敗（例如沒有 WebGL）回 null，呼叫端改用沒有動畫的做法
export const createPixiHost = async (
  host: HTMLElement,
  size: PixiSize,
  create: () => Application = () => new Application(),
): Promise<PixiHost | null> => {
  let application: Application
  try {
    application = create()
  } catch (error) {
    console.error("PixiJS 初始化失敗", error)
    return null
  }
  try {
    await application.init({
      width: size.width,
      height: size.height,
      backgroundAlpha: 0,
      antialias: true,
      resolution: Math.min(MaxResolution, window.devicePixelRatio || 1),
      autoDensity: true,
    })
  } catch (error) {
    console.error("PixiJS 初始化失敗", error)
    destroyQuietly(application)
    return null
  }
  host.appendChild(application.canvas)
  let disposed = false
  return {
    application,
    dispose: () => {
      if (disposed) return
      disposed = true
      application.canvas.remove()
      // 貼圖由 Assets 快取共用，不跟著銷毀
      destroyQuietly(application)
    },
  }
}

const destroyQuietly = (application: Application) => {
  try {
    application.destroy(true, { children: true, texture: false })
  } catch {
    // 初始化沒完成的 Application 銷毀時可能缺東西，沒有別的要收
  }
}
