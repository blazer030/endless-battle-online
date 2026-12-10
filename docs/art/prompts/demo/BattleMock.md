# 戰鬥畫面小樣：產圖提示詞

2026-12-11 戰鬥畫面試做（成品「EBO 戰鬥畫面小樣」，不在素材庫）。方向：Q 版小人橫向站位，
靠換姿勢加移動、縮放、彈跳來做動作，不做骨骼；命中感靠共用特效。

Gemini（agy）額度用完，這批由使用者用 Nano Banana 3 手動產。手寫，不由 `build-docs.py` 產生。

- 存檔位置：`.design-work/work/battlemock/nb/`
- 參考圖：`.design-work/work/battlemock/nb/refs/`
  - `ref-warrior.png`：戰士立繪（角色設計）
  - `ref-sprite.png`：現有 15 格戰鬥精靈圖挑出的 6 格，排成 3×2（比例與排法）

## EBO 的 Q 版畫風

- 約 2.5 頭身，頭大、身體短。
- 深棕墨線，外輪廓稍粗；水彩感的平塗，一個亮面一個暗面；顏色偏柔和，跟立繪、戰鬥背景同一套。
- 圖上不畫白邊：白邊在匯入時用工具加（膨脹 alpha 後墊一層米白），所有角色和怪物一致。
- 一律面向右（敵人在右邊）；怪物面向左。

## 戰士姿勢表（必要）

- 檔名：`bm-warrior-poses.png`
- 比例：3:2
- 參考圖：`ref-warrior.png`（第 1 張）、`ref-sprite.png`（第 2 張）
- 六格：待機、舉劍、揮下、技能蓄力、受擊、倒地

```text
Using the two attached images as references — image 1 is the character design (a young male warrior), image 2 shows the chibi battle-sprite proportions and layout we already use — draw a battle sprite sheet of the SAME warrior as a chibi character, about 2.5 heads tall.

6 poses arranged in a 3-column × 2-row grid. Every cell is the same size, the character is the same scale in every cell, the feet rest on the same baseline inside each cell, wide empty gaps between cells, nothing crosses into another cell. All poses face RIGHT (the enemy is to the right), side three-quarter view.

Row 1:
(1) idle battle stance, sword held low and ready, knees slightly bent;
(2) wind-up, sword raised high over the head with both hands, body leaning back;
(3) strike, lunging forward with the sword swung down and forward in a wide follow-through, front knee bent, red scarf trailing behind.

Row 2:
(4) skill power-up, fists clenched at the sides, chest out, shouting with mouth open, scarf and hair blown upward, sword held point-down in one hand;
(5) hit, recoiling backward, eyes squeezed shut, head tilted back, arms flung out;
(6) down, knocked out, collapsed on one knee leaning on the sword, head hanging.

Character: short messy dark teal-green hair, amber eyes, red scarf, steel breastplate and pauldrons, dark blue tunic, brown leather belts, gloves and boots, a plain steel longsword — match image 1 exactly.

Style: hand-drawn ink linework with a clean dark-brown outline, slightly bolder on the outer silhouette; soft watercolor cel shading with one light tone and one shadow tone; muted natural colors; gentle paper texture. Same rendering as image 2, not more glossy or saturated. No white outline around the figure.

Background: perfectly flat solid magenta #FF00FF everywhere, one single color, no gradient, no ground, no cast shadow, no grid lines, no text, no numbers. Aspect ratio 3:2.
```

## 打擊煙霧（選用）

程式畫的圓形煙霧已經能用；想要更像手繪、有墨線的煙再產這張。

- 檔名：`bm-impact-smoke.png`
- 比例：1:1
- 參考圖：不用

```text
A sprite sheet of 4 frames of a cartoon impact smoke puff for a 2D fantasy RPG battle, arranged in a 2 × 2 grid with wide empty gaps, read left to right then top to bottom:
(1) a small tight burst of 3–4 round puffs;
(2) a full cloud of 6–8 overlapping round puffs bursting outward;
(3) the cloud breaking apart into separate puffs drifting outward;
(4) a few small fading wisps.
The puffs are creamy off-white with a soft pale warm-grey shadow on the lower side and a thin dark-brown ink outline, hand-drawn watercolor feel matching a picture-book RPG. The same center point in every frame.
Background: perfectly flat solid magenta #FF00FF, no gradient, no text, no shadow. Aspect ratio 1:1.
```

## 不用產的

- 刀光：現有 4 格斬擊（素材庫 `/_blob/bc56b6252c073355f20faef320b1d4b7`），技能時用程式染成橘紅、放大。
- 技能光環、火星、暴擊爆光、果凍碎屑、跳字、白閃、震動、壓暗：程式畫。
- 地面條：21 張戰鬥背景下半部都是空地，直接用。
- 史萊姆：現有怪物圖已經是粗墨線，照用。
