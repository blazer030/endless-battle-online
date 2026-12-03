export const formatNumber = (value: number) => value.toLocaleString("zh-TW")

// 能力加成：正數補 +，負數照原樣
export const formatSigned = (value: number) => (value < 0 ? `${value}` : `+${value}`)
