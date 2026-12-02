// 職業的英文名與介紹；內容檔只有數值，文字在這裡維護
export type JobText = { english: string; description: string }

export const jobTexts: Record<string, JobText> = {
  "job-6": {
    english: "Warrior",
    description: "持劍披甲站在最前線，力量、生命、體質都長得快，是最穩的物理職業。",
  },
  "job-7": {
    english: "Sorcerer",
    description: "以法杖驅使元素的施法者。智力長得最快，之後還學得會治癒。",
  },
  "job-8": {
    english: "Thief",
    description: "身手俐落的遊走者，靠敏捷搶先出手、一回合連砍好幾下。",
  },
  "job-9": {
    english: "Bard",
    description: "以樂聲鼓舞自己、擾亂敵人的旅人。魅力長得最快，曲子越練越多。",
  },
}
