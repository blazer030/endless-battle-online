# 一階職業技能圖示（第一版，待使用者確認）

2026-12-12 為 `tier-one-job-skills` 產的 12 張技能圖示（`skills/skill-701`～`708`、`skill-601`～`604`）。手寫，不由 `build-docs.py` 產生。

- **工具**：grok `gen.sh … item`，一張圖並排 4 個再用 `--pieces 4` 切開，同一排畫風一致。三排：戰士＋術士、盜賊＋樂手、四個奧義。
- **去背**：三排都要加 `--all`（重斬的刀與弧光之間、迴響的鈴鐺吊環會包住洋紅；主體都沒有粉紫色）。
- **後製**：`.design-work/work/skill-icons/sheet.py` 把 `out/skill-*.png` 裁到圖案邊緣、長邊縮到 84（96 的 88%）置中，存成 `out/skill-*-96.png`，並做總覽圖 `shots/skill-icons-v1.png`（96 原尺寸、深底、放進主動／被動圓框的 2 倍與 1 倍）。匯入時用 `out/skill-*.png`（大圖），由 `tools/assets` 自己縮。
- **顯示大小**：遊戲裡畫在 48px 的圓框內、佔 60%，約 29px，所以提示詞要求「粗輪廓、單一大形狀」。
- **奧義的區別**：圖案後面加一圈實心金色放射光芒（寫明 opaque painted rays, not a soft glow，避免半透明光暈去背後偏紫）。

| 技能 | 圖案 |
|---|---|
| skill-701 重斬 | 大劍往下斬＋月牙弧光 |
| skill-702 鐵壁 | 鉚釘圓鐵盾 |
| skill-703 魔力過載 | 裂開的藍水晶噴出橘色火焰 |
| skill-704 魔力吸收 | 藍色氣旋往內捲進水晶 |
| skill-705 連擊 | 兩把交叉短劍＋白色速度線 |
| skill-706 急影 | 帶翅膀的綠皮靴 |
| skill-707 祝福之曲 | 兩個音符＋紅心＋小葉子 |
| skill-708 迴響 | 銅手鈴＋兩側聲波 |
| skill-601 不屈 | 裂開的紅心綁上金帶 |
| skill-602 魔力奔流 | 藍水晶法杖＋往上捲的魔力水流 |
| skill-603 先機 | 沙漏＋斜穿的短劍 |
| skill-604 合奏 | 魯特琴與長笛交叉＋音符 |

## 提示詞（grok，原文）

### skill-row-a

```text
Four fantasy RPG skill icons in one horizontal row, evenly spaced with wide clear gaps between them, all the same size, each one a single bold simple chunky shape that stays readable when shown very small, thick dark ink outlines, no frames, no borders: 1) a heavy broad greatsword swinging diagonally downward with a thick pale crescent slash arc behind its blade, 2) a heavy round iron tower shield with big rivets and a thick steel rim, slightly dented, 3) a cracked deep blue magic crystal bursting apart with bold orange flames shooting out of the cracks, 4) a blue mana crystal with three thick blue wisps spiraling inward into it hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture, warm muted palette, flat front view, centered, the object fills about 80 percent of the frame, on a solid flat magenta background #FF00FF, no text, no letters, no drop shadow
```

### skill-row-b

```text
Four fantasy RPG skill icons in one horizontal row, evenly spaced with wide clear gaps between them, all the same size, each one a single bold simple chunky shape that stays readable when shown very small, thick dark ink outlines, no frames, no borders: 1) two short daggers crossed in an X with two thick white motion streaks, 2) a green leather boot with a small white wing on its heel, 3) two eighth music notes beside a small soft red heart, with a few tiny green leaves, 4) a brass hand bell with three thick curved sound ripple arcs on each side hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture, warm muted palette, flat front view, centered, the object fills about 80 percent of the frame, on a solid flat magenta background #FF00FF, no text, no letters, no drop shadow
```

### skill-row-c

```text
Four fantasy RPG ultimate skill icons in one horizontal row, evenly spaced with wide clear gaps between them, all the same size, each one a single bold simple chunky shape that stays readable when shown very small, thick dark ink outlines, no frames, no borders. Each icon has a bold solid golden yellow starburst of sharp radiating rays painted directly behind its object, opaque painted rays, not a soft glow: 1) a cracked red heart bound together with a golden band, 2) a wizard staff topped with a blue crystal, a rushing torrent of blue mana spiraling up around it, 3) a brass hourglass with a dagger crossing it diagonally, 4) a wooden lute crossed with a silver flute, three music notes around them hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture, warm muted palette, flat front view, centered, the object fills about 80 percent of the frame, on a solid flat magenta background #FF00FF, no text, no letters, no drop shadow
```

