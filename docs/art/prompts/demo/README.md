# DEMO 畫布素材的產圖提示詞

設計畫布（EBO DEMO，日系手繪）素材庫裡每張素材當時實際送出的提示詞。之後要重產或補同系列的圖，從這裡複製原文，畫風才不會跑掉。

[`../../prompts.md`](../../prompts.md) 是導入畫布前的舊畫風範本（semi-realistic），跟這裡不同。

## 檔案

| 檔案 | 內容 |
|---|---|
| `AssetsJ.md` 等 | 一塊素材庫板子一份，依板子上的順序列出素材、產圖工具、日期、比例、參考圖與提示詞全文 |
| `generations.jsonl` | 本機紀錄裡找得到的全部產圖（含沒採用的），一行一筆：`id`、`date`、`tool`、`aspect`、`refs`、`assets`（用到它的畫布素材 blob id）、`prompt`、`request` |
| `Forge3DTrial.md` | 鐵舖櫃檯立體感試做（不在素材庫）：A 版用 agy 產的圖、B 版請使用者用 Nano Banana 3 產的貼圖；手寫，不由 `build-docs.py` 產生 |
| `BattleMock.md` | 戰鬥畫面小樣（不在素材庫）：現行為第三輪 Q 版貼紙風：戰士與史萊姆姿勢表、分層背景（遠景、中景、地面條）與後製步驟；2026-12-11 起用 Codex 產（Nano Banana、Gemini 兩組留作比較）；前兩輪的水彩、剪紙風提示詞留作紀錄；手寫，不由 `build-docs.py` 產生 |
| `BattleCodex.md` | 戰鬥素材用 Codex 產：其他職業從水彩立繪產貼紙風姿勢表的兩步流程、範本、實測結果，怪物的做法與全部職業的張數估算；手寫 |
| `BattleGeminiToCodex.md` | 戰鬥圖的兩步做法（2026-12-14 起）：使用者用 Gemini 產 11 格動作圖，Codex 分三張 2×2 照著重畫（附同角色 Codex 待機格當畫風錨點），再統一比例；提示詞範本、要另寫文字的格子、新職業的畫風錨點；手寫 |
| `BattleCodexTier1.md` | 上面那份的一階其餘五組（戰士女、術士女、盜賊男、樂手男女，2026-12-13）：單人圖、10 格姿勢表、喝藥格實際送出的全文，重產與去背的紀錄；由 `.design-work/work/battlemock/codex/make_tier1_doc.py` 產生 |
| `BattleCodexTier2.md` | 二階十職業（劍士、騎士、魔導師、元素劍士、祈禱師、咒術師、刺客、吟遊詩人、格鬥家、馴獸師，男女，2026-12-13）：單人圖、姿勢表（含重產與法杖施法、空手修正）、喝藥格實際送出的全文；由 `.design-work/work/battlemock/codex/make_tier2_doc.py` 產生。成品逐格放在畫布素材庫「戰鬥圖（審查中）」頁（`AssetsJBattle1`、`AssetsJBattle2`，由 `.design-work/work/assetlib/battle/build.py` 產生），那兩塊板子的提示詞看這三份 Battle 文件 |
| `BattleGeneric.md` | 通用替代圖（2026-12-23）：還沒有定案戰鬥圖的職業用的單人圖與 12 格動作，以及中央平原以外地點用的三層背景；Codex 提示詞全文、做法；手寫 |
| `SceneSquare.md` | 場景背景的正方形母檔 16 張（2026-12-28）：鐵舖、七家店、旅館、神殿、公會大廳、任務板、商店街、背包房間、獸欄、傭兵所；Codex 提示詞全文與做法；手寫 |
| `MarchPlaces.md` | 行進戰鬥背景，21 個地點各三層（2026-12-28）：使用者的決定、規格、接縫做法、各地點內容與修圖提示詞；由 `.design-work/work/marchbg/make_doc.py` 產生 |
| `CodexPortraitTrial.md` | Codex 試產水彩立繪（盜賊男女對照、騎士新產）、職業背景（戰士、魔導師對照）與葛雷換造型兩個方向；呼叫方式與坑、跟 Gemini／grok 的差異；全部未採用；2026-12-11 否決 Codex 立繪（愈修比例與站姿愈怪），留三條教訓；結論：背景圖可以用 Codex，立繪仍用 Gemini（葛雷、騎士另用 Gemini 產一次對照）；手寫 |
| `GeminiSoftFace.md` | 女性版立繪用 Gemini 局部修改把臉調柔和（附現用立繪、只改臉），盜賊改大腿中段短裙、樂手改裙裝，另產女騎士；2026-12-11 定案並匯入 `portraits/job-6/7/8/9/11-female`；手寫 |
| `SkillIcons.md` | 一階職業 12 張技能圖示：定稿 Codex 版（滿版方圖厚塗發光，3×4 一次產、白底切開，一職業一色，圓角方框）；grok 第二版備用、第一版水彩物件否決；手寫 |
| `JobTierTwo.md` | 改版後二階 10 職業的男女立繪（Gemini）與 5 張新職業背景（Codex）：進度表、額度用完只備提示詞的項目、紫衣去背法；手寫 |
| `JobTierTwoManual.md` | 上面那份第二輪的 18 張立繪，已把職業與裝備填進範本的完整提示詞，給使用者在 Gemini 手動產；產出放 `tier2-portraits/raw2/` |
| `MonsterCodexTrial.md` | 中央大陸新怪物的風格樣本（2026-12-22）：草地哥布林的立繪（第一版水彩、第二版照史萊姆改卡通風、第三版照職業立繪改霧面，使用者定第三版）與 5 格貼紙風戰鬥圖（施法格重產），都用 Codex；挑哪隻、參考圖、提示詞原文與後製；手寫 |
| `MonsterCentral.md` | 中央平原 11 隻新怪物（monster-1001～1011）的立繪與 5 格戰鬥圖（Codex，2026-12-22）：做法、待機高、已知小問題與每張實際送出的全文；哥布林立繪沿用上一份的樣本、戰鬥圖重產 |
| `MonsterRest.md` | 黑暗沼澤、王者之路、水晶之間 32 隻新怪物（monster-1012～1043）的立繪與 5 格戰鬥圖（Codex，2026-12-22）：各隻造型與動作、範本、修圖提示詞與學到的；由 `.design-work/work/monsters-rest/make_doc.py` 產生 |
| `MonsterMagic.md` | 魔法王國新怪物（monster-1044 起）的立繪與 5 格戰鬥圖（Codex，2026-12-24 起，試鍊洞窟、幻獸森林、天空之城、最果之島各 10 隻，全部定案）：各隻造型與動作、範本、使用者的修改意見與修圖提示詞；由 `.design-work/work/monsters-magic/make_doc.py` 產生 |
| `MonsterWild.md` | 蠻荒邊境新怪物（monster-1084 起）的立繪與 5 格戰鬥圖（Codex，2026-12-25 起，迷霧森林、無淵洞窟、冷峰寒地、星落河谷共 40 隻都定案）：各隻造型與動作、範本、使用者的修改意見與修圖提示詞；由 `.design-work/work/monsters-wild/make_doc.py` 產生 |
| `MonsterDoom.md` | 末日王城新怪物（monster-1124 起）的立繪與 5 格戰鬥圖（Codex，2026-12-25 起，灼熱荒漠、古代遺跡、久遠戰場、失落古船、血之魔域各 10 隻已定案）：各隻造型與動作、範本、使用者的修改意見與修圖提示詞；由 `.design-work/work/monsters-doom/make_doc.py` 產生 |
| `MonsterRestricted.md` | 禁區新怪物（monster-1174 起）的立繪與 5 格戰鬥圖（Codex，2026-12-27 起，38 隻全部定案）：各隻造型與動作、全區共同材質、範本、使用者的修改意見與修圖提示詞；由 `.design-work/work/monsters-restricted/make_doc.py` 產生 |
| `RefineStones.md` | 精鍊石道具圖（Codex，2026-12-27）：兩種造型的樣張，以及選定天然原礦後的 18 種 × 4 階 |
| `MagicStones.md` | 魔石道具圖（Codex，2026-12-27）：三種造型的樣張，以及選定圓形鑲座後的九種 × 五級、頂級六顆 |
| `PetEggs.md` | 寵物蛋道具圖（Codex，2026-12-28）：21 個地點各一顆 |
| `JobIcons.md` | 備用、不匯入：一階、二階 14 張職業圖示（Codex，2026-12-22；同日決定畫面不再放職業圖示）：圖案、重產原因、提示詞全文；由 `.design-work/work/job-icons/make_doc.py` 產生 |

- **grok**：`prompt` 就是送給 image_gen 的原文。
- **Gemini（agy）**：image-generator 子代理會把我們的需求改寫成自己的提示詞；`prompt` 是它實際送出的版本，`request` 是我們送出的需求。重產時兩段都可以參考。
- **對應方式**：`縮圖`、`裁切比對`、`形狀比對` 是把畫布素材跟原圖比對找出來的；註明「人工確認」「人工比對」的是看圖確認過的。一組素材從同一張圖切出來時，會共用同一筆紀錄。
- 2026-11-08 起，`gen.sh` 每產一張都會在 `.design-work/raw/名稱.prompt.txt` 存提示詞。

## 現行畫風範本

### grok：道具、介面物件（`gen.sh … item`）

`{主體}` 換成要畫的東西：

```text
{主體} hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture, warm muted palette, flat front view, centered, the object fills about 80 percent of the frame, on a solid flat magenta background #FF00FF, no text, no letters, no drop shadow
```

### grok：場景（`gen.sh … scene`）

```text
{主體} hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture, warm muted palette, no people, no text
```

### grok：戰鬥背景（`gen.sh … stage`，2026-11-08 定案）

`{場景}` 只寫場景本身；21 個地點各自的場景描述見 [`AssetsJBg.md`](AssetsJBg.md) 的戰鬥背景：

```text
Battle stage background for a side-view 2D RPG: {場景}, horizon at about 45 percent height, eye-level view. Keep it simple: the ground is painted as broad soft washes with only a few short strokes near the bottom edge; only a few large simple background shapes, each with just a few soft dabs of texture, no detailed rendering; the far background as two soft color layers with very little shading; a wide open calm ground across the lower half where characters will stand, cute Japanese picture book (ehon) watercolor illustration, soft watercolor washes with gentle color bleeding and visible paper grain, light soft pencil outlines, rounded friendly shapes, bright airy light, fresh soft pastel colors that are not oversaturated, no people, no animals, no text
```

### Gemini：職業立繪（2:3，附戰士立繪當參考圖）

只換【】裡的職業、服裝與武器：

```text
Using the attached warrior illustration as the exact style and character reference, draw the SAME young man as a 【job】. Match the reference's art style precisely: hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture showing through, gentle light-and-shadow, muted natural palette, the same face, same short messy dark teal-green hair, same amber eyes, same proportions and line weight. Do not make it more polished, digital or saturated than the reference.

Outfit: 【outfit and weapon; any glowing item: "no glow, no sparkles, no light effects around it"】.

Full body, head to boots fully visible, standing three-quarter view, confident relaxed pose, centered with a small margin around the figure.

Background: a perfectly flat, solid magenta #FF00FF filling the whole image, one single color with no gradient, no vignette, no noise, no speckles, no checkerboard, no shadow, no ground. No text. Portrait aspect ratio 2:3.
```

### Gemini：15 格戰鬥精靈圖（3:2，附戰士 15 格精靈圖當參考圖）

```text
Using the attached chibi warrior sprites as the exact style and character reference, draw ONE complete battle sprite sheet of the SAME chibi 【job + outfit + weapon】: same head-to-body ratio, same slim chibi proportions, same painted shading and outline weight, same face, dark teal-green hair, amber eyes. Every frame faces right.

Layout: 15 frames on a grid of 3 rows x 5 columns, evenly spaced with clear empty gaps between all frames, nothing touching or overlapping, nothing crossing into the row above or below. Every frame at exactly the same scale, full body visible, feet on the same baseline within each row.

Row 1:
1. Idle: relaxed battle stance, 【weapon】 held low in front
2. Attack wind-up: 【weapon raised high, body coiled】
3. Dash: running forward fast, leaning in, 【weapon】 held low behind, scarf streaming back
4. Slash: 【weapon swung down and forward through the swing】, front foot planted, full follow-through
5. Spell wind-up: 【weapon】 lowered at his side, free hand pulled back near his chest with fingers curled, gathering power
Row 2:
6. Spell cast: free arm thrust forward with open palm, as if releasing a spell
7. Power-up wind-up: crouching low with knees bent, both fists drawn in close, head slightly down
8. Power-up: feet planted wide, both fists clenched at waist, determined shout
9. Hit reaction: knocked back, upper body bent backward, eyes squeezed shut, arms flung out, 【weapon】 still in hand
10. Dodge: quick sidestep hop backward, body twisted, light on his toes
Row 3:
11. Taking out a potion: holding a small round glass bottle in front of his chest, 【weapon】 resting on his shoulder
12. Drinking: tilting the bottle to his mouth
13. Staggering: stumbling backward, knees buckling, one hand clutching his side, 【weapon】 tip dragging down
14. Defeated: down on one knee, head bowed, leaning on his 【weapon】 planted in front of him
15. Victory: 【weapon】 raised overhead, confident grin

No effects: no glow, no sparkles, no motion lines, no impact stars, no aura, no dust.
Background: a perfectly flat, solid magenta #FF00FF filling the whole image, one single color with no gradient, no noise, no speckles, no checkerboard, no shadow, no ground. No text, no numbers, no frame borders. Aspect ratio 3:2, highest resolution available.
```

## Codex 直接產透明底（2026-12-26 起，新素材預設）

Codex 內建的產圖工具會給真的透明底，介面零件、道具、物件不用再用洋紅打底去背。提示詞寫這句，其他地方不要提到洋紅：

```text
on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard) with an empty margin on all sides. The object itself is fully opaque.
```

- 實測兩張（五件一張、單件一張）：背景 alpha 0～3、物件內部 247～254，邊緣是自然的半透明，沒有紫紅邊。
- 產完跑 `cutout.py`：背景殘值歸零、內部補成 255、依名稱切開，並做深淺底檢查圖；沒有透明底的圖會被擋下，重產就好。
- 一張多件時寫明「exactly N separate pieces」與件跟件之間留空。
- 仍用洋紅底的：grok（`gen.sh item`）。舊素材不用重產。

## 沒有提示詞的素材

使用者另外提供的提示詞（Gemini 網頁版產的）會直接補進各板子的文件，例如旅館的瑪莎、鐵匠洛岡與商店店員。

下列素材沒有提示詞，也不需要補：

- 墨線花紋框・只留墨線、花紋框・米白線、小地區卡選中：用其他素材改色或修圖做的，沒有另外產圖。
- 戰士 15 格戰鬥精靈圖：做法還沒定案。
- 同伴的交叉旗：小圖示，畫風差一點不明顯。

地圖、背景與立繪全部都有提示詞；這幾類的畫風最需要一致，新增時一定要記下來。
