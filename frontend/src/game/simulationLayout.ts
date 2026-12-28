// 模擬戰鬥的版位：紀錄面板的上緣隨舞台高往下移，人物站在面板上方，背景圖畫到面板後面一點
const ShortestStage = 624
const StageHeightRange = 156
const PanelHeight = 314
const PanelStretch = 60
const ExpandedPanelTop = 56
const GroundAbovePanel = 16
const PictureBehindPanel = 24

export const simulationLayout = (stageHeight: number) => {
  const stretch = (PanelStretch * (stageHeight - ShortestStage)) / StageHeightRange
  const folded = stageHeight - PanelHeight - stretch
  return {
    panelTop: { folded, expanded: ExpandedPanelTop },
    groundLine: folded - GroundAbovePanel,
    pictureHeight: folded + PictureBehindPanel,
  }
}
