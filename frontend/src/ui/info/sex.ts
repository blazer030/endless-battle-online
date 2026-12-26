// 資訊頁看哪一種立繪，清單與明細共用
export type Sex = 1 | 2

export const sexOptions = [
  { value: 1, text: "男" },
  { value: 2, text: "女" },
] as const satisfies readonly { value: Sex; text: string }[]
