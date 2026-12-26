# 共用 UI 零件

全遊戲共用一套（2026-12-26 起設計中，尚未定案）。都用 Codex（思考程度 low）產，圖 1 附旅館大廳的場景圖。原圖在 `.design-work/work/uikit/kit/`。

| 零件 | 目前選用 | 來源 |
|---|---|---|
| 對話框 | 圓角紙 | `e.png` 第 1 件 |
| 選項、返回、主要按鈕 | 切角紙籤（米色、藍色） | `f.png` 第 3、4 件 |
| 名牌 | 切角銅牌（使用者還沒表示意見） | `e.png` 第 5 件 |
| 清單背景 | 黑色 70% 半透明，用 CSS，不用圖 | — |

使用者原話：「我覺得都同一種就不太協調對話框 名牌 選單背景都用一樣的就有點怪」「對話框可以用 e 選項可以用 f」「我覺得不一定是要某種物質的材質」。

這幾張是改成透明底之前產的，用洋紅打底；重產時把背景那句換成 `README.md`「Codex 直接產透明底」的寫法。

## e（對話框、名牌取自這張）

```text
Use case: game UI kit for a cosy storybook medieval-fantasy mobile RPG. Image 1 shows the game scene the UI sits on: warm ink-line and watercolor illustration. The UI must look painted by the same artist, but calmer and tidier than the scene so text on it is easy to read.
Create ONE sheet, landscape 3:2, on a perfectly flat solid magenta #FF00FF background, with exactly FIVE separate empty UI pieces, front view, no perspective, no overlap, generous magenta gaps between them:
1. TOP LEFT, about 60 percent of the sheet width: a wide DIALOGUE BOX, about 2.8:1.
2. TOP RIGHT, about 28 percent of the sheet width: a square LIST PANEL, 1:1.
3. MIDDLE LEFT: a wide OPTION BUTTON, about 3.6:1.
4. MIDDLE RIGHT: the same OPTION BUTTON shape and size in the main-action colour, deep royal blue (#23518F).
5. BOTTOM LEFT: a small NAME TAG, about 3:1.
The important point: the dialogue box, the list panel, the option buttons and the name tag are DIFFERENT kinds of object with different materials and different silhouettes, the way real things lie together on an adventurer's desk. They harmonise only through the shared muted palette, the same dark-brown ink line weight and the same soft light. Do not repeat the same border or corner ornament on them.
Rules: straight clean edges and even line weight (no wobbly, torn, burnt or ragged edges). Left-right symmetric. The long edges between corners are plain and uniform so each piece can be stretched as a nine-slice. The centre of every piece is plain and almost flat with only a very faint texture. Ornament is minimal. No text, letters, numbers, icons, gems, characters, scene, drop shadow, glow or watermark. No magenta or pink inside the pieces.
Materials:
- Dialogue box: thick smooth cream paper, softly rounded corners, one thin dark-brown ink outline and one fine inner line in light tan. No metal, no ornament.
- List panel: an open ledger page: pale ivory paper with a slim deep-navy cloth binding edge all the way round, square corners.
- Option button: a pill-ended saddle-leather strap piece in warm mid-brown with one fine cream stitched line near the edge, plain centre dark enough for cream-coloured text. The blue one is the same strap in deep royal blue leather.
- Name tag: a small engraved plate of soft muted brass with clipped corners, thin dark outline, plain light-gold centre suitable for dark-brown text.
```

## f（選項、按鈕取自這張）

```text
Use case: game UI kit for a cosy storybook medieval-fantasy mobile RPG. Image 1 shows the game scene the UI sits on: warm ink-line and watercolor illustration. The UI must look painted by the same artist, but calmer and tidier than the scene so text on it is easy to read.
Create ONE sheet, landscape 3:2, on a perfectly flat solid magenta #FF00FF background, with exactly FIVE separate empty UI pieces, front view, no perspective, no overlap, generous magenta gaps between them:
1. TOP LEFT, about 60 percent of the sheet width: a wide DIALOGUE BOX, about 2.8:1.
2. TOP RIGHT, about 28 percent of the sheet width: a square LIST PANEL, 1:1.
3. MIDDLE LEFT: a wide OPTION BUTTON, about 3.6:1.
4. MIDDLE RIGHT: the same OPTION BUTTON shape and size in the main-action colour, deep royal blue (#23518F).
5. BOTTOM LEFT: a small NAME TAG, about 3:1.
The important point: the dialogue box, the list panel, the option buttons and the name tag are DIFFERENT kinds of object with different materials and different silhouettes, the way real things lie together on an adventurer's desk. They harmonise only through the shared muted palette, the same dark-brown ink line weight and the same soft light. Do not repeat the same border or corner ornament on them.
Rules: straight clean edges and even line weight (no wobbly, torn, burnt or ragged edges). Left-right symmetric. The long edges between corners are plain and uniform so each piece can be stretched as a nine-slice. The centre of every piece is plain and almost flat with only a very faint texture. Ornament is minimal. No text, letters, numbers, icons, gems, characters, scene, drop shadow, glow or watermark. No magenta or pink inside the pieces.
Materials:
- Dialogue box: deep navy-blue cloth-covered panel, smooth and dark so cream-coloured text reads well, softly rounded corners, one fine muted-gold line near the edge. No corner ornament.
- List panel: thick smooth cream paper sheet, softly rounded corners, one thin dark-brown ink outline and one fine inner line in light tan.
- Option button: a cream paper label card with neatly clipped corners, thin dark-brown outline and slightly darker lower edge, for dark-brown text. The blue one is the same card in deep royal blue.
- Name tag: a small plate of soft muted brass with rounded ends, thin dark outline, plain light-gold centre suitable for dark-brown text.
```

## 透明底的寫法（用 f 改寫，實測可用）

```text
Use case: game UI kit for a cosy storybook medieval-fantasy mobile RPG. Image 1 shows the game scene the UI sits on: warm ink-line and watercolor illustration. The UI must look painted by the same artist, but calmer and tidier than the scene so text on it is easy to read.
Create ONE sheet, landscape 3:2, on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly FIVE separate empty UI pieces, front view, no perspective, no overlap, generous empty transparent gaps between them:
1. TOP LEFT, about 60 percent of the sheet width: a wide DIALOGUE BOX, about 2.8:1.
2. TOP RIGHT, about 28 percent of the sheet width: a square LIST PANEL, 1:1.
3. MIDDLE LEFT: a wide OPTION BUTTON, about 3.6:1.
4. MIDDLE RIGHT: the same OPTION BUTTON shape and size in the main-action colour, deep royal blue (#23518F).
5. BOTTOM LEFT: a small NAME TAG, about 3:1.
The important point: the dialogue box, the list panel, the option buttons and the name tag are DIFFERENT kinds of object with different materials and different silhouettes, the way real things lie together on an adventurer's desk. They harmonise only through the shared muted palette, the same dark-brown ink line weight and the same soft light. Do not repeat the same border or corner ornament on them.
Rules: straight clean edges and even line weight (no wobbly, torn, burnt or ragged edges). Left-right symmetric. The long edges between corners are plain and uniform so each piece can be stretched as a nine-slice. The centre of every piece is plain and almost flat with only a very faint texture. Ornament is minimal. No text, letters, numbers, icons, gems, characters, scene, drop shadow, glow or watermark. The pieces themselves are fully opaque.
Materials:
- Dialogue box: deep navy-blue cloth-covered panel, smooth and dark so cream-coloured text reads well, softly rounded corners, one fine muted-gold line near the edge. No corner ornament.
- List panel: thick smooth cream paper sheet, softly rounded corners, one thin dark-brown ink outline and one fine inner line in light tan.
- Option button: a cream paper label card with neatly clipped corners, thin dark-brown outline and slightly darker lower edge, for dark-brown text. The blue one is the same card in deep royal blue.
- Name tag: a small plate of soft muted brass with rounded ends, thin dark outline, plain light-gold centre suitable for dark-brown text.
```

## 沒用的

- `a`、`b`、`c`：整套同一種材質（紙卡、淺木、書封），使用者覺得不協調。
- `d`：紙＋木牌＋布條，沒選。
- `p1`～`p4`：掛軸、夾板、登記簿、木盤的清單背景，使用者說不一定要某種物質的材質，沒給看。
- `q1`～`q3`：淺底金線、藍色標題、深藍底的清單背景；使用者選了沒有大底加黑色半透明。

## 圓形圖示按鈕（2026-12-26）

Codex，透明背景，附切角紙籤那張（`kit/f.png`）當參考圖。產出米色與藍色各一顆，用 `cutout.py` 切開。

```
Use case: game UI kit for a cosy storybook medieval-fantasy mobile RPG. Image 1 is a sheet of finished UI pieces from our kit. Create new pieces that belong to exactly the same kit as its cream option button and its blue option button (middle row): same cream paper texture, same royal blue, same thin dark-brown outline weight, same slightly darker lower edge.
Create ONE sheet, landscape 3:2, on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly TWO separate empty pieces side by side, same size, generous empty gap between them and an empty margin on all sides:
1. LEFT: a small ROUND icon button, a perfect circle, cream paper.
2. RIGHT: the same round button in deep royal blue.
Rules: front view, no perspective, perfect circles, clean even outline (no wobbly, torn, burnt or ragged edges). The centre is plain and almost flat with only a very faint paper texture. No inner ring, no ornament, no text, plus, minus, arrows or icons, no drop shadow, no glow, no watermark. The buttons themselves are fully opaque.
```

## 按鈕改用色票上色（2026-12-26 定稿）

按鈕不直接用上色的圖。把米色紙籤與米色圓鈕轉成只有明暗的半透明圖（比底色暗的地方變深褐、亮的地方變暖白，邊線加深），疊在 `bg-色票` 上，所以每個顏色與狀態共用同一張圖。藍色的兩張只當對照，不使用。對話框與名牌只有一種顏色，維持原圖。
