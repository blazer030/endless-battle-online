import centralPlainFar from "../assets/adventure/march-central-plain-far.webp"
import centralPlainGround from "../assets/adventure/march-central-plain-ground.webp"
import centralPlainMid from "../assets/adventure/march-central-plain-mid.webp"
import genericFar from "../assets/adventure/march-generic-far.webp"
import genericGround from "../assets/adventure/march-generic-ground.webp"
import genericMid from "../assets/adventure/march-generic-mid.webp"

// 行進背景的三層圖，由後到前
export type MarchLayers = { readonly far: string; readonly mid: string; readonly ground: string }

const CentralPlainPlaceId = 1

const centralPlain: MarchLayers = {
  far: centralPlainFar,
  mid: centralPlainMid,
  ground: centralPlainGround,
}

const generic: MarchLayers = { far: genericFar, mid: genericMid, ground: genericGround }

// 地點用哪三層：中央平原有自己的，其餘共用通用的
export const marchLayers = (placeId: number): MarchLayers =>
  placeId === CentralPlainPlaceId ? centralPlain : generic
