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
  "job-10": { english: "Berserker", description: "捨棄防守換取破壞力的狂戰士。" },
  "job-11": { english: "Knight", description: "以堅甲守住陣線的騎士。" },
  "job-12": { english: "Archmage", description: "鑽研高階魔法的魔導師。" },
  "job-13": { english: "Geomancer", description: "借地脈之力削弱敵人的風水師。" },
  "job-14": { english: "Assassin", description: "一擊致命的刺客。" },
  "job-15": { english: "Martialist", description: "以拳腳戰鬥、越戰越勇的武術家。" },
  "job-16": { english: "Dancer", description: "舞步中夾帶追擊的舞者。" },
  "job-17": { english: "Beastmaster", description: "能使怪物暈眩的獸師。" },
}
