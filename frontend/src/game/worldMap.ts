// 世界地圖（896×1200）上各地點圖釘的位置與各大陸的範圍，照 AdventureTalk 的地圖
const MapWidth = 896
const MapHeight = 1200
const StageWidth = 390
// 上面留給返回鍵、下面留給選單
const TopReserve = 64
const BottomReserve = 150
const SideMargin = 30
const MaximumScale = 1.15

export const pinPositions: Record<number, readonly [number, number]> = {
  1: [480, 560],
  2: [140, 250],
  3: [250, 660],
  4: [690, 450],
  5: [110, 900],
  6: [340, 1010],
  7: [470, 420],
  8: [270, 230],
  9: [820, 600],
  10: [500, 950],
  11: [745, 265],
  12: [320, 95],
  13: [600, 730],
  14: [300, 880],
  15: [262, 345],
  16: [800, 110],
  17: [690, 1060],
  18: [720, 960],
  19: [850, 1040],
  20: [790, 920],
  21: [90, 1110],
}

// 魔法王國排在中央大陸前面：最果之島的圖釘兩邊都落在裡面，areaAround 取先找到的
const areaBoxes: Record<string, readonly [number, number, number, number]> = {
  magic: [0, 20, 440, 400],
  central: [150, 320, 670, 790],
  jungle: [520, 30, 896, 680],
  doom: [0, 800, 600, 1200],
  restricted: [600, 870, 896, 1120],
}

// 沒有座標的地點放地圖正中間；不認得的大陸用整張地圖
const pinOf = (placeId: number) => pinPositions[placeId] ?? [MapWidth / 2, MapHeight / 2]

// 圖釘落在哪個大陸的範圍裡；沒有座標的地點是 null
export const areaAround = (placeId: number): string | null => {
  const position = pinPositions[placeId]
  if (position === undefined) return null
  const [x, y] = position
  const found = Object.entries(areaBoxes).find(
    ([, [left, top, right, bottom]]) => x >= left && x <= right && y >= top && y <= bottom,
  )
  return found?.[0] ?? null
}

const PanelMargin = 8

// 地點面板的高（H × 0.5 + 36）
export const placePanelHeight = (stageHeight: number) => Math.round(stageHeight * 0.5 + 36)

const LiberationFrameHeight = 182
const LiberationRowHeight = 70

// 解放面板的高：標題、兩個數字與按鈕之外每個目標一列；太多列時到返回鍵下面為止，列在裡面捲
export const liberationPanelHeight = (stageHeight: number, rows: number) =>
  Math.min(
    LiberationFrameHeight + LiberationRowHeight * rows,
    stageHeight - TopReserve - PanelMargin,
  )

// 換掉選單的面板：某個地點的明細，或解放
export type OpenedMapPanel =
  | { readonly kind: "place"; readonly placeId: number }
  | { readonly kind: "liberation"; readonly height: number }

// 圖釘的針尖在這個範圍外就會被返回鍵或面板蓋到（針尖下面 44 是名牌）
const CoveredAbove = 92
const PinLabelHeight = 44

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.max(minimum, Math.min(maximum, value))

// 每區依外框縮放、放在返回鍵與選單之間；開著地點明細時不縮放，只把那根圖釘移到面板上方的中間
export const mapView = (
  areaId: string,
  placeIds: readonly number[],
  stageHeight: number,
  opened: OpenedMapPanel | null,
) => {
  const [left, top, right, bottom] = areaBoxes[areaId] ?? [0, 0, MapWidth, MapHeight]
  const room = stageHeight - TopReserve - BottomReserve
  const scale = Math.min(
    StageWidth / (right - left + SideMargin),
    room / (bottom - top),
    MaximumScale,
  )
  // 地圖不露出左右的邊
  const x = clamp(
    (StageWidth - (right - left) * scale) / 2 - left * scale,
    StageWidth - MapWidth * scale,
    0,
  )
  const pinTops = placeIds.map((placeId) => pinOf(placeId)[1] * scale)
  const overview = () => {
    const centered = TopReserve + (room - (bottom - top) * scale) / 2 - top * scale + 16
    // 圖的下緣露出來時往下移，但最下面的圖釘不能被選單蓋到；最上面的圖釘不能被返回鍵蓋到
    const lowest = Math.max(
      Math.min(stageHeight - MapHeight * scale, stageHeight - 170 - Math.max(...pinTops)),
      centered,
    )
    return Math.min(lowest, Math.max(0, TopReserve + 32 - Math.min(...pinTops)))
  }
  const aboveThePanel = (placeId: number) =>
    TopReserve +
    (stageHeight - placePanelHeight(stageHeight) - PanelMargin - TopReserve) / 2 -
    7 -
    pinOf(placeId)[1] * scale
  const y = opened?.kind === "place" ? aboveThePanel(opened.placeId) : overview()
  const panelHeight =
    opened === null ? null : opened.kind === "place" ? placePanelHeight(stageHeight) : opened.height
  const isCovered = (placeId: number, pinTop: number) =>
    panelHeight !== null &&
    !(opened?.kind === "place" && opened.placeId === placeId) &&
    (pinTop < CoveredAbove || pinTop + PinLabelHeight > stageHeight - panelHeight - PanelMargin)
  return {
    x,
    y,
    scale,
    pins: placeIds.map((placeId) => {
      const [pinX, pinY] = pinOf(placeId)
      const pinTop = pinY * scale + y
      return {
        placeId,
        left: pinX * scale + x,
        top: pinTop,
        covered: isCovered(placeId, pinTop),
      }
    }),
  }
}
