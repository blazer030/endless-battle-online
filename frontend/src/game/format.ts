export const formatNumber = (value: number) => value.toLocaleString("zh-TW")

// 能力加成：千分位，正數補 +，負數照原樣
export const formatSigned = (value: number) =>
  value < 0 ? formatNumber(value) : `+${formatNumber(value)}`
