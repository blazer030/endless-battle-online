// 職業的英文名與介紹；內容檔只有數值，文字在這裡維護
export type JobText = { english: string; description: string }

export const jobTexts: Record<string, JobText> = {
  "job-6": {
    english: "Warrior",
    description: "持劍披甲站在最前線，力量與 HP 都長得快，是最穩的物理職業。",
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
    description: "以樂聲鼓舞自己、擾亂敵人的旅人。精神長得最快，曲子越練越多。",
  },
  "job-10": { english: "Swordsman", description: "一劍接一劍、越打越破甲的劍士。" },
  "job-11": { english: "Knight", description: "以堅甲守住陣線的騎士。" },
  "job-12": { english: "Archmage", description: "鑽研高階魔法的魔導師。" },
  "job-13": { english: "Priest", description: "以祝禱癒合傷勢、越戰越久的祈禱師。" },
  "job-14": { english: "Assassin", description: "一擊致命的刺客。" },
  "job-15": { english: "Fighter", description: "拳拳到肉、越打越猛的格鬥家。" },
  "job-16": { english: "Minstrel", description: "以歌聲鼓舞夥伴、讓對手忘了出招的吟遊詩人。" },
  "job-17": { english: "Tamer", description: "與寵物並肩作戰、心意相通的馴獸師。" },
  "job-18": {
    english: "Spellblade",
    description: "將元素魔力纏上劍鋒的雙修劍士，每一擊同時帶著斬擊與魔法。",
  },
  "job-19": { english: "Hexer", description: "用毒與詛咒磨垮對手的咒術師。" },
}
