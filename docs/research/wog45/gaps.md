# WOG 4.5 匯入缺口

由 `scripts/import-wog45.py` 產生，不要手改。列出原版有、但現有規則還用不到的紀錄與欄位，以及匯入時的對照方式；後續補規則的變更以這份清單為範圍。

## 道具

### 對照方式

- 裝備：`at`、`mat`、`df`、`mdf` 與 `bonus` 合併成 `bonus`；屬性的地水火木風毒轉成 1～6。
- 原版「道具」欄（d_fie 5）有能力或需求的轉成飾品（Accessory），其餘轉成材料（Material）。
- 商店等級 0 或禁售的道具 `shopSellable` 為 false；不在商店的道具 `shopLevel` 寫 1（欄位必填，沒有作用）。
- 魔石的 class 1～3 是寶箱分級，轉成 `boxClass`；class 0、4 不從寶箱出（`boxClass` 0）；class 99 是隨機魔石。
- 背包、倉庫擴充：原版是「容量設為 d_g_bag」，本作是每張加 `amount` 格，`amount` 取 d_g_bag。
- 心得書：熟練度只靠升級，任務 258～260 要交的三本（1855、1859、1860）當初轉成材料，任務全部移除後也移出了（見「沒有用途的材料移出的紀錄」），其餘不匯入。
- 鑰匙：開放地點與有效秒數取自地區鑰匙表（wog_key_main），取代自訂鑰匙。

### 沒有匯入的紀錄

| 原版 id | 名稱 | 原因 |
|---|---|---|
| 258 | 捕捉器 | 捕捉道具：本作沒有捕捉，寵物改由地區蛋與任務取得（2026-12-14 pet-region-eggs） |
| 446 | 紅包 | 使用效果種類 d_type 11 不明 |
| 455 | 2格背包 | 背包：2026-12-02 bag-expansion-rules 改成每類擴充，由自訂的背包擴充券取代，持有的換成擴充券 |
| 456 | 3格背包 | 背包：2026-12-02 bag-expansion-rules 改成每類擴充，由自訂的背包擴充券取代，持有的換成擴充券 |
| 533 | 4格背包 | 背包：2026-12-02 bag-expansion-rules 改成每類擴充，由自訂的背包擴充券取代，持有的換成擴充券 |
| 542 | 薩佈雷5格背包 | 背包：2026-12-02 bag-expansion-rules 改成每類擴充，由自訂的背包擴充券取代，持有的換成擴充券 |
| 1332 | 愛德華6格背包 | 背包：2026-12-02 bag-expansion-rules 改成每類擴充，由自訂的背包擴充券取代，持有的換成擴充券 |
| 1422 | 木製寶石箱 | 魔石寶箱的分級 d_lv 與本作寶箱（只開 boxClass 1）對不上 |
| 1423 | 銅製寶石箱 | 魔石寶箱的分級 d_lv 與本作寶箱（只開 boxClass 1）對不上 |
| 1424 | 青銅製寶石箱 | 魔石寶箱的分級 d_lv 與本作寶箱（只開 boxClass 1）對不上 |
| 1835 | 長壽寶石 | 魔石表（wog_stone_list）沒有這顆魔石的數值 |
| 1837 | 強力捕捉器 | 捕捉道具：本作沒有捕捉，寵物改由地區蛋與任務取得（2026-12-14 pet-region-eggs） |
| 1838 | 5格倉庫櫃 | 倉庫櫃：2026-12-02 bag-expansion-rules 拿掉倉庫，連同持有紀錄刪除 |
| 1839 | 10格倉庫櫃 | 倉庫櫃：2026-12-02 bag-expansion-rules 拿掉倉庫，連同持有紀錄刪除 |
| 1840 | 15格倉庫櫃 | 倉庫櫃：2026-12-02 bag-expansion-rules 拿掉倉庫，連同持有紀錄刪除 |
| 1841 | 20格倉庫櫃 | 倉庫櫃：2026-12-02 bag-expansion-rules 拿掉倉庫，連同持有紀錄刪除 |
| 1850 | 8格倉庫櫃 | 倉庫櫃：2026-12-02 bag-expansion-rules 拿掉倉庫，連同持有紀錄刪除 |
| 1851 | 12格倉庫櫃 | 倉庫櫃：2026-12-02 bag-expansion-rules 拿掉倉庫，連同持有紀錄刪除 |
| 1852 | 17格倉庫櫃 | 倉庫櫃：2026-12-02 bag-expansion-rules 拿掉倉庫，連同持有紀錄刪除 |
| 1853 | 狂戰士心得書LV1 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 1854 | 騎士心得書LV1 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 1856 | 風水心得書LV1 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 1857 | 刺客心得書LV1 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 1858 | 武術心得書LV1 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 1861 | 甜粽 | 使用效果種類 d_type 4 不明 |
| 1862 | 鹹粽 | 使用效果種類 d_type 5 不明 |
| 2239 | 戰士心得書LV1 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2240 | 術士心得書LV1 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2241 | 盜賊心得書LV1 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2242 | 樂手心得書LV1 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2243 | 戰士心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2244 | 術士心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2245 | 盜賊心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2246 | 樂手心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2247 | 狂戰士心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2248 | 騎士心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2249 | 魔導心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2250 | 風水心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2251 | 刺客心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2252 | 武術心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2253 | 舞者心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2236 | 魔法捕捉器 | 捕捉道具：本作沒有捕捉，寵物改由地區蛋與任務取得（2026-12-14 pet-region-eggs） |
| 2254 | 獸師心得書LV2 | 心得書：熟練度只靠升級（2026-12-09 proficiency-from-level-ups），任務不收的心得書不匯入 |
| 2261 | HP密藥LV1 | 密藥的種類 d_lv 7（HP／SP 倍率）本作沒有 |
| 2262 | SP秘藥LV1 | 密藥的種類 d_lv 8（HP／SP 倍率）本作沒有 |
| 2276 | 2次行動藥水 | 行動力藥水：本作已移除行動力 |
| 2277 | 5次行動藥水 | 行動力藥水：本作已移除行動力 |
| 2278 | 7次行動藥水 | 行動力藥水：本作已移除行動力 |
| 3397 | 斯巴達LV10技能書 | 技能書：本作的技能全部靠熟練度學習（裁定彙整第 200 行） |
| 3398 | 壓制LV10技能書 | 技能書：本作的技能全部靠熟練度學習（裁定彙整第 200 行） |
| 3399 | 施毒LV10技能書 | 技能書：本作的技能全部靠熟練度學習（裁定彙整第 200 行） |
| 3400 | 明王LV10技能書 | 技能書：本作的技能全部靠熟練度學習（裁定彙整第 200 行） |
| 3401 | 豪鬼LV10技能書 | 技能書：本作的技能全部靠熟練度學習（裁定彙整第 200 行） |

### 沒有搬的欄位

| 原版 id | 名稱 | 欄位與原版值 |
|---|---|---|
| 1828 | 神經系毒氣 | 附帶技能的發動率 12 × Chance 18 換算成 2：Chance 來自說明，原版是兩段機率 |
| 1834 | 翼龍獸矛 | 附帶技能 skillId 323、發動率 10 |
| 2334 | 翼龍獸矛 | 附帶技能 skillId 323、發動率 10 |
| 2335 | 翼龍獸矛 | 附帶技能 skillId 323、發動率 10 |
| 2346 | 神經系毒氣 | 附帶技能的發動率 12 × Chance 18 換算成 2：Chance 來自說明，原版是兩段機率 |
| 2347 | 神經系毒氣 | 附帶技能的發動率 12 × Chance 18 換算成 2：Chance 來自說明，原版是兩段機率 |
| 3375 | 黑閃電頭巾 | 裝備回復 HP 720、SP 100 |
| 3376 | 鋼龍頭骨 | 裝備回復 HP 500、SP 0 |
| 3381 | 鋼龍頭骨 | 裝備回復 HP 500、SP 0 |
| 3382 | 鋼龍頭骨 | 裝備回復 HP 500、SP 0 |
| 3383 | 鋼龍頭骨 | 裝備回復 HP 500、SP 0 |
| 3384 | 黑閃電頭巾 | 裝備回復 HP 720、SP 100 |
| 3385 | 黑閃電頭巾 | 裝備回復 HP 720、SP 100 |
| 3386 | 黑閃電頭巾 | 裝備回復 HP 720、SP 100 |

## 職業

### 對照方式

- 成長的 `"a,b"` 轉成 `[a, b]`；有前置職業的是 2 轉，`requiredProficiency` 轉成 `proficiencyRequired`；原版沒有能力需求，`statRequirements` 為空。

## 怪物

### 對照方式

- 屬性的地水火木風毒轉成 1～6；子地區名稱轉成該地點的子地區編號 1～4。
- `str`、`smart`、`vit`、`be` 給技能的「能力比對手高」條件比較；`life`、`image` 沒有搬：現有戰鬥規則用不到。
- 沒設子地區的怪在該地區每個子地區都會出現（原版選了子地區時不會出現）。
- NPC（`npc`）的等級、HP、敏捷是 0：遇到時不戰鬥，只推進任務；`npcMessage` 裡字面的 `rn` 是原本的換行，換成空格。
- 任務怪（`missionId` 有值）跟著任務匯入：任務沒有匯入的，任務怪也不匯入。
- 技能寫進 `monster-skills.json`：等級依技能名稱的列數算，發動率取代技能的 `Chance` 條件。
- 必殺技名稱只是暴擊時顯示的文字，決定不搬；原始資料留在 `docs/research/wog45/data/monsters.json`。

### 沒有匯入的紀錄

| 原版 id | 名稱 | 原因 |
|---|---|---|
| 261 | 聖水會教主 | 任務怪：任務 130 沒有匯入 |
| 287 | 紅包豬 | 地點 99（特殊）不在本作地圖 |
| 324 | 錫得里克 | NPC 必須是任務的擊殺目標 |
| 435 | 龍人逃犯 | 任務怪：任務 268 沒有匯入 |

### 沒有搬的欄位

| 原版 id | 名稱 | 欄位與原版值 |
|---|---|---|
| 139 | 盜墓者 | 技能 急影 Lv1 rate 19（同一技能只留等級較高的一筆） |
| 190 | 怒神像 | 技能 爆氣 Lv1 rate 12（同一技能只留等級較高的一筆） |
| 198 | 深海龍 | 技能 無我 Lv1 rate 14（同一技能只留等級較高的一筆） |
| 223 | 法老王 | 技能 硬甲之樂 Lv2 rate 5（同一技能只留等級較高的一筆） |
| 351 | 涅克羅曼薩 | 技能 祝福之曲 Lv1 rate 12（同一技能只留等級較高的一筆） |
| 352 | 奇美拉之王 | 掉落 2276 2次行動藥水（道具沒有匯入） |
| 363 | 機械造物主 | 掉落 2276 2次行動藥水（道具沒有匯入） |
| 379 | 靜止賢人 | 掉落 2276 2次行動藥水（道具沒有匯入） |
| 398 | 黑曜勇者 | 掉落 2277 5次行動藥水（道具沒有匯入） |
| 400 | 鮮血騎士 | 技能 背襲 Lv1 rate 12（同一技能只留等級較高的一筆） |
| 413 | 瘟疫殭屍 | 掉落 1853 狂戰士心得書LV1（道具沒有匯入） |
| 415 | 墓地亡靈 | 掉落 1856 風水心得書LV1（道具沒有匯入） |
| 416 | 幽靈史萊姆 | 掉落 1854 騎士心得書LV1（道具沒有匯入） |
| 421 | 煉獄法師 | 技能 氣波 Lv5 rate 4（同一技能只留等級較高的一筆） |
| 422 | 煉獄魔 | 技能 燃燒魔力 Lv8 rate 12（同一技能只留等級較高的一筆） |
| 424 | 血魂巫妖 | 技能 心眼 Lv3 rate 5（同一技能只留等級較高的一筆） |
| 426 | 魔王史萊姆 | 掉落 2277 5次行動藥水（道具沒有匯入） |
| 428 | 上古惡魔 | 掉落 2277 5次行動藥水（道具沒有匯入） |
| 470 | 黃昏門衛 | 技能 急影 Lv9 rate 16（同一技能只留等級較高的一筆）；技能 施毒 Lv10 rate 13：發動率 × Chance 61 換算成 8 |
| 471 | 神秘兔 | 技能 鋒針陷阱 Lv5（原版沒有發動率，不會發動） |
| 478 | 暗之天狼 | 技能 魔力增幅 Lv5 rate 13（同一技能只留等級較高的一筆） |
| 481 | 未來的幻影 | 技能 壓制 Lv8 rate 30（同一技能只留等級較高的一筆） |

## 技能

### 對照方式

- 原版技能以 `skill-<第 1 級的 id>` 匯入；每級的 `cost` 轉 `money`、`proficiency` 不搬（學技能只花金幣）；`description` 留空，`text` 只用來擷取數值。
- 主動技能：說明有涵蓋全部效果的機率就當 `Chance` 條件，否則每級加 `Chance min(100, 30 + 10·lv)`；`sp` 轉成 SP 消耗、`duration` 轉成各效果的 `rounds`。
- 被動技能：說明沒寫條件的是常駐，原版的 `passiveRate`、`sp`、`duration` 不採用；說明有條件的照主動技能的方式轉。
- 寫在「使敵人無法行動」、追加傷害、對手能力降低、封鎖技能上的機率，轉成那個效果自己的 `chance`。
- `need_sid` 轉成 `prerequisite`；魔劍、魔盾的每種屬性只有一列（原版等級 2～6 是同系列的編號），本作各為 1 級。

### 沒有匯入的紀錄

| 原版 id | 名稱 | 原因 |
|---|---|---|
| 308 | 友情之舞 | 組隊技能：本作沒有隊友 |
| 320 | 物攻命令 | 寵物技能：等寵物系統的調整確定後再做 |
| 321 | 魔攻命令 | 寵物技能：等寵物系統的調整確定後再做 |
| 322 | 戰意驅使 | 寵物技能：等寵物系統的調整確定後再做 |
| 328 | 狂性連結 | 寵物技能：等寵物系統的調整確定後再做 |
| 334 | 魔性連結 | 寵物技能：等寵物系統的調整確定後再做 |
| 394 | 獸靈 | 寵物技能：等寵物系統的調整確定後再做 |
| 520 | 神頌曲 | 組隊技能：本作沒有隊友 |
| 530 | 地獄禮讚 | 組隊技能：本作沒有隊友 |
| 540 | 詐騙 | 組隊技能：本作沒有隊友 |
| 570 | 精密陷阱 | 寵物技能：等寵物系統的調整確定後再做 |
| 578 | 閃電痛擊 | 寵物技能：等寵物系統的調整確定後再做 |

### 沒有搬的欄位

| 原版 id | 名稱 | 欄位與原版值 |
|---|---|---|
| 21 | 連擊 | 「連續攻擊 n 次」是額外的次數，連擊總數 n + 1（與研究文件 at_count = lv + 1 一致） |
| 137 | 滅世 | 原版是目前 HP 降為 (0.5 + 0.05·lv) 倍，本作是消耗最大 HP 的 n%（HP 不夠就不發動） |
| 165 | 魔法連擊 | 「魔法連續攻擊 n 次」是額外的次數，連擊總數 n + 1（與研究文件 mat_count = lv + 1 一致） |
| 171 | 魔力吸收 | 「該回合無法攻擊」沒有搬：目前不做「該回合不攻擊」 |
| 209 | 暴雪 | 「固定攻擊傷害加成」沒寫物攻或魔攻，寫成 Any |
| 215 | 劍雨 | 「固定攻擊傷害加成」沒寫物攻或魔攻，寫成 Any |
| 221 | 星芒 | 研究文件寫 (0.9 − 0.01·lv) 倍；原始碼與說明都是第 1 級 10%、每級 +1%，以說明為準 |
| 235 | 假死 | 原始碼是智力比對手高 +5，否則（含相等）−5；說明寫的「比敵人低」與程式不完全相同，以程式為準 |
| 273 | 犧牲 | 附加傷害原版在物攻×a～b% 之間隨機，本作取中間值 |
| 314 | 鋒針陷阱 | 說明的機率涵蓋全部效果，轉成 Chance 條件，暫停行動寫成 Stun 機率 100 |
| 374 | 燃燒魔力 | 原版 s_master 1：不在學習列表、由任務獎勵取得；本作照職業關聯表也能學 |
| 374 | 燃燒魔力 | 原版被動發動率 27%，本作常駐 |
| 384 | 葬心 | 原版 s_master 1：不在學習列表、由任務獎勵取得；本作照職業關聯表也能學 |
| 404 | 瘟疫的微笑 | 原版 s_master 1：不在學習列表、由任務獎勵取得；本作照職業關聯表也能學 |
| 414 | 斯巴達 | 原版 s_master 1：不在學習列表、由任務獎勵取得；本作照職業關聯表也能學 |
| 424 | 壓制 | 原版 s_master 1：不在學習列表、由任務獎勵取得；本作照職業關聯表也能學 |
| 434 | 施毒 | 原版 s_master 1：不在學習列表、由任務獎勵取得；本作照職業關聯表也能學 |
| 444 | 明王 | 原版 s_master 1：不在學習列表、由任務獎勵取得；本作照職業關聯表也能學 |
| 492 | 華爾滋 | 原版被動發動率 20%，本作常駐 |
| 500 | 毒傷陷阱 | 原版被動發動率 25%，本作常駐 |
| 510 | 正義火雷 | 原版被動發動率 25%，本作常駐 |
| 550 | 石人陣 | 原版被動發動率 28%，本作常駐 |
| 560 | 黑渦 | 原版被動發動率 27%，本作常駐 |
| 588 | 獸騎 | 原版被動發動率 35%，本作常駐 |

## 任務

### 對照方式

- `npc`、`subject`、`body`、`endMessage` 轉 `giver`、`title`、`description`、`completionMessage`；擊殺目標依原版順序轉 `kills`、`needItems` 轉 `deliver`、`petId` 轉 `deliverPet`。
- `job`、`sex`、`requiresMissionId`、`excludesMissionId` 轉 `requirements`；`needSkillId` 轉 `requiredSkill`（回報時才檢查）；`rewardMoney`、`rewardItems`、`rewardSkillId`、`rewardPet` 轉 `rewards`。
- `placeId`：有擊殺目標的是目標所在的地點；沒有的用原版 `areaId`，`areaId` 是 0 或禁區時寫起始地點（只用來顯示）。`storeId`、`repeatable` 沒有搬。
- 每日任務的目標池與報酬池照抄原版 `mission/wog_mission_<id>.php`；271～274 原版報酬是交易所物資（本作沒有），沿用計畫 8 的金錢報酬。
- 任務引用的道具、技能、寵物沒有匯入時，那一項獎勵不給；前置或互斥的任務沒有匯入時，拿掉那項條件。

### 沒有匯入的紀錄

| 原版 id | 名稱 | 原因 |
|---|---|---|
| 130 | 被盜走的清水精靈珠 | 擊殺目標是全域怪（地點 0）：任務要有所在的地點 |
| 268 | 捕捉行動 | 要交的龍人逃犯（monster-435）是任務怪，只能靠捕捉取得；本作沒有捕捉，後面的 269 改接 267（2026-12-14 pet-region-eggs） |
| 341 | 新人入門2 | 教怎麼用捕捉器抓寵物：本作沒有捕捉，寵物改由地區蛋與任務取得（2026-12-14 pet-region-eggs） |

### 沒有搬的欄位

| 原版 id | 名稱 | 欄位與原版值 |
|---|---|---|
| 21 | 封印黑沼力量 | requiresMissionId 是自己（21），拿掉 |
| 73 | 寵物之夢 | 寵物獎勵的原版倍率 50 沒有匯入：`rewards.pet.level` 是寵物等級，先給 1（2026-12-14 pet-battle-revamp） |
| 131 | 失去光芒的精靈珠 | requiresMissionId 130 沒有匯入，拿掉這項條件 |
| 168 | 遺忘之地 | 寵物獎勵的原版倍率 250 沒有匯入：`rewards.pet.level` 是寵物等級，先給 1（2026-12-14 pet-battle-revamp） |
| 182 | 變髮革命 | 寵物獎勵 monster-232 沒有匯入或是任務怪，不給 |
| 190 | 新丁召集(4) | requiresMissionId 是自己（190），拿掉 |
| 192 | 未完成的遺願 | 寵物獎勵 monster-324 沒有匯入或是任務怪，不給 |
| 223 | [每日]寵物捕捉任務 | 報酬池的 item-1422 沒有匯入，不給 |
| 223 | [每日]寵物捕捉任務 | 報酬池的 item-1422 沒有匯入，不給 |
| 223 | [每日]寵物捕捉任務 | 報酬池的 item-1422 沒有匯入，不給 |
| 223 | [每日]寵物捕捉任務 | 報酬池的 item-1422 沒有匯入，不給 |
| 225 | [每日]近郊獵補任務 | 報酬池的 item-1423 沒有匯入，不給 |
| 225 | [每日]近郊獵補任務 | 報酬池的 item-1423 沒有匯入，不給 |
| 225 | [每日]近郊獵補任務 | 報酬池的 item-1423 沒有匯入，不給 |
| 225 | [每日]近郊獵補任務 | 報酬池的 item-1423 沒有匯入，不給 |
| 225 | [每日]近郊獵補任務 | 報酬池的 item-1423 沒有匯入，不給 |
| 240 | 狂戰士修煉(無我) | 技能獎勵 356 沒有匯入或不是第 1 級，不給 |
| 241 | 狂戰士修煉(滅世) | 技能獎勵 357 沒有匯入或不是第 1 級，不給 |
| 242 | 騎士修煉(反擊) | 技能獎勵 358 沒有匯入或不是第 1 級，不給 |
| 243 | 騎士修煉(仁義) | 技能獎勵 359 沒有匯入或不是第 1 級，不給 |
| 244 | 魔導師修煉(弱化詛咒) | 技能獎勵 360 沒有匯入或不是第 1 級，不給 |
| 245 | 魔導師修煉(精靈之力) | 技能獎勵 361 沒有匯入或不是第 1 級，不給 |
| 246 | 風水師修煉(劍雨) | 技能獎勵 362 沒有匯入或不是第 1 級，不給 |
| 247 | 風水師修煉(星芒) | 技能獎勵 363 沒有匯入或不是第 1 級，不給 |
| 248 | 風水師修煉(屬性迫害) | 技能獎勵 364 沒有匯入或不是第 1 級，不給 |
| 249 | 刺客修煉(背襲) | 技能獎勵 365 沒有匯入或不是第 1 級，不給 |
| 250 | 刺客修煉(暗器) | 技能獎勵 366 沒有匯入或不是第 1 級，不給 |
| 251 | 武術家修煉(氣波) | 技能獎勵 367 沒有匯入或不是第 1 級，不給 |
| 252 | 武術家修煉(犧牲) | 技能獎勵 368 沒有匯入或不是第 1 級，不給 |
| 253 | 舞者修煉(毀滅之舞) | 技能獎勵 369 沒有匯入或不是第 1 級，不給 |
| 254 | 舞者修煉(友情之舞) | 技能獎勵 370 沒有匯入或不是第 1 級，不給 |
| 255 | 獸師修煉(戰意驅使) | 技能獎勵 371 沒有匯入或不是第 1 級，不給 |
| 256 | 獸師修煉(狂性連結) | 技能獎勵 372 沒有匯入或不是第 1 級，不給 |
| 257 | 獸師修煉(魔性連結) | 技能獎勵 373 沒有匯入或不是第 1 級，不給 |
| 259 | 獸師修煉(獸靈) | 技能獎勵 394 沒有匯入或不是第 1 級，不給 |
| 265 | 末日的尾端(9) | 寵物獎勵的原版倍率 450 沒有匯入：`rewards.pet.level` 是寵物等級，先給 1（2026-12-14 pet-battle-revamp） |
| 275 | 瘟疫的微笑 | 技能獎勵 skill-404 不是任務職業能學的技能，不給 |
| 312 | 血之監視者 | 寵物獎勵的原版倍率 530 沒有匯入：`rewards.pet.level` 是寵物等級，先給 1（2026-12-14 pet-battle-revamp） |
| 325 | 背叛與憎恨(1) | needSkillId 324：技能沒有匯入，拿掉這項條件 |
| 345 | 城鎮復甦計畫 - 商業篇 | 獎勵 item-2277 5次行動藥水 沒有匯入，不給 |
| 345 | 城鎮復甦計畫 - 商業篇 | 獎勵 item-1424 青銅製寶石箱 沒有匯入，不給 |

## 配方

### 對照方式

- 成品與材料改引用 `item-<id>`；`amount` 轉 `resultQuantity`、`count` 轉 `quantity`。
- `requiresMissionId` 轉 `requiredMissionId`：原版只要接過任務，本作要完成才能合成。

### 沒有匯入的紀錄

| 原版 id | 名稱 | 原因 |
|---|---|---|
| 168 | 8格倉庫櫃 | 產出倉庫櫃：2026-12-02 bag-expansion-rules 拿掉倉庫，配方一起刪 |
| 169 | 12格倉庫櫃 | 產出倉庫櫃：2026-12-02 bag-expansion-rules 拿掉倉庫，配方一起刪 |
| 170 | 17格倉庫櫃 | 產出倉庫櫃：2026-12-02 bag-expansion-rules 拿掉倉庫，配方一起刪 |

### 沒有搬的欄位

| 原版 id | 名稱 | 欄位與原版值 |
|---|---|---|
| 162 | 活泉石 | 原版的任務配方：本作沒有任務配方，一般就能用 |
| 163 | 聖者之車 | 原版的任務配方：本作沒有任務配方，一般就能用 |
| 171 | 翡翠小瓶 | 原版的任務配方：本作沒有任務配方，一般就能用 |
| 172 | 顯影溶劑 | 原版的任務配方：本作沒有任務配方，一般就能用 |
| 173 | 光之粉 | 原版的任務配方：本作沒有任務配方，一般就能用 |

## 傭兵

### 對照方式

- `me_count` 轉 `fights`，金錢、道具、經驗的比例照搬，`me_die` 轉 `deathCost`；`me_status` 1 的不在商店賣，`price` 寫 null（只能在勳章所兌換）。

## 勳章所

### 對照方式

- `h_1`～`h_5` 依序是大陸、王國、雨林、王城、白銀勳章（`item-1304`～`item-1307`、`item-2222`）。
- 傭兵商品的 `itemId` 是傭兵編號，轉成 `mercenaryId`；其餘商品轉成 `itemId`，`count` 轉 `quantity`。

### 沒有匯入的紀錄

| 原版 id | 名稱 | 原因 |
|---|---|---|
| 85 | 堅固腿甲（1481） | 類型 0：原版的勳章所沒有這個分頁，兌換不到 |
| 86 | 守護軍腿甲（1482） | 類型 0：原版的勳章所沒有這個分頁，兌換不到 |
| 135 | 魔法捕捉器（2236） | 捕捉道具：本作沒有捕捉，寵物改由地區蛋與任務取得（2026-12-14 pet-region-eggs） |

## 中央大陸怪物重做移出的紀錄

匯入過、後來因為中央大陸四個地點的一般怪重做（central-continent-monsters）而移出正式內容的紀錄；清單與原本的內容見 `docs/spectra/changes/central-continent-monsters/removed-missions.md`（封存後在 archive 底下）。這些紀錄不列進上面各節「沒有匯入的紀錄」的表。

- 直接用到被移除的舊怪（擊殺目標、要交的寵物、獎勵的寵物）的任務：`mission-16`、`mission-29`、`mission-39`、`mission-53`、`mission-94`、`mission-102`、`mission-168`、`mission-219`、`mission-227`、`mission-228`、`mission-230`、`mission-231`、`mission-233`、`mission-235`、`mission-265`、`mission-281`
- 前置任務被移出、一路連下去的任務：`mission-183`、`mission-192`、`mission-234`、`mission-236`、`mission-237`、`mission-261`、`mission-262`、`mission-263`、`mission-264`、`mission-275`、`mission-276`、`mission-277`、`mission-278`、`mission-279`、`mission-280`、`mission-282`、`mission-283`、`mission-284`、`mission-285`、`mission-342`、`mission-343`、`mission-344`、`mission-345`
- 要交的道具只有被移出的任務會給、因此交不出來的任務：`mission-35`、`mission-98`、`mission-182`
- 只為上面這些任務存在的任務怪（連同遭遇列與技能列）：`monster-410`、`monster-429`、`monster-430`、`monster-431`、`monster-432`、`monster-439`、`monster-440`、`monster-441`
- 中央平原（地點 1）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-1`、`monster-2`、`monster-3`、`monster-4`、`monster-5`、`monster-6`、`monster-9`、`monster-11`、`monster-14`、`monster-47`、`monster-48`、`monster-49`、`monster-50`、`monster-51`、`monster-100`、`monster-138`、`monster-226`
- 黑暗沼澤（地點 3）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-15`、`monster-16`、`monster-17`、`monster-22`、`monster-23`、`monster-24`、`monster-25`、`monster-26`、`monster-27`、`monster-30`、`monster-31`、`monster-60`、`monster-61`、`monster-62`、`monster-102`、`monster-103`、`monster-105`、`monster-139`
- 王者之路（地點 7）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-79`、`monster-82`、`monster-83`、`monster-84`、`monster-85`、`monster-86`、`monster-87`、`monster-88`、`monster-89`、`monster-90`、`monster-91`、`monster-92`、`monster-93`、`monster-94`、`monster-95`、`monster-96`、`monster-97`、`monster-98`、`monster-99`、`monster-111`、`monster-112`、`monster-128`、`monster-286`、`monster-291`、`monster-400`、`monster-403`、`monster-406`
- 水晶之間（地點 13）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-166`、`monster-167`、`monster-168`、`monster-169`、`monster-170`、`monster-171`、`monster-172`、`monster-173`、`monster-174`、`monster-175`、`monster-176`、`monster-177`、`monster-178`、`monster-179`、`monster-180`、`monster-219`、`monster-254`、`monster-267`、`monster-339`、`monster-401`、`monster-404`、`monster-408`

## 魔法王國怪物重做移出的紀錄

匯入過、後來因為魔法王國四個地點的怪物重做（magic-kingdom-monsters）而移出正式內容的紀錄；任務的清單與原本的內容見 `docs/spectra/changes/magic-kingdom-monsters/removed-missions.md`（封存後在 archive 底下）。這些紀錄不列進上面各節「沒有匯入的紀錄」的表。

- 任務、任務怪與帶任務前置的配方整類移出，不逐筆列：全部 275 個任務（一般 267 個、每日 8 個）、88 隻屬於任務的怪物與 NPC（連同遭遇列與技能列）、`recipe-174`～`recipe-196` 這 23 個配方。原因：怪物重做後擊殺目標與要交的道具大多對不上，等怪物都分配好再重新安排任務；任務的規則不變，上面「任務」「怪物」「配方」各節的記載也留著
- 試鍊洞窟（地點 2）的舊一般怪（連同遭遇列與技能列；非裝備的掉落併進地點的掉落表或稀有怪）：`monster-7`、`monster-8`、`monster-12`、`monster-18`、`monster-19`、`monster-20`、`monster-21`、`monster-63`、`monster-64`、`monster-101`、`monster-104`、`monster-140`
- 幻獸森林（地點 8）的舊一般怪（連同遭遇列與技能列；非裝備的掉落併進地點的掉落表或稀有怪）：`monster-113`、`monster-114`、`monster-115`、`monster-116`、`monster-117`、`monster-118`、`monster-119`、`monster-120`、`monster-121`、`monster-122`、`monster-124`、`monster-125`、`monster-126`、`monster-127`、`monster-193`、`monster-255`、`monster-292`、`monster-332`
- 天空之城（地點 12）的舊一般怪（連同遭遇列與技能列；非裝備的掉落併進地點的掉落表或稀有怪）：`monster-160`、`monster-161`、`monster-162`、`monster-163`、`monster-164`、`monster-181`、`monster-182`、`monster-183`、`monster-194`、`monster-195`、`monster-470`、`monster-471`、`monster-472`、`monster-474`、`monster-482`、`monster-484`
- 最果之島（地點 15）的舊一般怪（連同遭遇列與技能列；非裝備的掉落併進地點的掉落表或稀有怪）：`monster-237`、`monster-238`、`monster-239`、`monster-240`、`monster-241`、`monster-242`、`monster-243`、`monster-244`、`monster-245`、`monster-246`、`monster-247`、`monster-248`、`monster-249`、`monster-250`、`monster-251`、`monster-269`、`monster-294`、`monster-333`、`monster-407`、`monster-409`
- 全域怪不死小白（連同唯一一列地點 0 的遭遇列與技能列；只掉商店有賣的 50HP回復劑，不併掉落）：`monster-192`

## 蠻荒邊境怪物重做移出的紀錄

匯入過、後來因為第三大區四個地點的怪物重做（wild-frontier-monsters）而移出正式內容的紀錄。這些紀錄不列進上面「怪物」一節「沒有匯入的紀錄」的表。同一次也改了名：大區「熱帶雨林」改成「蠻荒邊境」，地點 9「星河異界」改成「星落河谷」（分區依序是流星之丘、銀砂河灘、三角洲、河源裂谷），編號都不變。

- 迷霧森林（地點 4）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-10`、`monster-28`、`monster-29`、`monster-33`、`monster-34`、`monster-35`、`monster-36`、`monster-37`、`monster-38`、`monster-39`、`monster-56`、`monster-57`、`monster-58`、`monster-59`、`monster-106`、`monster-107`、`monster-189`、`monster-236`
- 無淵洞窟（地點 11）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-149`、`monster-150`、`monster-151`、`monster-152`、`monster-153`、`monster-154`、`monster-155`、`monster-156`、`monster-157`、`monster-158`、`monster-187`、`monster-188`、`monster-335`、`monster-337`
- 冷峰寒地（地點 16）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-299`、`monster-300`、`monster-301`、`monster-302`、`monster-303`、`monster-304`、`monster-305`、`monster-306`、`monster-307`、`monster-308`、`monster-309`、`monster-310`、`monster-311`、`monster-312`
- 星落河谷（地點 9）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-123`、`monster-129`、`monster-131`、`monster-132`、`monster-133`、`monster-134`、`monster-135`、`monster-136`、`monster-137`、`monster-184`、`monster-185`、`monster-186`、`monster-340`

## 末日王城怪物重做移出的紀錄

匯入過、後來因為第四大區五個地點的怪物重做（doom-kingdom-monsters）而移出正式內容的紀錄。這些紀錄不列進上面「怪物」一節「沒有匯入的紀錄」的表。大區、地點與分區的名稱都沒有改。

- 灼熱荒漠（地點 10）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-141`、`monster-142`、`monster-143`、`monster-144`、`monster-145`、`monster-146`、`monster-147`、`monster-148`、`monster-159`、`monster-165`、`monster-228`、`monster-290`、`monster-323`、`monster-327`
- 古代遺跡（地點 5）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-13`、`monster-40`、`monster-41`、`monster-42`、`monster-43`、`monster-44`、`monster-45`、`monster-53`、`monster-55`、`monster-65`、`monster-66`、`monster-67`、`monster-190`、`monster-225`
- 久遠戰場（地點 6）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-32`、`monster-46`、`monster-52`、`monster-54`、`monster-68`、`monster-69`、`monster-70`、`monster-71`、`monster-72`、`monster-73`、`monster-74`、`monster-75`、`monster-76`、`monster-77`、`monster-78`、`monster-80`、`monster-81`、`monster-108`、`monster-109`、`monster-110`、`monster-191`、`monster-270`、`monster-399`、`monster-402`、`monster-405`
- 失落古船（地點 14）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-196`、`monster-197`、`monster-198`、`monster-199`、`monster-200`、`monster-201`、`monster-202`、`monster-203`、`monster-204`、`monster-205`、`monster-206`、`monster-207`、`monster-208`、`monster-209`、`monster-210`、`monster-211`、`monster-235`、`monster-252`
- 血之魔域（地點 21）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-413`、`monster-414`、`monster-415`、`monster-416`、`monster-417`、`monster-418`、`monster-419`、`monster-420`、`monster-421`、`monster-422`、`monster-423`、`monster-424`、`monster-425`、`monster-426`、`monster-427`、`monster-428`

## 禁區怪物重做移出的紀錄

匯入過、後來因為第五大區四個地點的怪物重做（restricted-zone-monsters）而移出正式內容的紀錄。這些紀錄不列進上面「怪物」一節「沒有匯入的紀錄」的表。大區、地點與分區的名稱都沒有改。移出之後正式內容裡沒有原版怪物。

- 廢棄洞窟（地點 17）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-341`、`monster-342`、`monster-343`、`monster-344`、`monster-345`、`monster-346`、`monster-347`、`monster-348`、`monster-349`、`monster-350`、`monster-351`、`monster-352`、`monster-380`
- 日沒碉堡（地點 18）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-353`、`monster-354`、`monster-355`、`monster-356`、`monster-357`、`monster-358`、`monster-359`、`monster-360`、`monster-361`、`monster-362`、`monster-363`、`monster-364`、`monster-381`、`monster-382`、`monster-383`
- 靜止之城（地點 19）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-365`、`monster-366`、`monster-367`、`monster-368`、`monster-369`、`monster-370`、`monster-371`、`monster-372`、`monster-373`、`monster-374`、`monster-375`、`monster-376`、`monster-377`、`monster-378`、`monster-379`
- 黑曜神廟（地點 20）的舊一般怪（連同遭遇列與技能列；掉落併進地點的掉落表或稀有怪）：`monster-384`、`monster-385`、`monster-386`、`monster-387`、`monster-388`、`monster-389`、`monster-390`、`monster-391`、`monster-392`、`monster-393`、`monster-394`、`monster-395`、`monster-396`、`monster-397`、`monster-398`

## 沒有用途的材料移出的紀錄

匯入過、後來因為沒有任何合成配方或規則使用而移出正式內容的 113 項材料與三條配方（remove-unused-materials）。多數是原版的任務道具，任務全部移除後就沒有用途。存檔背包裡的由 migration 刪除，不補償。

- 沒有來源的 74 項：`item-401` 泡泡龍的戲服、`item-405` 王城補給品、`item-413` 古代文物、`item-415` 遺跡調查員證書、`item-418` 性感照片、`item-419` 生髮水、`item-420` 魔界邀請函、`item-422` 莉吉亞的遺作、`item-423` 沙漠之鷹、`item-424` 毒蠍石、`item-426` 大地精靈珠、`item-427` 清水精靈珠、`item-428` 烈火精靈珠、`item-429` 巨木精靈珠、`item-430` 旋風精靈珠、`item-431` 猛毒精靈珠、`item-435` 真實水晶、`item-436` 幻獸的記憶、`item-440` 英雄書、`item-442` 白輪蛋撻、`item-443` 炸雞腿、`item-444` 元素溶劑、`item-445` 莉吉亞的遺物、`item-447` 虛擬形象卷、`item-450` 玻璃杯、`item-485` 新式炸藥、`item-492` 萬用船票、`item-495` 內裂火藥的構想、`item-496` 內裂火藥、`item-498` 美白面膜、`item-503` 秘密文件(白)、`item-504` 秘密文件(赤)、`item-505` 秘密文件(綠)、`item-509` 舊羊皮紙、`item-510` 顯影溶液、`item-514` 固希爾的解約證明、`item-518` 艾亞斯詩集、`item-519` 石翼鱗片、`item-520` 祕術水晶、`item-521` 記憶碎片、`item-522` 黯淡的清水精靈珠、`item-529` 暗樹調查報告、`item-530` 迪克地圖、`item-531` 科本林地圖、`item-545` 挖掘隊補給品、`item-563` 半成品蛋撻、`item-566` 雨林咖啡豆、`item-1281` 荒城記憶、`item-1283` 魔之救贖、`item-1294` 深黑通商證明、`item-1334` 神秘碎片、`item-1836` 魔源封印書、`item-1842` 滅心能量、`item-1843` 劍之堡壘、`item-1844` 魔嵐、`item-1845` 迪安姆錢包、`item-1846` 神木根、`item-1847` 李小龍道服、`item-1848` 花蝴蝶、`item-1849` 獸王皮革、`item-2223` 瓦勒的右眼、`item-2225` 萬靈藥、`item-2226` 幻生素、`item-2264` 聖誕禮物、`item-3258` 復仇之心、`item-3259` 上古之魂、`item-3260` 黑暗魔力、`item-3261` 戰龍之魂、`item-3262` 黑夜之影、`item-3263` 巨狼之血、`item-3264` 嚎魂之願、`item-3265` 時空碎片、`item-3267` 狂氣之星、`item-3301` 玉鋼
- 原本會掉落的 36 項（連同掉落表裡的項目）：`item-369` 布鞋、`item-407` 暗之刃印記、`item-434` 空白書．絢雲、`item-452` 五線譜、`item-463` 風之詩集、`item-464` 花之詩集、`item-465` 雪之詩集、`item-466` 月之詩集、`item-467` 奇之詩集、`item-468` 山之詩集、`item-469` 異之詩集、`item-470` 水之詩集、`item-471` 春之詩集、`item-472` 夏之詩集、`item-473` 秋之詩集、`item-474` 冬之詩集、`item-475` 炎之詩集、`item-477` 砂之詩集、`item-479` 火藥成分配合表、`item-480` 新式火藥劑量表、`item-535` 戰役石板、`item-1290` 魔法地圖、`item-1855` 魔導心得書LV1、`item-1859` 舞者心得書LV1、`item-1860` 獸師心得書LV1、`item-3293` 認證卡、`item-3294` IC控制卡、`item-3295` 血之證明、`item-3296` 瘟疫殭屍的毒液、`item-3297` 米陶諾斯的角、`item-3298` 死亡骷髏的頭、`item-3299` 史萊姆之眼、`item-3300` 黃昏之鑰、`item-3303` 戰神之矛、`item-3304` 天堂鳥肉、`item-3306` 證明勳章
- 原本能合成的 3 項：`item-1302` 聖者之車、`item-2228` 翡翠小瓶、`item-2231` 光之粉
- 產物是上面三項的配方：`recipe-163` 聖者之車、`recipe-171` 翡翠小瓶、`recipe-173` 光之粉

## 保留的自訂內容

- `stone-box` 魔石寶箱：原版寶石箱的分級對不上本作寶箱（只開 boxClass 1），沒有匯入
- `large-stone-box` 大魔石寶箱：同上，一次開 2 顆
- `refine-box` 精鍊寶盒：原版沒有開出精鍊石的道具
- 地區蛋 `region-egg-1`、`region-egg-2`、`region-egg-3`、`region-egg-4`、`region-egg-5`、`region-egg-6`、`region-egg-7`、`region-egg-8`、`region-egg-9`、`region-egg-10`、`region-egg-11`、`region-egg-12`、`region-egg-13`、`region-egg-14`、`region-egg-15`、`region-egg-16`、`region-egg-17`、`region-egg-18`、`region-egg-19`、`region-egg-20`、`region-egg-21`：每個地點一顆、只孵得出該地點的怪，取代原版的捕捉（2026-12-14 pet-region-eggs）
- `safe-refine-stone` 安全精鍊石：原版的 2284 不在匯出的資料裡
- `bag-expansion-ticket` 背包擴充券：取代原版 2～6 格背包，指定分類 +5 格（2026-12-02 bag-expansion-rules）
- `honour-stone-box`：兌換保留的自訂道具 `stone-box`
- `honour-large-stone-box`：兌換保留的自訂道具 `large-stone-box`
- `honour-refine-box`：兌換保留的自訂道具 `refine-box`
- `inn.json`：旅館房型與價格，原版沒有對應的資料表
- `world.json` 的 `areas`、`recommended`、`startingPlaceId`、`startingSubPlace`：`wog_area_lv` 與地點 id 不同，只當參考
- 怪物專用技能 `skill-1001`、`skill-1002`、`skill-1003`、`skill-1004`、`skill-1005`、`skill-1006`、`skill-1007`、`skill-1008`、`skill-1009`、`skill-1010`、`skill-1011`：中央大陸重做的怪物用，沒有職業教（central-continent-monsters）
- 怪物專用技能 `skill-1012`、`skill-1013`、`skill-1014`、`skill-1015`、`skill-1016`、`skill-1017`、`skill-1018`、`skill-1019`、`skill-1020`、`skill-1021`、`skill-1022`、`skill-1023`、`skill-1024`、`skill-1025`、`skill-1026`、`skill-1027`、`skill-1028`、`skill-1029`、`skill-1030`：魔法王國重做的怪物用，沒有職業教（magic-kingdom-monsters）
- 怪物專用技能 `skill-1031`、`skill-1032`、`skill-1033`、`skill-1034`、`skill-1035`、`skill-1036`、`skill-1037`、`skill-1038`、`skill-1039`、`skill-1040`、`skill-1041`、`skill-1042`、`skill-1043`、`skill-1044`、`skill-1045`：蠻荒邊境重做的怪物用，沒有職業教（wild-frontier-monsters）
- 怪物專用技能 `skill-1046`、`skill-1047`、`skill-1048`、`skill-1049`、`skill-1050`、`skill-1051`、`skill-1052`、`skill-1053`、`skill-1054`、`skill-1055`、`skill-1056`、`skill-1057`、`skill-1058`、`skill-1059`、`skill-1060`、`skill-1061`、`skill-1062`、`skill-1063`、`skill-1064`：末日王城重做的怪物用，沒有職業教（doom-kingdom-monsters）
- 怪物專用技能 `skill-1065`、`skill-1066`、`skill-1067`、`skill-1068`、`skill-1069`、`skill-1070`、`skill-1071`、`skill-1072`、`skill-1073`、`skill-1074`、`skill-1075`、`skill-1076`、`skill-1077`、`skill-1078`、`skill-1079`、`skill-1080`、`skill-1081`、`skill-1082`、`skill-1083`、`skill-1084`、`skill-1085`、`skill-1086`、`skill-1087`：禁區重做的怪物用，沒有職業教（restricted-zone-monsters）
- 中央大陸重做的怪物 `monster-1001`、`monster-1002`、`monster-1003`、`monster-1004`、`monster-1005`、`monster-1006`、`monster-1007`、`monster-1008`、`monster-1009`、`monster-1010`、`monster-1011`、`monster-1012`、`monster-1013`、`monster-1014`、`monster-1015`、`monster-1016`、`monster-1017`、`monster-1018`、`monster-1019`、`monster-1020`、`monster-1021`、`monster-1022`、`monster-1023`、`monster-1024`、`monster-1025`、`monster-1026`、`monster-1027`、`monster-1028`、`monster-1029`、`monster-1030`、`monster-1031`、`monster-1032`、`monster-1033`、`monster-1034`、`monster-1035`、`monster-1036`、`monster-1037`、`monster-1038`、`monster-1039`、`monster-1040`、`monster-1041`、`monster-1042`、`monster-1043`：取代四個地點原本的一般怪，原版沒有對應的紀錄（central-continent-monsters）
- 魔法王國重做的怪物 `monster-1044`、`monster-1045`、`monster-1046`、`monster-1047`、`monster-1048`、`monster-1049`、`monster-1050`、`monster-1051`、`monster-1052`、`monster-1053`、`monster-1054`、`monster-1055`、`monster-1056`、`monster-1057`、`monster-1058`、`monster-1059`、`monster-1060`、`monster-1061`、`monster-1062`、`monster-1063`、`monster-1064`、`monster-1065`、`monster-1066`、`monster-1067`、`monster-1068`、`monster-1069`、`monster-1070`、`monster-1071`、`monster-1072`、`monster-1073`、`monster-1074`、`monster-1075`、`monster-1076`、`monster-1077`、`monster-1078`、`monster-1079`、`monster-1080`、`monster-1081`、`monster-1082`、`monster-1083`：取代四個地點原本的一般怪與全域怪，原版沒有對應的紀錄（magic-kingdom-monsters）
- 蠻荒邊境重做的怪物 `monster-1084`、`monster-1085`、`monster-1086`、`monster-1087`、`monster-1088`、`monster-1089`、`monster-1090`、`monster-1091`、`monster-1092`、`monster-1093`、`monster-1094`、`monster-1095`、`monster-1096`、`monster-1097`、`monster-1098`、`monster-1099`、`monster-1100`、`monster-1101`、`monster-1102`、`monster-1103`、`monster-1104`、`monster-1105`、`monster-1106`、`monster-1107`、`monster-1108`、`monster-1109`、`monster-1110`、`monster-1111`、`monster-1112`、`monster-1113`、`monster-1114`、`monster-1115`、`monster-1116`、`monster-1117`、`monster-1118`、`monster-1119`、`monster-1120`、`monster-1121`、`monster-1122`、`monster-1123`：取代四個地點原本的一般怪，原版沒有對應的紀錄（wild-frontier-monsters）
- 末日王城重做的怪物 `monster-1124`、`monster-1125`、`monster-1126`、`monster-1127`、`monster-1128`、`monster-1129`、`monster-1130`、`monster-1131`、`monster-1132`、`monster-1133`、`monster-1134`、`monster-1135`、`monster-1136`、`monster-1137`、`monster-1138`、`monster-1139`、`monster-1140`、`monster-1141`、`monster-1142`、`monster-1143`、`monster-1144`、`monster-1145`、`monster-1146`、`monster-1147`、`monster-1148`、`monster-1149`、`monster-1150`、`monster-1151`、`monster-1152`、`monster-1153`、`monster-1154`、`monster-1155`、`monster-1156`、`monster-1157`、`monster-1158`、`monster-1159`、`monster-1160`、`monster-1161`、`monster-1162`、`monster-1163`、`monster-1164`、`monster-1165`、`monster-1166`、`monster-1167`、`monster-1168`、`monster-1169`、`monster-1170`、`monster-1171`、`monster-1172`、`monster-1173`：取代五個地點原本的一般怪，原版沒有對應的紀錄（doom-kingdom-monsters）
- 禁區重做的怪物 `monster-1174`、`monster-1175`、`monster-1176`、`monster-1177`、`monster-1178`、`monster-1179`、`monster-1180`、`monster-1181`、`monster-1182`、`monster-1183`、`monster-1184`、`monster-1185`、`monster-1186`、`monster-1187`、`monster-1188`、`monster-1189`、`monster-1190`、`monster-1191`、`monster-1192`、`monster-1193`、`monster-1194`、`monster-1195`、`monster-1196`、`monster-1197`、`monster-1198`、`monster-1199`、`monster-1200`、`monster-1201`、`monster-1202`、`monster-1203`、`monster-1204`、`monster-1205`、`monster-1206`、`monster-1207`、`monster-1208`、`monster-1209`、`monster-1210`、`monster-1211`：取代四個地點原本的一般怪，原版沒有對應的紀錄（restricted-zone-monsters）
