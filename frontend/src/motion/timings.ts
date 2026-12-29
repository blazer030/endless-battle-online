export const PollIntervalMilliseconds = 10_000
export const RequestTimeoutMilliseconds = 8_000
// 冒險的請求回 409（別的請求正在寫同一個角色）後多久重送
export const ConflictRetryMilliseconds = 1_000
// 冒險的請求失敗（409 以外）後多久重試一次；再失敗才交回輪詢
export const FailureRetryMilliseconds = 2_000
export const RestAfterBatchSeconds = 1
// 角色頁密藥剩餘分鐘的重算間隔
export const BuffTickMilliseconds = 30_000
// 城鎮加成列與旅館的剩餘時間：不到 1 小時要顯示秒，每秒重算
export const CountdownTickMilliseconds = 1_000
// 標題背景依時段換圖，畫面開著時隔這麼久重算一次
export const TimeOfDayRefreshMilliseconds = 60_000
// 註冊成功蓋上蠟封後，停這麼久再開始讀角色
export const RegisterSealSettleMilliseconds = 900
// 註冊成功但登入失敗、換回自己那張證後，空白證停這麼久再清空放回那疊（兩張證互換的動畫 0.55 秒）
export const RegisterCardReturnMilliseconds = 600
// 讀角色時，過這麼久還沒好才浮出墨點，快的時候不閃
export const InkDotsDelaySeconds = 0.45
// 共用的等待墨點（ui/feedback）：送出後過這麼久還沒回應才出現，同標題頁讀角色（與 ActionWait.css 一致）
export const ActionWaitDelaySeconds = InkDotsDelaySeconds
// 墨點出現後至少停這麼久才收，免得閃一下就不見
export const ActionWaitMinimumMilliseconds = 300
export const ActionWaitFadeInSeconds = 0.2
export const ActionWaitFadeOutSeconds = 0.15
// 共用彈窗（成功、失敗、確認）：淡入＋從 0.92 倍放大、淡出（與 Popup.css 一致）
export const PopupInSeconds = 0.22
export const PopupOutSeconds = 0.15
// 「歡迎回來」「踏上旅途」過場停留多久再進遊戲
export const PassageMilliseconds = 2_400
// 打開網頁沒角色或讀不到時，過場背景疊在下一個畫面上淡出（延遲 0.3 秒＋0.6 秒，與 Passage.css 一致）
export const PassageLeaveMilliseconds = 900
// 城鎮左右滑完後這麼久內的紙籤點擊不算（從紙籤上開始滑時，放開會再觸發點擊）
export const SwipeClickGuardMilliseconds = 300
// 旅館、同伴從城鎮上的名牌或紙籤圓形展開／收回的時間（與 RevealLayer.css 一致）
export const RevealMilliseconds = 550
// 同伴：從頁面回入口時入口淡入
export const CompanionsEntranceFadeSeconds = 0.35
// 餵食成功時寵物跳兩下，每下這麼久
export const PetHopSeconds = 0.5
// 餵食成功時從柵欄浮起的字
export const FeedEffectSeconds = 1.4
// 離開超過這個秒數，進冒險頁時才跳「離開期間」摘要
export const OfflineSummaryMinimumSeconds = 600

// 冒險頁：後端排的戰鬥事件一個動作的長度，舞台與技能列的動畫要在下一個動作前播完
export const AdventureActionMilliseconds = 500
// 模擬戰鬥：一個動作至少停留多久才換下一個；連打比這久時，等最後一下落地後再過這段時間
export const SimulationActionMilliseconds = 760
export const SimulationLastHitMilliseconds = 260
// 模擬戰鬥：紀錄面板展開、收起
export const SimulationExpandMilliseconds = 200
// 傷害數字：動畫照稿以 2.4 秒一圈的百分比寫，數字在 28%（約 0.67 秒）淡完，提示留到淡完
export const DamageCycleMilliseconds = 2_400
export const DamageNumberMilliseconds = 680
// 技能的真實傷害過這麼久才跳出（出手見 StrikeImpactDelayMilliseconds）；
// 同一次出手每多一行晚 0.1 秒
export const DamageNumberDelayMilliseconds = 90
export const DamageLineStaggerMilliseconds = 100
// 同一個目標又挨一下時，還在的舊數字往上滑開；不長於最短的延後，新的跳出時已經讓開
export const DamagePushMilliseconds = 90
// 魔法抵抗：受擊方身上的光點散開、淡掉
export const MagicResistMotesMilliseconds = 380
// 主角施展技能時，那一格印章發光一個動作
export const SkillSealGlowMilliseconds = AdventureActionMilliseconds
// 技能冷卻完，那一格印章閃一次
export const SkillSealReadyMilliseconds = 350
// 換好技能後，有變動的那幾格彈一下
export const SkillSealSwapMilliseconds = 400
// 手機長按技能印章這麼久才出提示泡泡
export const LongPressMilliseconds = 500
// 舞台：打倒怪物後掉落的道具名一個一個飄起
export const DropFloatIntervalMilliseconds = 450
// 每個道具名從怪物身上飄起到淡出
export const DropFloatMilliseconds = 3_000
// 升級：主角頭上「升級！」與狀態框的 Lv 發光
export const LevelUpMilliseconds = 3_000
// 升級期間狀態框的 Lv 一明一暗的週期
export const LevelGlowPulseMilliseconds = 1_000
// 怪物被打倒後名牌收起；量條的過渡
export const PlateFadeMilliseconds = 600
// 等待的牌子（住宿、下一場）一秒跳一次
export const WaitCountdownTickMilliseconds = 1_000
// 任務掛牌：播到進度後過這麼久才動；彈一下；「+1」淡入、停留、淡出，同時上飄
export const PlaqueAdvanceDelayMilliseconds = 80
export const PlaqueBounceMilliseconds = 350
export const PlaquePlusFadeInMilliseconds = 100
export const PlaquePlusHoldMilliseconds = 500
export const PlaquePlusFadeOutMilliseconds = 350
// 委託變成可回報：金框一明一暗的週期、漸弱到沒有
export const PlaqueFlashBlinkMilliseconds = 300
export const PlaqueFlashMilliseconds = 1_200
// 戰報讀取中的骨架行一明一暗的週期
export const LogSkeletonPulseMilliseconds = 1_000
// 戰報剛加進來的升級格：底帶由左展開、icon 彈出，同時開始、只播一次
export const LevelLineBandMilliseconds = 600
export const LevelLineIconPopMilliseconds = 400
// 「已前往 …」「設定好了」這類膠囊停留多久
export const CapsuleMilliseconds = 3_000
// 地圖：換大陸或選地點時平移，選中的圖釘彈一下
export const MapPanMilliseconds = 350
export const PinBounceMilliseconds = 400
// 換大區的星數：圖釘上的建議等級跳一下
export const LevelJumpMilliseconds = 400
// 剛解放的那顆星彈出來
export const LiberatedStarMilliseconds = 500
// 可以解放的星一大一小的週期
export const LiberationReadyPulseMilliseconds = 1_200

// 能力明細：一列展開／收起（帳目框長高、⌄ 轉向）
export const StatDetailRowSeconds = 0.25

// 冒險頁舞台的戰鬥圖（game/heroPose.ts、monsterPose.ts、petPose.ts）：出手在事件後這麼久命中
export const StrikeImpactDelayMilliseconds = 225
// 揮擊：命中前衝刺多久；多段的下一下命中前多久換回舉起格；最後一下之後停多久才回位，
// 整個動作至少多長（單下、多段）；回位多久
export const HeroStrikeDashMilliseconds = 100
export const HeroStrikeRaiseMilliseconds = 25
export const HeroStrikeHoldMilliseconds = 80
export const HeroSingleStrikeMilliseconds = 360
export const HeroMultipleStrikeMilliseconds = 430
export const HeroStrikeReturnMilliseconds = 140
// 待機呼吸的週期
export const IdleBreathMilliseconds = 1_600
// 施法：起手往後仰多久、每下命中時後座多久
export const HeroCastLeanMilliseconds = 100
export const HeroCastKickMilliseconds = 90
// 集氣、喝藥起手小跳多久
export const HeroSmallHopMilliseconds = 150
// 主角挨打的受擊格；閃避在命中前這麼久開始、歷時多久
export const HeroHitMilliseconds = 340
export const HeroDodgeLeadMilliseconds = 75
export const HeroDodgeMilliseconds = 250
// 怪物倒下事件後多久換勝利格、維持多久、換上時跳一下多久
export const HeroVictoryDelayMilliseconds = 550
export const HeroVictoryMilliseconds = 750
export const HeroVictoryHopMilliseconds = 300
// 受擊白閃最亮時的不透明度
export const HitFlashStrength = 0.6
// 怪物的受擊格；主角沒打中時在命中前這麼久往後跳、歷時多久
export const MonsterHitMilliseconds = 300
export const MonsterHopLeadMilliseconds = 60
export const MonsterHopMilliseconds = 300
// 撲擊：蓄力壓扁多久、碰到主角後停多久；命中在 StrikeImpactDelayMilliseconds，剩下的時間跳回站位
export const MonsterLungeCrouchMilliseconds = 125
export const MonsterLungeHoldMilliseconds = 75
// 倒下：先演多久受擊格、換倒下格後白閃多久退完；過多久開始淡出、淡多久
export const MonsterDefeatHitMilliseconds = 165
export const MonsterDefeatFlashMilliseconds = 165
export const MonsterDefeatFadeDelayMilliseconds = 715
export const MonsterDefeatFadeMilliseconds = 330

// 寵物（game/petPose.ts），出手在 StrikeImpactDelayMilliseconds 命中。
// 待機、這回合不動的呼吸週期
export const PetIdleBreathMilliseconds = 800
export const PetIdleRoundBreathMilliseconds = 1_600
// 登場：從上方落下多久（前一小段淡入）、彈一下站定多久
export const PetEntranceFadeInMilliseconds = 45
export const PetEntranceFallMilliseconds = 225
export const PetEntranceSettleMilliseconds = 275
// 落地時腳邊的一團煙
export const PetDustMilliseconds = 450
// 扣血時白色的那一截先停多久、再縮多久
export const PetBarLossHoldMilliseconds = 200
export const PetBarLossMilliseconds = 450
// 撲擊：蓄力壓扁多久、命中後停多久、跳回多久（從命中起算到這時都畫在主角前面）
export const PetStrikeCrouchMilliseconds = 125
export const PetStrikeHoldMilliseconds = 75
export const PetStrikeReturnMilliseconds = 200
export const PetStrikeInFrontMilliseconds = 200
// 擋：跳到主角前面多久（到這時改畫在主角前面）、命中後停多久、跳回多久
export const PetGuardArriveMilliseconds = 150
export const PetGuardInFrontMilliseconds = 60
export const PetGuardHoldMilliseconds = 85
export const PetGuardReturnMilliseconds = 190
// 受擊格與白閃
export const PetHitMilliseconds = 320
// 倒下，從傷害落下起算：受擊格多久、冒煙、開始淡出、淡多久；接著會被叫回來時快一點
export const PetFallHitMilliseconds = 150
export const PetFallSmokeMilliseconds = 300
export const PetFallFadeDelayMilliseconds = 330
export const PetFallFadeMilliseconds = 210
export const PetReturnFallHitMilliseconds = 112
export const PetReturnFallSmokeMilliseconds = 225
export const PetReturnFallFadeDelayMilliseconds = 248
export const PetReturnFallFadeMilliseconds = 157
// 叫回：傷害落下後多久升起光柱（倒在別處、倒在站位）、光柱多久收完；升起後多久開始長、長多久
export const PetPillarAfterFallAwayMilliseconds = 300
export const PetPillarAfterFallAtHomeMilliseconds = 405
export const PetPillarMilliseconds = 700
export const PetRiseDelayMilliseconds = 150
export const PetRiseMilliseconds = 225
// 離場：打贏後多久開始；原地跳一下多久、整段多久。主角倒下時傷害落下後多久開始淡出、淡多久
export const PetLeaveAfterWinMilliseconds = 600
export const PetLeaveHopMilliseconds = 154
export const PetLeaveMilliseconds = 700
export const PetHeroDefeatFadeDelayMilliseconds = 300
export const PetHeroDefeatFadeMilliseconds = 600
// 寵物回血時往上飄的綠十字
export const PetHealMotesMilliseconds = 700

// 行進（game/march.ts）：等速時每秒走幾 px；起步、停下各多久；打倒怪物後多久起步
export const MarchSpeedPixelsPerSecond = 64
export const MarchRampMilliseconds = 500
export const MarchStartAfterDefeatMilliseconds = 1_300
// 膠著的墨章留多久；收掉時怪物開始淡出、主角起步
export const StandOffSealMilliseconds = 1_400
// 膠著時雙方往後退多久
export const StandOffStepMilliseconds = 300
// 逃跑（從逃跑事件起算）：鏡頭從什麼時候開始往回追、什麼時候追到最快、什麼時候開始放慢、什麼時候停下，
// 主角轉回右邊後什麼時候再起步；最快是等速的幾倍
export const EscapeViewStartMilliseconds = 700
export const EscapeViewFastestMilliseconds = 1_000
export const EscapeViewSlowdownMilliseconds = 1_800
export const EscapeReturnedMilliseconds = 2_300
export const EscapeMarchStartMilliseconds = 2_600
export const EscapeViewSpeedRatio = 3

// 怪物進場（從遭遇事件起算）：衝進來多久、衝過站位幾 px、退回站位多久；
// 傾斜（弧度，以腳底為軸）：衝的時候往前倒多少、多久，接著煞車往後仰多少、多久
export const MonsterEntranceRushMilliseconds = 500
export const MonsterEntranceOvershootPixels = 10
export const MonsterEntranceSettleMilliseconds = 200
export const MonsterEntranceLeanRadians = 0.09
export const MonsterEntranceLeanMilliseconds = 420
export const MonsterEntranceRecoilRadians = 0.07
export const MonsterEntranceRecoilMilliseconds = 280
// 逃跑的主角：轉身小跳多久、跑到畫面外多久、什麼時候從左邊滑回來（回到站位是 EscapeReturnedMilliseconds）、
// 什麼時候轉回右邊
export const EscapeTurnMilliseconds = 120
export const EscapeRunMilliseconds = 900
export const EscapeComeBackMilliseconds = 1_400
export const EscapeTurnBackMilliseconds = 2_450
// 逃跑時腳邊揚起的三團煙塵：各在什麼時候、每團多久
export const EscapeDustMilliseconds = [120, 340, 560]
export const EscapeDustPuffMilliseconds = 600
// 住宿的床：主角倒下（事件）多久後換成床；床與主角交替淡入淡出多久；
// 床出現多久後開始飄 Z、三個 Z 各飄一輪多久
export const BedAfterDefeatMilliseconds = 1_825
export const BedFadeMilliseconds = 350
export const ZzzStartMilliseconds = 400
export const ZzzCycleMilliseconds = 1_800
// 沒打倒的怪物什麼時候開始淡出（膠著是墨章收掉時）、淡多久
export const EscapeMonsterFadeMilliseconds = 2_100
export const MonsterLeaveFadeMilliseconds = 400

// 共用元件（ui/kit）：面板出現（淡入＋往上位移）
export const PanelAppearMilliseconds = 200
// 商店：進出店時背景淡入淡出
export const ShopBackgroundFadeMilliseconds = 250
// 清單讀取中的空白列：來回一次呼吸的一半
export const PlaceholderPulseMilliseconds = 1100
// 對話框的失敗結果：左右晃一次；整層滑進來（TalkMoveMilliseconds）後才開始
export const DialogueShakeMilliseconds = 360
// 再做一次的新結果：結果圖示與卡上的道具圖彈一下
export const ResultHopMilliseconds = 320
// 勳章所再換一次：卡片上累計的數字閃一下綠色
export const ExchangeCountFlashMilliseconds = 600
// 對話框右下「還有下文」的三角形上下跳的週期
export const DialogueMarkerMilliseconds = 1_200
// 前層（說話、確認）：整層一起淡入淡出；立繪、對話框、選項的位移；後面的壓暗
export const TalkFadeMilliseconds = 140
export const TalkMoveMilliseconds = 240
export const TalkScrimMilliseconds = 200
// 「有裝備會失效」剛出現時，這段時間內的確認不算：按鈕跟前一步在同一個位置，連點會按到
export const InactiveQuestionGuardMilliseconds = 500
// 背包擴充成功：現在的格數亮一下、浮起的「+S」多久散掉
export const BagCapacityGrewMilliseconds = 500
export const BagCapacityGainMilliseconds = 800
// 開箱、孵蛋：得到的東西從剪影變回原色、落地站好
export const BagGainedMilliseconds = 850

// 戰鬥特效（game/skillEffects.ts）：命中從 StrikeImpactDelayMilliseconds 起。刀光留多久、命中多久收完、
// 飛射的箭在事件後多久離手、噴出的火在命中後多久散掉
export const EffectTrailMilliseconds = 200
export const EffectImpactMilliseconds = 320
export const EffectShotLeavesMilliseconds = 75
export const EffectBreathFadeMilliseconds = 260
// 輔助特效從技能事件起多久收完（最後五分之一淡出，淡進下一個動作）；光環一圈擴散多久、第二圈晚多久、
// 光點往上飄多久
export const EffectSupportMilliseconds = 600
export const EffectAuraRingMilliseconds = 420
export const EffectAuraRingStaggerMilliseconds = 80
export const EffectAuraMoteMilliseconds = 320
// 施放時背景壓多暗、漸暗與恢復多久
export const EffectDimStrength = 0.28
export const EffectDimInMilliseconds = 60
export const EffectDimOutMilliseconds = 120
// 重擊命中時舞台震多久、上下多少（舞台 px）
export const EffectShakeMilliseconds = 160
export const EffectShakeDistance = 2
// 資訊頁：打開明細時清單淡出、關掉淡入；按鈕底色變化
export const InfoListFadeMilliseconds = 200
export const InfoPressMilliseconds = 100

// 神殿：轉職完成時職業場景淡入多久；立繪晚多久、用多久浮上來站好
export const JobSceneFadeMilliseconds = 400
export const JobPortraitDelayMilliseconds = 100
export const JobPortraitRiseMilliseconds = 550
// 轉生演出（從收到成功回應起算）：全長；對話框什麼時候出現；等級什麼時候開始倒數、數多久。
// 其他各段的時間在 ui/temple/TempleScreen.css
export const RebirthCeremonyMilliseconds = 3_400
export const RebirthDialogueMilliseconds = 2_470
export const RebirthCountdownStartMilliseconds = 450
export const RebirthCountdownMilliseconds = 1_250

// 標題：城鎮推近多久；招牌、面板淡出淡入；面板換成註冊時長高；歡迎回來蓋上淡色；Touch to Start 一明一暗的一半
export const TitleApproachMilliseconds = 1_400
export const TitleFadeMilliseconds = 300
export const TitlePanelGrowMilliseconds = 200
export const WelcomeFadeMilliseconds = 600
export const TouchToStartPulseMilliseconds = 1_800
// 「歡迎回來」停留多久再進城；點一下提早
export const WelcomeBackMilliseconds = 2_400
// 換畫面的暖光：蓋滿多久、退掉多久
export const WarmLightCoverMilliseconds = 500
export const WarmLightFadeMilliseconds = 800

// 建立角色：確認與看職業時，背後換成職業場景
export const CreationSceneFadeMilliseconds = 300
// 出發：登記證、按鈕、對話框收掉
export const DepartureClearMilliseconds = 250
// 暖光晚一點開始、蓋滿；角色同時走到正中間
export const DepartureDelayMilliseconds = 200
export const DepartureLightMilliseconds = 600
export const DepartureWalkMilliseconds = 1_200
// 送出成功後多久換成城外、光開始退；那之後城外的遠景慢慢推遠、對話框多久出現
export const DepartureArriveMilliseconds = 900
export const DepartureSettleMilliseconds = 1_700
export const DepartureDialogueMilliseconds = 1_000
// 剛到結尾的這段時間裡，第一下只跳過動畫，免得連點就進了城
export const DepartureGuardMilliseconds = 1_500
// 點一下跳到結尾時，光與角色很快到位
export const DepartureCutLightMilliseconds = 200
export const DepartureCutWalkMilliseconds = 250
