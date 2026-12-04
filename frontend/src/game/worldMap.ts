// 世界地圖（896×1200）上各地點圖釘的位置與各大陸的範圍，照 AdventureFit 的地圖
const MapWidth = 896
const MapHeight = 1200
const StageWidth = 390
const TabsBottom = 92
const BottomMargin = 16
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

const areaBoxes: Record<string, readonly [number, number, number, number]> = {
  central: [150, 320, 670, 790],
  magic: [0, 20, 440, 400],
  jungle: [520, 30, 896, 680],
  doom: [0, 800, 600, 1200],
  restricted: [600, 870, 896, 1120],
}

// 沒有座標的地點放地圖正中間；不認得的大陸用整張地圖
const pinOf = (placeId: number) => pinPositions[placeId] ?? [MapWidth / 2, MapHeight / 2]

// 地點面板的高（H × 0.5 + 80）
export const placePanelHeight = (stageHeight: number) => Math.round(stageHeight * 0.5 + 80)

// 大陸的範圍放進分頁下方；選了地點時不縮放，只把它平移到面板上方那段的中間
export const mapView = (
  areaId: string,
  placeIds: readonly number[],
  stageHeight: number,
  selectedPlaceId: number | null,
) => {
  const [left, top, right, bottom] = areaBoxes[areaId] ?? [0, 0, MapWidth, MapHeight]
  const room = stageHeight - TabsBottom - BottomMargin
  const scale = Math.min(StageWidth / (right - left), room / (bottom - top), MaximumScale)
  const x = (StageWidth - (right - left) * scale) / 2 - left * scale
  let y = TabsBottom + (room - (bottom - top) * scale) / 2 - top * scale
  if (selectedPlaceId !== null) {
    const strip = TabsBottom + (stageHeight - placePanelHeight(stageHeight) - 40 - TabsBottom) / 2
    y += strip - (pinOf(selectedPlaceId)[1] * scale + y) + 20
  }
  return {
    x,
    y,
    scale,
    pins: placeIds.map((placeId) => {
      const [pinX, pinY] = pinOf(placeId)
      return { placeId, left: pinX * scale + x, top: pinY * scale + y }
    }),
  }
}
