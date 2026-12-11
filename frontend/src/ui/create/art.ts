import bookmarkBard from "../../assets/title/bookmark-bard.webp"
import bookmarkSorcerer from "../../assets/title/bookmark-sorcerer.webp"
import bookmarkThief from "../../assets/title/bookmark-thief.webp"
import bookmarkWarrior from "../../assets/title/bookmark-warrior.webp"

// 職業介紹冊的書籤，依職業 id；沒有對應的職業用戰士的書籤
export const bookmarks: Record<string, string> = {
  "job-6": bookmarkWarrior,
  "job-7": bookmarkSorcerer,
  "job-8": bookmarkThief,
  "job-9": bookmarkBard,
}

export const bookmarkOf = (jobId: string) => bookmarks[jobId] ?? bookmarkWarrior
