// 兩格縮排、結尾換行；一組兩個數字寫在同一行，跟 prettier 的格式一致
export const formatJson = (value: unknown): string =>
  `${JSON.stringify(value, null, 2).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, "[$1, $2]")}\n`
