// 早期設計板的舞台高：木台、櫃檯這類「上緣跟著舞台高移動」的版面以它為基準
export const CounterReferenceHeight = 844

// 木台上緣（旅館、神殿共用）：844 高時 250，每矮 1 上移 0.4
export const counterTop = (stageHeight: number) =>
  Math.round(250 - (CounterReferenceHeight - stageHeight) * 0.4)
