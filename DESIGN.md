---
version: alpha
name: 無盡戰記 Endless Battle Online
description: 手繪水彩的單人放置 RPG；場景與人物是手繪圖，介面是全遊戲共用的一套元件。
colors:
  primary-50: "#f0f5fc"
  primary-100: "#e3effe"
  primary-150: "#cee2fe"
  primary-200: "#afcdf6"
  primary-300: "#81aae1"
  primary-400: "#628cc6"
  primary-500: "#426faa"
  primary-600: "#23518f"
  primary-700: "#063575"
  primary-800: "#02295c"
  primary-850: "#02214a"
  primary-900: "#021b39"
  primary-950: "#01142e"
  primary-1000: "#010f23"
  secondary-50: "#fdf9ef"
  secondary-100: "#f6ecd8"
  secondary-200: "#ead9b6"
  secondary-300: "#d3bc92"
  secondary-400: "#b39a70"
  secondary-500: "#8a6a40"
  secondary-600: "#6a4a2c"
  secondary-700: "#5a3a1c"
  secondary-800: "#3a2410"
  secondary-900: "#2a1a0c"
  tertiary-50: "#fff6e0"
  tertiary-100: "#fbe8bf"
  tertiary-200: "#f0cf8a"
  tertiary-300: "#e0b870"
  tertiary-400: "#c9a464"
  tertiary-500: "#a8742a"
  tertiary-600: "#86591c"
  tertiary-700: "#674313"
  tertiary-800: "#4a2f0c"
  tertiary-900: "#312007"
  grey-50: "#f7f5f1"
  grey-100: "#ece9e3"
  grey-200: "#dad5cc"
  grey-300: "#c1baae"
  grey-400: "#a39b8e"
  grey-500: "#837b6f"
  grey-600: "#675f55"
  grey-700: "#4e4840"
  grey-800: "#36312b"
  grey-900: "#231f1b"
  error-50: "#fbede7"
  error-100: "#f5d8cc"
  error-200: "#e6b8a6"
  error-300: "#d98f78"
  error-400: "#c4604a"
  error-500: "#a8321e"
  error-600: "#8a2a1a"
  error-700: "#6d1f13"
  error-800: "#52160d"
  error-900: "#3a0f08"
  warning-50: "#fff3e4"
  warning-100: "#fde2c2"
  warning-200: "#f9c78e"
  warning-300: "#f2a758"
  warning-400: "#e4862b"
  warning-500: "#c96a12"
  warning-600: "#a5530c"
  warning-700: "#7e3f0b"
  warning-800: "#5a2d09"
  warning-900: "#3b1d06"
  info-50: "#e8f5f7"
  info-100: "#c9e6eb"
  info-200: "#9ccfd8"
  info-300: "#68b3c0"
  info-400: "#3c95a5"
  info-500: "#23798a"
  info-600: "#1a6070"
  info-700: "#154b58"
  info-800: "#103943"
  info-900: "#0b272e"
  success-50: "#edf5e9"
  success-100: "#d5e8cd"
  success-200: "#b0d2a3"
  success-300: "#85b775"
  success-400: "#5f9a50"
  success-500: "#447d38"
  success-600: "#34642b"
  success-700: "#284d22"
  success-800: "#1d3819"
  success-900: "#132611"
typography:
  title:
    fontFamily: Noto Serif TC
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.4
  item-name:
    fontFamily: Noto Serif TC
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.5
  button:
    fontFamily: Noto Serif TC
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: 0.06em
  dialogue:
    fontFamily: Noto Sans TC
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.65
  body:
    fontFamily: Noto Sans TC
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.45
  money:
    fontFamily: Noto Sans TC
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1.5
  level:
    fontFamily: Cinzel
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1.6
    letterSpacing: 0.08em
components:
  button-primary:
    backgroundColor: "{colors.primary-600}"
    textColor: "{colors.secondary-50}"
    typography: "{typography.button}"
    height: 44px
  button-primary-hover:
    backgroundColor: "{colors.primary-500}"
  button-primary-pressed:
    backgroundColor: "{colors.primary-700}"
  button-secondary:
    backgroundColor: "{colors.secondary-100}"
    textColor: "{colors.secondary-900}"
    typography: "{typography.button}"
    height: 44px
  button-secondary-hover:
    backgroundColor: "{colors.secondary-50}"
  button-secondary-pressed:
    backgroundColor: "{colors.secondary-200}"
  button-disabled:
    backgroundColor: "{colors.grey-200}"
    textColor: "{colors.grey-400}"
---

# 無盡戰記 設計準則

適用遊戲前端 `frontend`，`admin` 不適用。這裡只寫使用者定案的事；沒寫到的先問，不要自己補規則。

| 內容 | 看哪裡 |
| --- | --- |
| 每個元件的尺寸、狀態、動態 | 畫布「EBO 畫面 Redesign」的「共用元件」頁 |
| 元件怎麼組成一頁 | 畫布「EBO 設計」的「試做」頁：旅館、商店、裝備與背包、鐵舖、同伴、勳章所、任務板、神殿、角色、建立角色、標題；資訊頁是另一塊板子 InfoFit |
| 舞台大小與縮放 | `docs/spectra/specs/screen-layout/spec.md` |

舊頁面還是舊樣式，改到那一頁才換成新的。

## 兩條準則

1. **手繪物件風**：場景、人物、道具、插圖用墨線加水彩的手繪圖。
2. **不寫操作說明**：沒有「點…」「滑…」「選…」開頭的句子，也沒有功能介紹句。看不出怎麼操作就改版面。

## 介面

- 全遊戲用同一套介面元件，不為單一頁面另做一種。頁面的特色交給場景和人物。
- 乾淨整齊，線條不抖。
- 同一頁的東西重要程度不同，就用位置和大小分開：正在進行的固定在最上面，可以選的在下面，看紀錄的縮成小按鈕。不要平放成並排的分頁。
- 先用現有元件；缺了才設計新的，定案後放進「共用元件」頁。
- 元件的顏色用半透明的材質圖疊在色票底色上，換顏色不用重新產圖。

## 顏色

- 八組色票：primary 藍、secondary 紙墨、tertiary 金黃、grey 暖灰、error、warning、info、success。
- 色票不綁用途。每個元件寫明哪個部位用哪個顏色哪一階，例如 `bg-primary-600`、`text-secondary-50`。
- 只用色票裡的顏色，加上黑色半透明。

## 字型

- 標題、名稱、按鈕：Noto Serif TC。內文、數值、金額：Noto Sans TC。等級標籤：Cinzel。

## 跟 NPC 對話的頁面

- 說話、確認：人物＋對話框在前層，後面壓暗。選東西：對話收起，換成黑色半透明的清單。
- 景深：對話層開著時後面失焦——背景圖模糊 4px、亮度 0.8、飽和度 0.92、以中心放大 1.05，清單面板模糊 3px，壓暗是 `secondary-900` 42%（招呼、入口選單不壓暗，背景一樣失焦）；人物、對話框、選項、卡片與頁面的返回鈕、金錢保持清楚。過場 0.2 秒，減少動態時直接切換。背景用 kit 的 `SceneBackground`，面板用 kit 的 `Panel` 就會自動套用。
- 選了東西之後的下一頁，選中的那件固定在最上面。要先選位置的動作（例如鑲嵌），選了位置才列出可以放的東西。
- 進去之後都是同一份清單時，管理人打完招呼就直接進清單，不先給選項。
- 結果寫在對話框第一行：圖示加文字，成功打勾、失敗驚嘆號，失敗時輕晃。人物的台詞接在下面。
- 沒有選項時，點對話框或背景都往下。有選項時點背景不關。

- 可以連續做的事（再精鍊、再合成、再換一次），等待時留著上一次的結果；每一次都要看得出有按到。
- 精鍊的箭頭寫按下去會做的那一級，做完就換成下一級。
- 角色自己的頁面（裝備、背包）用同一套對話：說話的是「我」，名牌是玩家名稱。

## 能力、條件、狀態

- 能力是有底色的小標籤；條件是「需要」加只有外框的小標籤，自己一行，不跟能力混在一起。只有沒達到的那一項變紅。
- 條件不符或失效的東西，圖示背景是紅色。背包、換裝清單、商店都一樣。
- 材料寫去哪裡拿，用「類別＋按鈕」：掉落［地點］、合成［配方］；不寫材料自己的能力。
- 裝備的清單（換裝、鐵舖）裡，身上那件固定在最上面。
- 目前裝備清單的每列高度固定，放不下就捲動，不依畫面高度壓縮。

## 按鈕

- 有紙紋的按鈕只用在對話的選項；黑色半透明面板裡用沒有紙紋的平面按鈕。
- 材質圖只放紋理、不含邊框，做成可以重複鋪的一塊；按鈕、名牌、對話框的邊框與形狀用 CSS 畫，不用九宮格。
- 頁面的主要動作放在面板最下面、固定不捲動；左邊寫成功率或可以做幾次，不能做時寫原因。
- 卸下、賣掉精鍊或鑲嵌過的裝備、放生、餵掉寵物、解約用紅色。

## 操作

- 可以拖的數值給滑桿，旁邊留 −／＋ 微調。
- 設定類的數值按「確認」才送出。
- 金錢這類只顯示的資訊用膠囊，不要長得像按鈕。返回是文字按鈕，沒有底。

## 還沒定

一般彈窗、資訊訊息；金色按鈕用在哪裡、其他動作用哪種按鈕。
