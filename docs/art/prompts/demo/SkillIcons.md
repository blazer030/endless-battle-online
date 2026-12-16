# 二階其餘 7 個職業的技能圖示（2026-12-16）

EBO 轉達使用者：「也請design 還沒產過二階的職業技能圖先產一產」。技能名稱與效果照各職業的 Spectra 提案（`docs/spectra/changes/tier-two-<職業>/proposal.md`；607、608、610～612 照提案改過的新內容）。

- **工具與流程**：同刺客。`.design-work/work/skill-icons/codex/run-tier2.sh`（對 7 個職業各跑一次 `gen.sh skill-codex-<職業> brief-<職業>.txt`），純文字、2×2 一次產（每張 60～80 秒，都一次就用）；`split-grid.py` 切開。格鬥家那張心眼格中間有一道直的亮光，`split-grid.py` 把那一欄切成兩段，改用合併後的欄界手動切。原圖 `.design-work/raw/skill-codex-<職業>.png`。
- **配色**：一個職業一個底色，照戰鬥圖的服裝色，並避開已用的六色（戰士線紅橘、術士紫藍、盜賊翠綠、一階樂手青綠、騎士深藍鋼藍、刺客近黑酒紅）。奧義照慣例加金光。提示詞比刺客多寫 `no runes`（怕畫出像文字的符文）。
- **現用**：`.design-work/out/skill-codex/skill-<技能編號>.png`（約 552～577 的不透明方圖）；總覽 `.design-work/shots/skill-icons-tier2-rest.png`、48px 實際大小 `skill-icons-tier2-rest-48.png`。素材庫在職業板（v596 放上，`patch-skill-icons-tier2-rest.py`；v597 每張加「待匯入」標籤與原因，`patch-skill-icons-tier2-pending.py`；607、608、610～612 註明是照提案的新內容畫、跟內容檔現在的舊內容不同）。
- **匯入**：28 張都跑過 `tools/assets` 的 `import skills <鍵> <圖> --dry-run`，預覽在 `.asset-preview/skills/`（128×128 webp）。沒有正式匯入（使用者：「先整理到素材庫，之後再匯入」）：由各職業提案的圖示任務在實作時匯入（七份 tasks.md 已寫上來源路徑）。607、608、610、611、612 內容裡已有鍵；其他 23 張（613、614、741～803）內容裡還沒有，工具會擋。

## 魔導師（job-12，tier-two-mage）

- 配色：深紫到午夜藍，紫水晶光與星白光（術士線，比一階術士的紫藍深）。

| 技能 | 圖案 |
|---|---|
| skill-741 魔法連擊 | 四道紫色奧術彈斜向連射，最前一道白紫暴擊爆光（連打 4 下、暴擊追加） |
| skill-742 魔力盾 | 紫藍半透明蜂巢光罩，鋼劍打在上面滑開濺火花（物理改用魔法護甲） |
| skill-743 專注（被動） | 漂浮的紫水晶＋四芒星閃光，四面八方的光束聚進去（魔法暴擊） |
| skill-607 隕星（奧義） | 紫橘火焰包著的巨大隕石從星空斜落＋金光（2 回合後落下） |

### 提示詞（Codex，原文：brief-mage.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a deep royal purple to midnight blue gradient background (the archmage color), with glowing amethyst-violet and bright starlight-white magic on the subjects. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no skulls, no border, no frame, no text, no letters, no numbers, no runes.

Row 1:
1) four glowing violet arcane bolts streaking diagonally toward the upper right one after another in a row, the leading bolt bursting in a bright white-violet critical flash
2) a curved translucent dome-shaped barrier of glowing violet-blue arcane light with a fine hexagon pattern, a steel sword glancing off its surface in a shower of sparks

Row 2:
1) a floating faceted amethyst crystal with a sharp bright four-pointed star glint on it, thin concentrated beams of violet light converging into it from every side
2) a huge flaming meteor wrapped in violet and orange fire plunging diagonally down out of a dark starry sky, a long blazing tail behind it, radiant golden light rays bursting behind it
```

## 吟遊詩人（job-16，tier-two-bard）

- 配色：酒紅到玫瑰洋紅，暖金與粉光（照戰鬥圖的酒紅；一階樂手是青綠）。

| 技能 | 圖案 |
|---|---|
| skill-751 葬心 | 深洋紅音符像矛頭往前刺，尖端爆出紫粉聲波，散落暗紅花瓣（精神魔法傷害、沉默） |
| skill-752 戰歌 | 小金豎琴往兩側湧出金色音符與火花（提高自己與寵物傷害） |
| skill-753 和聲（被動） | 粉金兩個音符纏在光圈裡，中間淡綠的心（有增益時每回合回復） |
| skill-611 安可（奧義） | 金色音符旁邊一個更亮的鏡像回聲＋金光（增益數值加倍） |

### 提示詞（Codex，原文：brief-bard.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a deep burgundy wine-red to rose-magenta gradient background (the minstrel color), with warm gold and soft pink light on the subjects. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no skulls, no border, no frame, no text, no letters, no numbers, no runes.

Row 1:
1) a sharp glowing dark-magenta music note thrusting forward like a spearhead, a burst of purple-pink sound energy at its point, a few dark rose petals scattering away
2) a small golden harp sending bold warm golden music notes and glowing sparks surging upward to both sides like a rousing war song

Row 2:
1) two intertwined glowing music notes, one pink and one gold, inside a soft circle of light, a small glowing pale-green heart of healing light between them
2) a large glowing golden music note with a brighter mirrored echo of the same note beside it, a burst of sparkles bursting from both, radiant golden light rays bursting behind it
```

## 格鬥家（job-15，tier-two-fighter）

- 配色：深土棕到沙褐，白金衝擊光與火焰拖尾（照戰鬥圖的棕與米白）。

| 技能 | 圖案 |
|---|---|
| skill-761 流星拳 | 五顆金色能量球拖著彗尾往右連打，最前一顆撞出白色爆光（連打 5 下） |
| skill-762 心眼 | 金色光線畫成的眼睛符號＋往外放射的集中線（提高命中與暴擊） |
| skill-763 鐵布衫（被動） | 纏手布捲成圓盾、布變成發亮的鐵，擋下攻擊的火花彈開（提高護甲） |
| skill-610 氣貫（奧義） | 一層比一層大的金白鬥氣光環圍著中心往上竄＋金光（命中疊傷害） |

### 提示詞（Codex，原文：brief-fighter.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a dark earthy brown to warm sandy tan gradient background (the martial artist color), with blazing white-gold impact light and fiery orange trails on the subjects. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no skulls, no border, no frame, no text, no letters, no numbers, no runes.

Row 1:
1) a barrage of five blazing golden energy orbs streaking to the right like falling meteors with fiery comet trails, the leading one smashing into a bright white impact burst
2) a stylized glowing eye symbol drawn in lines of golden light, calm and sharp, thin focus lines radiating outward from it

Row 2:
1) long martial-arts cloth hand wraps coiled into a round shield shape, the cloth turning into shining hard iron, sparks of blocked blows bouncing off it
2) a fierce golden-white aura of fighting spirit rising in layered rings around a blazing central core, each ring brighter and larger than the last, radiant golden light rays bursting behind it
```

## 祈禱師（job-13，tier-two-priest）

- 配色：琥珀金到淡奶油金，白色聖光帶一點淡藍（照戰鬥圖的白袍金邊）。

| 技能 | 圖案 |
|---|---|
| skill-771 聖光 | 金白光柱直落中央爆開，治癒的綠白光點往上飄（魔法傷害＋回血） |
| skill-772 治癒術 | 淡綠的心捧在白光裡，上方小白光十字（低血時回復、解除減益） |
| skill-773 默禱（被動） | 一圈珍珠念珠圍著安靜的淡藍火焰，藍色光點往上飄（每回合回復 SP） |
| skill-608 神恩（奧義） | 裂開的紅心被金線縫合，背後白色羽翼＋金光（低血時回復一次） |

### 提示詞（Codex，原文：brief-priest.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a deep warm amber-gold to soft pale cream-gold gradient background (the priest color), with pure white holy light with soft pale-blue accents on the subjects. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no skulls, no border, no frame, no text, no letters, no numbers, no runes.

Row 1:
1) a pillar of pure golden-white holy light striking straight down into the center of the tile with a bright burst, small green-white healing sparkles rising back up from the impact
2) a glowing pale-green heart cradled in soft white light, a small radiant white cross of light above it, gentle healing sparkles around it

Row 2:
1) a loop of glowing pearl prayer beads forming a circle around a small calm pale-blue flame, soft drops of blue light floating upward
2) a cracked red heart being mended by threads of golden light, a pair of white feathered wings spread wide behind it, radiant golden light rays bursting behind it
```

## 馴獸師（job-17，tier-two-tamer）

- 配色：苔綠到卡其，琥珀與嫩綠光（照戰鬥圖的卡其皮衣與綠腰帶；跟盜賊的翠綠分開）。

| 技能 | 圖案 |
|---|---|
| skill-781 夾擊 | 獵刀斬光與鷹爪從兩側交叉夾擊，交會處橘色爆光（自己打＋寵物補一下） |
| skill-782 呼喚 | 骨製獵哨吹出綠色聲波，鷹展翅俯衝過來（叫寵物登場或回血） |
| skill-783 默契（被動） | 鷹羽與狼掌印並排在綠色羈絆光圈裡（寵物傷害提高） |
| skill-612 不離不棄（奧義） | 鷹從綠金光裡展翅重新升起，胸口一顆光心＋金光（寵物倒下回到場上） |

### 提示詞（Codex，原文：brief-tamer.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a dark mossy olive-green to warm khaki tan gradient background (the beast tamer color), with warm amber and fresh green light on the subjects. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no skulls, no border, no frame, no text, no letters, no numbers, no runes.

Row 1:
1) a steel hunting knife slash and a hawk's sharp talons striking together from two sides in a crossed pincer attack, a bright orange impact flash where they meet
2) a carved bone hunting whistle blowing bold green sound waves to the right, a hawk silhouette swooping in toward it on spread wings

Row 2:
1) a hawk feather and a wolf paw print side by side inside a glowing green circle of bond, warm sparks linking them
2) a brown hawk rising again out of soft green and golden light with its wings spread wide, a small glowing heart of light at its chest, radiant golden light rays bursting behind it
```

## 元素劍士（job-18，tier-two-elemental-swordsman）

- 配色：深石板灰到炭灰底，主體用火紅、水藍、風綠、土黃四色光（元素主題，底色中性才不跟其他職業撞）。

| 技能 | 圖案 |
|---|---|
| skill-791 元素斬 | 一道斬光縱向分成兩半：一半紅橘火焰、一半冰藍（物理＋魔法同時打） |
| skill-792 元素汲取 | 四色元素光球螺旋吸進劍身、劍身發亮（回復 SP、強化下一擊） |
| skill-793 元素護體（被動） | 四等分的圓盾：火、水、風、土（隨機防禦屬性） |
| skill-613 元素共鳴（奧義） | 直立的劍，四色元素球繞著轉、彩虹光環相連＋金光（隨機攻擊屬性） |

### 提示詞（Codex，原文：brief-elemental-swordsman.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a dark slate grey to deep charcoal gradient background (the elemental swordsman color), with bright elemental light in four colors: red fire, blue water, green wind and yellow earth on the subjects. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no skulls, no border, no frame, no text, no letters, no numbers, no runes.

Row 1:
1) one huge sword slash arc split down its length into two halves, one half blazing red-orange fire and the other half shining icy blue, a steel blade at its edge
2) a steel sword blade drawing in four small swirling orbs of elemental light (red fire, blue water, green wind, yellow earth) that spiral into the blade and make it glow

Row 2:
1) a round shield divided into four quarters of red flame, blue water, green wind and golden earth, glowing softly with a protective light
2) a sword standing upright in the center with four elemental orbs (red fire, blue water, green wind, yellow earth) orbiting around it, linked by a glowing ring of rainbow light, radiant golden light rays bursting behind it
```

## 咒術師（job-19，tier-two-hexer）

- 配色：沼澤綠到深紫，毒綠與詭紫光（照戰鬥圖的破布綠褐與骷髏杖，但圖示不畫骷髏）。

| 技能 | 圖案 |
|---|---|
| skill-801 施毒 | 裂開的玻璃瓶灑出冒泡的毒綠液體（魔法傷害＋疊毒） |
| skill-802 虛弱印記 | 紫色詛咒印記（圓圈＋鋸齒幾何線）壓在一把劍上（降低對手傷害與命中） |
| skill-803 厄運（被動） | 裂開的暗色水晶球裡翻著綠紫煙，上方一團烏雲（降低對手異常抵抗） |
| skill-614 蝕骨（奧義） | 白骨在毒綠酸液裡腐蝕裂開，裂口爆出暴擊星光＋金光（持續傷害可暴擊） |

### 提示詞（Codex，原文：brief-hexer.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a dark murky swamp green to deep purple gradient background (the hexer color), with sickly toxic green and eerie violet glow on the subjects. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no skulls, no border, no frame, no text, no letters, no numbers, no runes.

Row 1:
1) a cracked glass vial of bubbling toxic green poison spilling and splashing, thick green droplets and rising toxic bubbles
2) a glowing violet curse sigil of a circle with jagged geometric lines branded over a steel sword snapped in two, dim purple smoke curling around it

Row 2:
1) a cracked dark crystal ball with sickly green and purple smoke swirling inside it, an ominous dark cloud hanging over it
2) a white bone corroding and cracking in glowing toxic green acid, a sharp bright critical-hit star flash bursting from the crack, radiant golden light rays bursting behind it
```

# 刺客技能圖示（tier-two-assassin，2026-12-14）

- **工具與流程**：同騎士。`.design-work/work/skill-icons/codex/gen.sh skill-codex-assassin brief-assassin.txt`，純文字、2×2 一次產（約 50 秒，一次就用），`split-grid.py` 切開；原圖 `.design-work/raw/skill-codex-assassin.png`。
- **配色**：刺客戰鬥圖是深色衣服＋暗紫紅腰帶，底色用近黑到深酒紅，主體配血紅與冷銀白光；奧義照慣例加金光。
- **現用**：`.design-work/out/skill-codex/skill-731.png`、`skill-732.png`、`skill-733.png`、`skill-609.png`（約 582～584 的不透明方圖），匯入 `skills/<技能編號>`。素材庫在職業板（v569）。

| 技能 | 圖案 |
|---|---|
| skill-731 要害狙擊 | 短刀刺進紅色同心圓靶心，命中點白色爆光（瞄準要害、必定暴擊） |
| skill-732 煙霧彈 | 黑色煙霧彈炸開、灰紫濃煙，煙裡露出一截刀光（提高迴避） |
| skill-733 奇襲（被動） | 短刀從黑影裡刺出，刀尖繞一圈黃色暈眩星星（開場壓制、第一回合暈眩） |
| skill-609 致命暗殺（奧義） | 發紅光的短刀往下刺，背後血紅撕裂斬痕＋金光（暴擊後殘血直接擊倒） |

### 提示詞（Codex，原文：brief-assassin.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a near-black to deep plum-wine gradient background (the assassin color), with blood-crimson and cold silver-white light on the subjects. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no skulls, no border, no frame, no text, no letters, no numbers.

Row 1:
1) a sharp steel dagger thrusting point-first to the right into the exact center of a glowing crimson target mark of thin concentric rings, a bright white critical-hit flash bursting at the point of impact
2) a small round black smoke bomb bursting open, thick rolling clouds of grey-violet smoke billowing out to both sides and swallowing the tile, a faint silver glint of a dagger half hidden in the smoke

Row 2:
1) a dagger lunging out of a pitch-black shadow toward the right, a bright yellow ring of small spinning stars (a dazed, stunned effect) circling at its tip
2) a dagger plunging straight down, its blade glowing blood crimson, a huge sharp crimson slash mark tearing across the tile behind it, radiant golden light rays bursting behind it
```

# 騎士技能圖示（tier-two-knight，2026-12-14）

- **工具與流程**：同劍士。`.design-work/work/skill-icons/codex/gen.sh skill-codex-knight brief-knight.txt`，純文字、2×2 一次產（約 2 分鐘，一次就用），`split-grid.py` 切開；原圖 `.design-work/raw/skill-codex-knight.png`。
- **配色**：騎士戰鬥圖是深藍罩袍＋白盾，底色用深藍到鋼藍、主體銀白與暖金光；跟劍士的紅橘、一階樂手的青綠、術士的紫藍分得開。
- **素材庫**：職業板（v570 補上，`patch-skill-icons-sw-kn.py`）。
- **現用**：`.design-work/out/skill-codex/skill-721.png`、`skill-722.png`、`skill-723.png`、`skill-606.png`（約 544～587 的不透明方圖），匯入 `skills/<技能編號>`。skill-606 已匯入；721～723 要等內容檔加進這三招才能匯入（`tools/assets` 會擋）。

| 技能 | 圖案 |
|---|---|
| skill-721 盾擊 | 深藍白鳶盾往右撞出，撞擊點金色爆光＋白色衝擊波（用盾撞擊） |
| skill-722 反擊 | 盾面擋下紅色攻擊，金色箭頭沿原路彎回去（反射傷害） |
| skill-723 凜然（被動） | 直立的劍＋銀藍光環，兩側斷掉的箭落下（降低對手命中與暴擊） |
| skill-606 聖盾（奧義） | 光做的金白聖盾＋十字光＋光罩＋背後金光（單次傷害上限） |

### 提示詞（Codex，原文：brief-knight.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a deep navy blue to steel blue gradient background (the knight color), with bright silver-white and warm gold light on the subjects. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no border, no frame, no text, no letters, no numbers.

Row 1:
1) a navy-and-white heater shield bashing forward to the right, its face slamming into the air with a bright gold impact burst and white shockwave rings bursting out from the point of impact, motion streaks behind the shield
2) a heater shield facing forward with a glowing orange-red strike hitting its face, and the strike bouncing straight back off it as a bright golden arrow-shaped light curving back the way it came, sparks at the point of contact

Row 2:
1) a tall straight longsword standing point-down, calm and upright, surrounded by a steady cold silver-blue aura like a halo of dignity, faint dim broken arrows falling harmlessly away at both sides
2) a large glowing golden-white holy shield made of light, a radiant cross of light on its face, a dome of shimmering holy light around it, radiant golden light rays bursting behind it
```

# 劍士技能圖示（tier-two-swordsman，2026-12-13）

- **工具與流程**：照一階 Codex 版。`.design-work/work/skill-icons/codex/gen.sh skill-codex-swordsman brief-swordsman.txt`，純文字、2×2 一次產，`split-grid.py` 切開；戰士線同色（深紅到橘）。
- **素材庫**：職業板（v570 補上，`patch-skill-icons-sw-kn.py`）；戰吼沒選的三張（`out/skill-codex/alt/`）沒放備用板。
- **現用**：`.design-work/out/skill-codex/skill-711.png`、`skill-712.png`、`skill-713.png`、`skill-605.png`（約 500～590 的不透明方圖），匯入 `skills/<技能編號>`（128×128，由 `tools/assets` 縮）。
- **戰吼另跑**：2×2 那張的戰吼畫了寫實的吼叫男人，跟其他圖示不搭，另跑一排三選一（`brief-swordsman-shout.txt`）取中間的號角；另兩格是直立的劍，會跟劍意撞。沒用的三張在 `out/skill-codex/alt/`。

| 技能 | 圖案 |
|---|---|
| skill-711 十字斬 | 兩道橘金斬光交叉成 X，中間的鋼甲裂開、碎片飛出（連斬＋降護甲） |
| skill-712 戰吼 | 銅號角吹出橘色聲波（提高物理傷害與命中） |
| skill-713 斬鐵 | 劍刃把厚鋼板劈成兩半，切口發亮（無視部分護甲） |
| skill-605 劍意（奧義） | 直立的劍纏著螺旋的橘金劍氣＋背後金光（奧義的金光照一階） |

### 提示詞（Codex，原文：brief-swordsman.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a dark crimson red to deep orange gradient background (the warrior color). The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No border, no frame, no text, no letters, no numbers.

Row 1:
1) two huge glowing orange-gold sword slash arcs crossing each other in a big X, a dented steel armor plate cracking apart at the crossing point with metal shards flying out
2) a broadsword raised straight up, tip pointing to the sky, with bold bright orange shockwave arcs of a battle shout bursting out to both sides of it

Row 2:
1) a broadsword blade cutting cleanly through a thick steel plate, the plate split into two halves with a bright glowing orange-white cut line between them
2) a broadsword standing upright, wrapped in a swirling aura of glowing orange-gold sword energy that spirals around the blade, radiant golden light rays bursting behind it
```

### 提示詞（Codex，戰吼三選一：brief-swordsman-shout.txt，取第 2 格）

```text
A sheet of 3 fantasy RPG skill icons for a mobile game, arranged in one row of 3 columns, wide 16:9 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole row. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a dark crimson red to deep orange gradient background (the warrior color). The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no border, no frame, no text, no letters, no numbers.

1) a broadsword standing upright, tip pointing to the sky, with bold bright orange shockwave arcs of a battle shout bursting out to both sides of the blade, small embers flying
2) a curved bronze war horn blasting thick glowing orange sound waves out of its mouth toward the right
3) a glowing upward-pointing orange arrow of fiery energy rising behind a broadsword, sparks and embers swirling upward around them
```

# 一階職業技能圖示

## 定稿：Codex 版（2026-12-12）

使用者看了 grok 第二版的整頁試看後說「可以改用codex 產看看嗎？之後主要會用codex產」，對照後選 Codex 版（「用 codex 吧」）；放法定為圓角方框（「感覺圓角方框比較順眼，鐵壁的新圖ok」）。

- **現用**：`.design-work/out/skill-codex/skill-<技能編號>.png`（12 張，約 312～329 的不透明方圖），匯入 `skills/<技能編號>`（由 EBO-dev 用 `tools/assets` 做）。
- **工具**：Codex（`codex exec`，使用者的 ChatGPT 訂閱），`.design-work/work/skill-icons/codex/gen.sh skill-codex-v3 brief-v3.txt`，純文字、不附參考圖；12 格排成 3 欄 4 列一次產（畫風最一致），約 60 秒。`split-grid.py` 依白底切成 12 張。原圖 `.design-work/raw/skill-codex-v3.png`。
- **內容**：跟 grok 第二版相同（一職業一色；鐵壁是城牆；急影是光做的人影），提示詞見下。
- **設計稿**：新比例成品「EBO 設計」v193（1797019640-2c94）的 AdventureFit、CharacterFit、BagFit 換成圓角方框（主動米金 #D8BF8A、被動青綠 #5E9A86、奧義亮金 #F0C25A、底 #28190E），補丁 `.design-work/work/skill-icons/patch-frames.py`；板子上的舊技能還沒有圖，暫用這 12 張示意，奧義用對應職業的奧義圖；板子用的 128 webp 的 blob id 在 `work/skill-icons/board-blobs.json`。
- **備用**：grok 第二版（`out/skill-v2/`）——Codex 版較乾淨、縮小後先機與急影較清楚，且使用者之後主要用 Codex；其 blob id 在 `board-blobs-grok.json`（已上傳成品但沒用到）。第一版水彩物件（`out/skill-7*.png` 等）否決。

### 提示詞（Codex，原文：brief-v3.txt）

```text
A sheet of 12 fantasy RPG skill icons for a mobile game, arranged in a grid of 3 columns and 4 rows, portrait 2:3 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, each tile has a dark gradient background in that row's color. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No border, no frame, no text, no letters, no numbers.

Row 1, crimson red to orange background (warrior):
1) one huge glowing orange crescent slash arc cleaving diagonally, the edge of a heavy broadsword at its tip
2) a short thick bright sandstone castle wall with battlements, glowing warm orange along its edges, embers around it
3) a blazing red heart wrapped in roaring golden flames, radiant golden light rays bursting behind it

Row 2, deep violet to indigo background (sorcerer):
1) a glowing violet magic orb cracking apart and exploding outward with white-violet energy
2) a swirling violet vortex pulling glowing blue sparks into a bright center
3) a wide surge of violet and blue arcane energy rushing upward like a fountain, radiant golden light rays bursting behind it

Row 3, dark emerald green background (thief):
1) two bright green slash streaks crossing in a sharp X
2) a glowing green figure made of light dashing sideways with swooshing wind streaks
3) a bright green lightning bolt striking forward diagonally, radiant golden light rays bursting behind it

Row 4, deep teal to cyan background (bard):
1) glowing teal music notes rising from a warm healing light with a small white cross of light
2) bright cyan sound waves rippling outward in concentric rings from a glowing center
3) a ring of glowing teal music notes circling around a bright center, radiant golden light rays bursting behind it
```


2026-12-12 為 `tier-one-job-skills` 產的 12 張技能圖示（`skills/skill-701`～`708`、`skill-601`～`604`）。手寫，不由 `build-docs.py` 產生。


## 第二版：grok 滿版方圖、厚塗發光（2026-12-12，備用）

使用者否決第一版的水彩物件風格（「技能 icon 我想用類似這樣風格的」，附一張線上遊戲技能列圖示的參考圖；只參考風格，參考圖沒有送給產圖工具）。

- **工具**：grok，提示詞只有文字。腳本 `.design-work/work/skill-icons/gen-row.sh`：一張 16:9 並排 3 格、白底隔開，`split.py` 依白底切成方圖，存到 `.design-work/out/skill-v2/<技能>.png`（約 360×360，不透明）。不用洋紅底，因為術士的紫色會被當成背景吃掉。
- **顏色**：一個職業一個色——戰士紅橘、術士紫藍、盜賊綠、樂手青；每排是同職業的兩個技能＋奧義，所以同色畫在同一張圖裡。
- **奧義**：提示詞加 `with radiant golden light rays bursting behind it`。
- **放法**：使用者說形狀不必照參考圖（「不一定要方型，我只是想表示圖示的風格」），維持現在的圓框：方圖填滿圓框內圈（直徑為框的 74%），總覽 `sheet3.py` → `.design-work/shots/skill-icons-v2-round.png`。
- **整頁試看**：使用者要看圓角方框放進頁面的樣子。`swap.js` 注入 AdventureFit（戰鬥中、技能欄位）與 CharacterFit（技能頁）的本機預覽，把圓章換成新圖示與新技能名（說明文字仍是板子原有示意），圓框與方框各截一次；`compare.py` 取 390×780 外框並排 → `shots/skill-icons-adventure.png`、`shots/skill-icons-character.png`。只是設計稿，沒有改板子與程式。
- **總覽（方框對照）**：`sheet2.py` → `.design-work/shots/skill-icons-v2.png`，附兩種放法（A：填滿圓框內圈；B：圓角方框）的 2 倍與 48px 實際大小。
- **第一版的可讀性問題**：重斬與連擊縮小後很像，先機（沙漏＋短劍）糊掉，魔力奔流太窄。這一版改成用顏色加形狀區分：重斬是單道弧光，連擊是 X 字；先機改成閃電，魔力奔流改成橫向展開的能量。

| 技能 | 圖案 |
|---|---|
| skill-701 重斬 | 單道大弧光＋劍尖（紅橘） |
| skill-702 鐵壁 | 亮色砂岩城垛牆＋紅橘火光（使用者嫌圓盾太黑、提議牆壁，2026-12-12 另跑 `skill-v2-wall` 三選一取第一格；舊盾與另兩格在 `out/skill-v2/alt/`） |
| skill-601 不屈 | 火焰包著的紅心＋金光 |
| skill-703 魔力過載 | 爆裂的紫色魔力球 |
| skill-704 魔力吸收 | 往內捲的紫藍漩渦 |
| skill-602 魔力奔流 | 往上噴的紫藍能量＋金光 |
| skill-705 連擊 | 綠色 X 字斬痕 |
| skill-706 急影 | 光做的奔跑人影＋綠色風痕（第一次產的兜帽暗影在 48px 太暗，另跑一排 `skill-v2-thief2` 只取中間這格；舊的留在 `out/skill-v2/alt/`） |
| skill-603 先機 | 綠色閃電＋金光 |
| skill-707 祝福之曲 | 從治癒光升起的音符 |
| skill-708 迴響 | 往外擴散的青色聲波 |
| skill-604 合奏 | 圍成一圈的音符＋金光 |

### 提示詞（grok，原文）

#### skill-v2-warrior

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark crimson red to deep orange gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) one huge glowing orange crescent slash mark cleaving diagonally from top right to bottom left, with the edge of a heavy broadsword at its tip, 2) a sturdy round steel shield glowing with red-hot light along its rim, sparks bouncing off its face, 3) a blazing red heart wrapped in roaring golden flames with radiant golden light rays bursting behind it
```

#### skill-v2-sorcerer

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark deep violet to indigo blue gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) a glowing violet magic orb cracking apart and exploding outward with bright white-violet energy bursting from the cracks, 2) a swirling violet vortex spiral pulling glowing blue sparks inward into a bright center, 3) a wide towering surge of violet and blue arcane energy rushing upward like a fountain, with radiant golden light rays bursting behind it
```

#### skill-v2-thief

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark dark emerald green gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) two bright green slash streaks crossing each other in a sharp X, quick and thin, 2) a dark hooded figure dashing sideways leaving three fading green afterimages behind, 3) a bright green lightning bolt striking forward diagonally, with radiant golden light rays bursting behind it
```

#### skill-v2-bard

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark deep teal to cyan gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) glowing teal music notes rising from a soft warm healing light with a small white cross of light, 2) bright cyan sound waves rippling outward in concentric rings from a glowing center point, 3) a ring of glowing teal music notes circling together around a bright center, with radiant golden light rays bursting behind it
```

#### skill-v2-thief2（只用急影）

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark dark emerald green gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) two bright green slash streaks crossing each other in a sharp X, quick and thin, 2) a pair of bright glowing green wind streaks swooshing sideways around a fading glowing cyan-green silhouette of a dashing figure, the figure made of light rather than shadow, 3) a bright green lightning bolt striking forward diagonally, with radiant golden light rays bursting behind it
```

#### skill-v2-wall（只用第一格：鐵壁）

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark bright crimson red to warm orange gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) a short thick castle wall of big bright sandstone blocks with battlements on top, glowing with warm orange light along its edges, sparks bouncing off its face, 2) a solid wall of large glowing orange-gold stone bricks standing firm, bright warm light shining through the mortar seams, 3) a bright fortress wall section of pale stone blocks surrounded by a glowing orange-red protective aura, a few embers floating
```

## 第一版：水彩物件（否決）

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
