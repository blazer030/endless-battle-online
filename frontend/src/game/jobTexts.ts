// 職業的英文名與介紹；內容檔只有數值，文字在這裡維護
export type JobText = { english: string; description: string }

export const jobTexts: Record<string, JobText> = {
  "job-6": {
    english: "Warrior",
    description:
      "從鄉野民兵到商隊護衛，多數冒險者都從這裡起步。不靠花巧，只憑千錘百鍊的體魄與厚甲頂在最前線。",
  },
  "job-7": {
    english: "Sorcerer",
    description:
      "讀得懂魔導書、能引出體內魔力的人。他們無力應付貼身肉搏，卻能將無形魔力化作毀滅性的法術衝擊。",
  },
  "job-8": {
    english: "Thief",
    description:
      "在暗巷與陰影中討生活練出的身手。從不與人正面硬碰，總是游走在視線死角，專等對手露出致命破綻。",
  },
  "job-9": {
    english: "Bard",
    description:
      "帶著樂器走遍各地的旅人。不靠刀劍交鋒，而是以旋律掌控戰場節奏，在悠揚樂聲中鼓舞己方、擾亂敵人步伐。",
  },
  "job-10": {
    english: "Swordsman",
    description:
      "放下笨重盾牌、專注鍛鍊劍技的戰士。開始懂得將全身力氣凝聚於劍刃之上，每一次揮斬都比過去更加銳利。",
  },
  "job-11": {
    english: "Knight",
    description:
      "受過正規軍禮與戰陣訓練的守護者。不只懂得擋下攻擊，更習慣站穩腳步，把對手的力道原樣奉還。",
  },
  "job-12": {
    english: "Archmage",
    description:
      "正式踏入學院高塔的施法者。不再只是勉強引出魔力，而是能有條理地構築法陣，釋放出精準而狂暴的魔力射線。",
  },
  "job-13": {
    english: "Priest",
    description:
      "將魔力與祝禱融為一體的療癒者。虔誠的詠唱能化作柔和光輝，在戰火中持續修補自己的傷勢。",
  },
  "job-14": {
    english: "Assassin",
    description:
      "受過專業暗殺訓練的獵手。熟知人體與魔物的弱點構造，總在敵人最鬆懈的瞬間遞出致命短刃。",
  },
  "job-15": {
    english: "Fighter",
    description:
      "捨棄長兵、以雙拳與身法迎敵的近戰好手。憑藉驚人的爆發力與靈活步伐，總能在一次攻勢中連續打出多段追擊。",
  },
  "job-16": {
    english: "Minstrel",
    description:
      "走遍酒館與戰場的歌者。將英雄事蹟譜成樂章，用充滿感染力的歌聲激發潛能，讓己方越戰越勇。",
  },
  "job-17": {
    english: "Tamer",
    description:
      "懂得安撫並引導魔物天性的冒險者。憑藉敏銳的直覺與耐心，能激發上場寵物的潛力，打出默契十足的協同攻勢。",
  },
  "job-18": {
    english: "Spellblade",
    description:
      "打破「習武不修法」成見的雙修者。將元素魔力纏繞在劍鋒上，讓每一次揮砍都兼顧物理重擊與魔法侵襲。",
  },
  "job-19": {
    english: "Hexer",
    description:
      "游走在禁忌邊緣的施法者。不追求瞬間炸裂的火力，而是擅長用劇毒與詛咒侵蝕對手，讓敵人在不知不覺中步向衰弱。",
  },
}
