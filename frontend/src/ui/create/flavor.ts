// 建角畫面上莉瑟的台詞與初階職業的定位、台詞；內容檔只有數值，文字在這裡維護（職業英文名與介紹在 game/jobTexts.ts）

export const Questions = {
  name: "請問該怎麼稱呼您呢？",
  sex: "請問是先生還是小姐呢？",
  birth: "您是從哪裡來的呢？",
  element: "守護您的是哪一種屬性呢？",
  job: "想成為哪一種冒險者呢？",
  leave: "登記證還沒填完呢，確定現在就要離開嗎？",
} as const

export const Lines = {
  greeting: "初次見面！我是公會接待員莉瑟。請填寫這張登記證吧。",
  keepGoing: "其他欄也麻煩填一下喔。",
  badName: "名字要 2～12 個字喔。",
  noResponse: "咦，登記簿那邊沒有回應……",
  goodName: (name: string) => `${name}，好名字！`,
  allDone: (name: string) => `都寫好了，${name}！準備好就出發吧。`,
  nameTaken: (name: string) => `哎呀，「${name}」已經有人登記了……換一個名字好嗎？`,
  element: (name: string, strong: string, weak: string) =>
    `「${name}」屬性——剋${strong}，怕${weak}。`,
  jobPicked: (job: string, mainStat: string) => `那就寫上「${job}」囉。${mainStat}先幫您多記一些！`,
}

// 性別選項的稱呼；登記證上寫 API 的名稱（男、女）
export const sexAddress: Record<number, string> = { 1: "先生", 2: "小姐" }

export const birthLines: Record<number, string> = {
  1: "中央大陸啊，跟我是同鄉呢！",
  2: "魔法王國來的？難怪氣質不太一樣。",
  3: "從熱帶雨林一路過來，辛苦了！",
  4: "末日王城……那裡現在還好嗎？",
}

export type JobFlavor = { role: string; line: string }

export const jobFlavors: Record<string, JobFlavor> = {
  "job-6": {
    role: "近身前排，攻守兼備",
    line: "站在最前面保護大家的人——公會裡最多的就是戰士喔。",
  },
  "job-7": {
    role: "遠距施法，魔法傷害見長",
    line: "術士要讀很多書呢……不過魔法打起來真的很厲害！",
  },
  "job-8": {
    role: "身手敏捷，先發制人",
    line: "動作快、出手多——盜賊總是比怪物先動手呢。",
  },
  "job-9": {
    role: "樂聲支援，攻守靈活",
    line: "樂手會用歌聲讓自己更堅強，也能擾亂敵人喔。",
  },
}
