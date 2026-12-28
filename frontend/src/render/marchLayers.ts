import genericFar from "../assets/adventure/march-generic-far.webp"
import genericGround from "../assets/adventure/march-generic-ground.webp"
import genericMid from "../assets/adventure/march-generic-mid.webp"
import type { LayerName } from "../game/march"
import { contentManifest, contentUrlIn, type ContentManifest } from "./contentAssets"

// 行進背景的三層圖，由後到前
export type MarchLayers = Readonly<Record<LayerName, string>>

// 缺圖、載入中與載入失敗時用的，跟著程式一起在
export const genericMarchLayers: MarchLayers = {
  far: genericFar,
  mid: genericMid,
  ground: genericGround,
}

// 地點用哪三層：三層是一起畫的，清單少任何一張就整組用通用的
export const createMarchLayers =
  (manifest: ContentManifest) =>
  (placeId: number): MarchLayers => {
    const urlOf = (layer: LayerName) =>
      contentUrlIn(manifest, "march-backgrounds", `${placeId}-${layer}`)
    const [far, mid, ground] = [urlOf("far"), urlOf("mid"), urlOf("ground")]
    return far === null || mid === null || ground === null
      ? genericMarchLayers
      : { far, mid, ground }
  }

export const marchLayers = createMarchLayers(contentManifest)
