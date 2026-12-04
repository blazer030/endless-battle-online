export const PollIntervalMilliseconds = 10_000
export const RequestTimeoutMilliseconds = 8_000
export const RestAfterBatchSeconds = 1
export const HitShakeSeconds = 0.25
export const SlashSeconds = 0.3
export const DamageNumberSeconds = 0.9
export const CriticalNumberPopSeconds = 0.18
export const PlateSeconds = 1.2
export const ImpactBurstSeconds = 0.8
export const BreathingCycleSeconds = 3
export const BeamSeconds = 0.35
export const MissSeconds = 0.8
export const StandOffSeconds = 0.6
export const LevelUpFlashSeconds = 1.2
export const DropFloatSeconds = 1.4
// 同一場掉落多件時，每件飄字依序晚這麼久出現
export const DropFloatStaggerSeconds = 0.3
// 住宿等待 5～15 秒，舞台淡出淡入最多只花這麼久
export const RestFadeMaxSeconds = 1.5
export const LevelUpHintMilliseconds = 3_000
// 開著的背包、任務、技能頁收到戰報訊號時重新載入，同一頁兩次至少間隔這麼久
export const PanelRefreshMilliseconds = 5_000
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
// 旅館的自動住宿門檻：最後一次按 −／＋ 後這麼久才送出（連按只送一次）
export const InnThresholdSaveDelayMilliseconds = 600
// 旅館、同伴從城鎮上的名牌或紙籤圓形展開／收回的時間（與 RevealLayer.css 一致）
export const RevealMilliseconds = 550
// 同伴：從頁面回入口時入口淡入
export const CompanionsEntranceFadeSeconds = 0.35
// 餵食成功時寵物跳兩下，每下這麼久
export const PetHopSeconds = 0.5
// 餵食成功時從柵欄浮起的字
export const FeedEffectSeconds = 1.4
// 背包頁動作成功的一行提示停留多久
export const BagNoticeMilliseconds = 2_400
// 翻書（菜單、帳簿，src/render/bookFlip.ts）：封面掀開、整本從櫃檯放大（晚一點開始）、5 張紙頁依序飛過
export const BookCoverOpenSeconds = 0.8
export const BookGrowDelaySeconds = 0.25
export const BookGrowSeconds = 1.1
export const BookLeafStartSeconds = 0.5
export const BookLeafGapSeconds = 0.15
export const BookLeafSeconds = 0.82
// 換分類時一張紙翻過整頁
export const BookTurnSeconds = 0.8
// 動畫播完、DOM 切過去後，畫布多蓋兩幀再加這麼久才收，免得中間露出底下
export const BookCanvasLingerMilliseconds = 120

// 商店頁：點卡片後背景放大到上半部才進店、「商店街」淡出回列表
export const ShopZoomMilliseconds = 420
export const ShopLeaveMilliseconds = 260
// 商店頁買成功的提示停留
export const ShopNoticeMilliseconds = 2_400
// 離開超過這個秒數，進冒險頁時才跳「離開期間」摘要
export const OfflineSummaryMinimumSeconds = 600

// 冒險頁：後端排的戰鬥事件一回合間隔 0.8 秒，舞台與技能列的動畫要在下一個事件前播完
export const AdventureRoundMilliseconds = 800
// 主角施展技能時，那一格印章發光一回合
export const SkillSealGlowMilliseconds = AdventureRoundMilliseconds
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
// 怪物被打倒後淡出、名牌收起
export const MonsterFadeMilliseconds = 1_000
export const PlateFadeMilliseconds = 600
// 住宿牌的倒數一秒跳一次
export const RestCountdownTickMilliseconds = 1_000
// 寵物代擋量用完，灰掉淡出、連名牌一起離場
export const PetRetireMilliseconds = 2_400
// 後端兩場戰鬥的間隔：膠著的墨章與雙方後退、逃跑的主角都留到下一場遭遇
export const FightIntervalMilliseconds = 2_000
// 任務達成、捕捉成功的紅緞帶
export const RibbonMilliseconds = 3_000
// 戰報讀取中的骨架行一明一暗的週期
export const LogSkeletonPulseMilliseconds = 1_000
// 移動成功後「已前往 …」膠囊停留
export const MovedToastMilliseconds = 3_000
// 地圖：從下方滑入、換大陸或選地點時地圖平移、地點面板升起、選中的圖釘上下跳的週期
export const MapOpenMilliseconds = 320
export const MapPanMilliseconds = 600
export const PlacePanelOpenMilliseconds = 280
export const PinBounceMilliseconds = 1_000
// 「已前往 …」膠囊浮現
export const ToastInMilliseconds = 250
// 羊皮紙面板（冒險設定、技能欄位）從下方升起；門檻量條跟著數值伸縮
export const SheetRiseMilliseconds = 280
export const ThresholdGaugeMilliseconds = 200
