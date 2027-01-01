using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Jobs;
using EndlessBattle.Application.Skills;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Api.Endpoints;

// 欄位允許 null：缺欄位時由 Application 的驗證回 400，而不是在反序列化時失敗
public sealed record CredentialsRequest(string? Username, string? Password);

public sealed record RegisterResponse(long AccountId);

public sealed record LoginResponse(string AccessToken);

public sealed record AccountResponse(long AccountId, string Username);

public sealed record CreateCharacterRequest(
    string? Name,
    int? Sex,
    int? Birth,
    string? JobId);

// 兩份傷害是上限，職業不打的那一種是 0；八個戰鬥值都含裝備；暴擊傷害是百分比（現職的值加固定值補正，不含技能）
public sealed record StatsResponse(
    int Strength,
    int Intelligence,
    int Agility,
    int Spirit,
    int PhysicalDamage,
    int MagicDamage,
    int PhysicalArmor,
    int MagicArmor,
    int Hit,
    int Evasion,
    int PhysicalCritical,
    int MagicCritical,
    int PhysicalCriticalResistance,
    int MagicCriticalResistance,
    int MagicResistance,
    int StatusResistance,
    int MaxHealthPoints,
    int MaxManaPoints,
    int PhysicalCriticalDamage,
    int MagicCriticalDamage);

// 四項裸點
public sealed record BaseStatsResponse(int Strength, int Intelligence, int Agility, int Spirit);

// 升級回報（規格 level-up-popup）：一次請求升的級合計；熟練度都加在現職 JobId。
// MasterySkillName 只在這次把職業練滿、而且職業有奧義時有值
public sealed record LevelUpReportResponse(
    int LevelBefore,
    int LevelAfter,
    BaseStatsResponse Growth,
    int MaxHealthPointsGrowth,
    int MaxManaPointsGrowth,
    string JobId,
    string JobName,
    long Proficiency,
    int ProficiencyLevelBefore,
    int ProficiencyLevelAfter,
    string? MasterySkillName)
{
    internal static LevelUpReportResponse? From(LevelUpReport? report) => report is null
        ? null
        : new(
            report.LevelBefore,
            report.LevelAfter,
            new BaseStatsResponse(report.Growth.Strength, report.Growth.Intelligence, report.Growth.Agility, report.Growth.Spirit),
            report.MaxHealthPointsGrowth,
            report.MaxManaPointsGrowth,
            report.JobId,
            report.JobName,
            report.Proficiency,
            report.ProficiencyLevelBefore,
            report.ProficiencyLevelAfter,
            report.MasterySkillName);
}

// Stats 為有效值（裸點 + 裝備）
public sealed record CharacterResponse(
    string Name,
    int Level,
    long Experience,
    long NextLevelExperience,
    long Money,
    int HealthPoints,
    int ManaPoints,
    int Sex,
    int Birth,
    string JobId,
    string JobName,
    // 職業偏物理還是魔法：同時打出兩種傷害的一下，舞台照它選動作
    AttackKind DominantAttackKind,
    StatsResponse Stats,
    BaseStatsResponse BaseStats,
    int BaseMaxHealthPoints,
    int BaseMaxManaPoints,
    int PlaceId,
    string PlaceName,
    int? SubPlace,
    string? SubPlaceName,
    string AreaName,
    IReadOnlyList<JobProficiencyResponse> JobProficiency,
    AdventureSettingsResponse Settings);

// 冒險設定：用藥 0 表示不用；住宿 -1 表示略過該條件；逃跑 0 表示不逃。兩個藥水沒選是 null
public sealed record AdventureSettingsResponse(
    int PotionHealthPointsPercent,
    int PotionManaPointsPercent,
    int RestHealthPointsPercent,
    int RestManaPointsPercent,
    int EscapeHealthPointsPercent,
    string? HealthPotionItemId,
    string? ManaPotionItemId);

// 範圍由 Domain 驗證；數值欄位缺漏時回 400，藥水沒帶就是沒選
public sealed record AdventureSettingsRequest(
    int? PotionHealthPointsPercent,
    int? PotionManaPointsPercent,
    int? RestHealthPointsPercent,
    int? RestManaPointsPercent,
    int? EscapeHealthPointsPercent,
    string? HealthPotionItemId = null,
    string? ManaPotionItemId = null);

// 道具與魔石的加成；八個戰鬥值排在最後
public sealed record StatBonusResponse(
    int Strength,
    int Intelligence,
    int Agility,
    int Spirit,
    int PhysicalAttack,
    int MagicAttack,
    int PhysicalArmor,
    int MagicArmor,
    int ArmorPenetration,
    int MaxHealthPoints,
    int Hit,
    int Evasion,
    int PhysicalCritical,
    int MagicCritical,
    int PhysicalCriticalResistance,
    int MagicCriticalResistance,
    int MagicResistance,
    int StatusResistance)
{
    internal static StatBonusResponse From(StatBonus bonus) =>
        new(bonus.Strength, bonus.Intelligence, bonus.Agility, bonus.Spirit, bonus.Attack, bonus.MagicAttack, bonus.Defense, bonus.MagicDefense,
            bonus.ArmorPenetration, bonus.MaxHealthPoints,
            bonus.Hit, bonus.Evasion, bonus.PhysicalCritical, bonus.MagicCritical, bonus.PhysicalCriticalResistance, bonus.MagicCriticalResistance, bonus.MagicResistance, bonus.StatusResistance);
}

// 裝備需求只比對這四項裸點
public sealed record EquipmentRequirementResponse(int Strength, int Intelligence, int Agility, int Spirit)
{
    internal static EquipmentRequirementResponse From(EquipmentRequirement requirement) =>
        new(requirement.Strength, requirement.Intelligence, requirement.Agility, requirement.Spirit);
}

public sealed record AdvanceSummaryResponse(
    int Fights,
    int Wins,
    int Losses,
    int Timeouts,
    long Experience,
    long Money,
    long Proficiency,
    int LevelsGained,
    int SkillsCast,
    int Drops,
    int PotionsUsed,
    int MissionKills,
    int Escapes,
    int Rests,
    long RestCost,
    int RestPenalties)
{
    internal static AdvanceSummaryResponse From(AdvanceSummary summary) => new(
        summary.Fights,
        summary.Wins,
        summary.Losses,
        summary.Timeouts,
        summary.Experience,
        summary.Money,
        summary.Proficiency,
        summary.LevelsGained,
        summary.SkillsCast,
        summary.Drops,
        summary.PotionsUsed,
        summary.MissionKills,
        summary.Escapes,
        summary.Rests,
        summary.RestCost,
        summary.RestPenalties);
}

public sealed record JobProficiencyResponse(string JobId, long Proficiency);

// Events 只含 advance 在請求當下開的那一次遭遇（第 0 秒起），沒在看的場次只計入 Summary；EventsCoverAll 為 false 表示有戰鬥被略去（只略去住宿仍為 true）
// Mercenary 只在這次推進有傭兵戰鬥時才有值
// WaitSecondsLeft、WaitEvent 同 MoveResponse；這次沒有事件時 WaitEvent 是存在角色上的等待
// LevelUp 涵蓋整段結算（含事件以外的場次與傭兵戰鬥），沒升級是 null
public sealed record AdvanceResponse(
    IReadOnlyList<BattleEventResponse> Events,
    AdvanceSummaryResponse Summary,
    bool EventsCoverAll,
    CharacterResponse Character,
    MercenaryReportResponse? Mercenary,
    double WaitSecondsLeft,
    BattleEventResponse? WaitEvent,
    LevelUpReportResponse? LevelUp,
    CurrentAreaStarsResponse AreaStars,
    IReadOnlyList<ActiveMissionResponse> ActiveMissions);

// 進冒險頁的結算：欄位同 AdvanceResponse，另外帶離開期間報告；要不要顯示摘要由前端比對 Offline.AwaySeconds 決定
public sealed record AdventureOfflineResponse(
    IReadOnlyList<BattleEventResponse> Events,
    AdvanceSummaryResponse Summary,
    bool EventsCoverAll,
    CharacterResponse Character,
    MercenaryReportResponse? Mercenary,
    double WaitSecondsLeft,
    BattleEventResponse? WaitEvent,
    OfflineReportResponse Offline,
    LevelUpReportResponse? LevelUp,
    CurrentAreaStarsResponse AreaStars,
    IReadOnlyList<ActiveMissionResponse> ActiveMissions);

// 手邊的委託在請求完成後的現況，順序與數值同任務板的 Active；只帶冒險頁的掛牌用得到的欄位。Owned 是結算後背包中的持有數
public sealed record ActiveMissionResponse(
    string Id,
    string Title,
    bool Daily,
    IReadOnlyList<ActiveMissionKillResponse> Kills,
    IReadOnlyList<ActiveMissionDeliverResponse> Deliver,
    MissionPetResponse? DeliverPet,
    ActiveMissionRequiredSkillResponse? RequiredSkill,
    bool Ready,
    DateTimeOffset? ExpiresAt);

public sealed record ActiveMissionKillResponse(string MonsterId, string MonsterName, int Count, int Progress);

public sealed record ActiveMissionDeliverResponse(string ItemId, string Name, int Quantity, int Owned);

public sealed record ActiveMissionRequiredSkillResponse(string SkillId, string Name, int Level, bool Met);

// 請求完成後角色所在大區的星數：Selected 目前選幾星、Total 共幾顆；LiberationReady 是下一顆星的解放任務現在就能完成
public sealed record CurrentAreaStarsResponse(int Selected, int Total, bool LiberationReady)
{
    internal static CurrentAreaStarsResponse From(CurrentAreaStars stars) => new(stars.Selected, stars.Total, stars.LiberationReady);
}

// AwaySeconds 是沒回報過的時間從哪裡開始、到現在的整秒數（不受 24 小時上限影響）；Capped 表示超過上限、上限之後的時間被捨棄；
// CaughtUp 為 false 表示一次只補一段、還沒補到現在，要再送一次；
// Items 依道具彙總、照第一次掉落的順序；Missions 只列擊殺進度有增加的任務
public sealed record OfflineReportResponse(
    long AwaySeconds,
    bool Capped,
    int LevelBefore,
    IReadOnlyList<OfflineItemResponse> Items,
    int DiscardedItems,
    IReadOnlyList<OfflineMissionResponse> Missions,
    bool CaughtUp)
{
    internal static OfflineReportResponse From(OfflineReport report, bool caughtUp) => new(
        report.AwaySeconds,
        report.Capped,
        report.LevelBefore,
        report.Items.Select(item => new OfflineItemResponse(item.ItemId, item.Name, item.Quantity)).ToList(),
        report.DiscardedItems,
        report.Missions.Select(mission => new OfflineMissionResponse(mission.MissionId, mission.Title, mission.Progress, mission.Required, mission.TargetsMet)).ToList(),
        caughtUp);
}

public sealed record OfflineItemResponse(string ItemId, string Name, int Quantity);

// Progress、Required 是各目標的合計；TargetsMet 表示每個目標都滿了
public sealed record OfflineMissionResponse(string MissionId, string Title, int Progress, int Required, bool TargetsMet);

// Fights 是這次推進的場數；Recent 是最後 5 場，依時間；Dismissed 表示次數用完、已解除僱用
public sealed record MercenaryReportResponse(
    string Name,
    int Fights,
    int Wins,
    long Experience,
    long Money,
    int LevelsGained,
    int Remaining,
    bool Dismissed,
    IReadOnlyList<MercenaryFightResponse> Recent);

public sealed record MercenaryFightResponse(DateTimeOffset At, string MonsterId, string MonsterName, bool Won, long Experience, long Money);

public sealed record LearnSkillRequest(string? SkillId);

// 省略的欄位＝清空；發動率由技能決定，請求不帶
public sealed record SetSkillSlotsRequest(IReadOnlyList<SkillSlotRequest?>? Slots);

public sealed record SkillSlotRequest(int? Slot, string? SkillId);

// Jobs：目前職業，以及教過已學技能或奧義已練成的職業，各一份技能清單（角色頁技能頁）；Skills 是舊技能分頁用的清單
public sealed record SkillOverviewResponse(
    string JobId,
    IReadOnlyList<SkillResponse> Skills,
    IReadOnlyList<SkillSlotResponse> Slots,
    IReadOnlyList<SkillJobResponse> Jobs);

public sealed record SkillJobResponse(string JobId, string JobName, int Tier, bool Current, IReadOnlyList<LearnableSkillResponse> Skills);

// Rows 是目前等級的數值列（未學為 null）；Next 在滿級時為 null；Mastery 是已練滿職業的奧義
public sealed record LearnableSkillResponse(
    string Id,
    string Name,
    SkillType SlotType,
    SkillTiming Timing,
    string Description,
    string? Icon,
    int Level,
    int MaxLevel,
    IReadOnlyList<SkillDetailRowResponse>? Rows,
    SkillPrerequisiteCheckResponse? Prerequisite,
    LearnableSkillNextLevelResponse? Next,
    bool Mastery);

public sealed record LearnableSkillNextLevelResponse(
    int Level, long Money, IReadOnlyList<SkillDetailRowResponse> Rows, bool CanLearn, bool EnoughMoney);

// Kind 是 Trigger（發動）、Cost（消耗）、Effect（效果）、Cooldown（冷卻）；列名由前端決定
public sealed record SkillDetailRowResponse(SkillDetailKind Kind, string Text);

// Level 0 表示尚未學習；Summary 是目前等級的效果文字（未學為 null），Description 是技能的文字說明；Prerequisite 在沒有前置技能時為 null；Next 在已滿級時為 null
public sealed record SkillResponse(
    string Id,
    string Name,
    SkillType SlotType,
    SkillTiming Timing,
    string Description,
    string? Icon,
    int Level,
    int MaxLevel,
    string? Summary,
    bool TaughtByCurrentJob,
    SkillPrerequisiteCheckResponse? Prerequisite,
    SkillNextLevelResponse? Next);

public sealed record SkillPrerequisiteResponse(string SkillId, string Name, int Level);

public sealed record SkillPrerequisiteCheckResponse(string SkillId, string Name, int Level, bool Met);

public sealed record SkillNextLevelResponse(int Level, long Money, string Summary, bool CanLearn, bool EnoughMoney);

public sealed record SkillSlotResponse(int Slot, string SkillId);

public sealed record JobOptionResponse(
    string Id,
    string Name,
    int Tier,
    string? ParentId,
    string? ParentName,
    IReadOnlyList<JobStatCheckResponse> StatRequirements,
    string MainStat,
    JobGrowthResponse Growth,
    int? StartingHealthPoints,
    int? StartingManaPoints,
    bool Current,
    bool Eligible,
    long Proficiency,
    IReadOnlyList<JobOptionSkillResponse> Skills,
    IReadOnlyList<JobBonusResponse> Bonuses,
    int ProficiencyLevel,
    long ProficiencyInLevel,
    long? ProficiencyForNextLevel,
    IReadOnlyList<JobProficiencyRequirementCheckResponse> ProficiencyRequirements,
    IReadOnlyList<JobLevelBonusResponse> ProficiencyLevelBonuses,
    JobMasterySkillResponse? MasterySkill);

// 能力明細：Values 照力量、智力、敏捷、精神、八個戰鬥值、物理護甲、魔法護甲；職業不打的那種傷害為 null
public sealed record StatBreakdownResponse(
    IReadOnlyList<StatBreakdownValueResponse> Values, DamageBreakdownResponse? PhysicalDamage, DamageBreakdownResponse? MagicDamage)
{
    public static StatBreakdownResponse From(StatBreakdown breakdown) => new(
        breakdown.Values.Select(value => new StatBreakdownValueResponse(
            value.Target, value.Terms.Select(DamageTermResponse.From).ToList(), value.Base, value.Equipment,
            value.JobFlat, value.ProficiencyFlat, value.Subtotal, value.JobPercent, value.ProficiencyPercent, value.Value, value.Floored)).ToList(),
        DamageBreakdownResponse.From(breakdown.PhysicalDamage),
        DamageBreakdownResponse.From(breakdown.MagicDamage));
}

// Terms 是戰鬥值與護甲的能力×權重（只列權重大於 0 的，照力量、智力、敏捷、精神；能力是空的）；
// Base 是自己的能力，戰鬥值與護甲是 Terms 乘積的和四捨五入；
// Subtotal 是 Base＋Equipment＋兩種固定值；Value 等於角色資料的數字；Floored 是算出來低於 0、Value 當成 0（護甲不會）
public sealed record StatBreakdownValueResponse(
    JobBonusTarget Target,
    IReadOnlyList<DamageTermResponse> Terms,
    int Base,
    int Equipment,
    int JobFlat,
    int ProficiencyFlat,
    int Subtotal,
    decimal JobPercent,
    decimal ProficiencyPercent,
    int Value,
    bool Floored);

// BaseDamage 是各項調整後能力×權重的和（不捨入）；Maximum、Minimum 是戰鬥用的傷害範圍
public sealed record DamageBreakdownResponse(
    IReadOnlyList<DamageTermResponse> Terms, double BaseDamage, int EquipmentAttack, int Maximum, int Stability, int Minimum)
{
    public static DamageBreakdownResponse? From(DamageBreakdown? damage) => damage is null
        ? null
        : new DamageBreakdownResponse(
            damage.Terms.Select(DamageTermResponse.From).ToList(),
            damage.BaseDamage, damage.EquipmentAttack, damage.Maximum, damage.Stability, damage.Minimum);
}

// Product 是 Value×Weight（不捨入）；傷害各項的和是 BaseDamage，戰鬥值與護甲各項的和四捨五入是 Base
public sealed record DamageTermResponse(string Stat, int Value, double Weight, double Product)
{
    public static DamageTermResponse From(DamageTerm term) => new(BaseStatCode.Of(term.Stat), term.Value, term.Weight, term.Product);
}

// 熟練度等級獎勵：Reached 是角色在這個職業的熟練度等級已達到 Level
public sealed record JobLevelBonusResponse(int Level, JobBonusTarget Target, JobBonusKind Kind, decimal Value, bool Reached);

// 奧義：Rows 是唯一一級的數值列；Mastered 是這個職業已練滿（熟練度 Lv 5）
public sealed record JobMasterySkillResponse(
    string Id,
    string Name,
    SkillType SlotType,
    SkillTiming Timing,
    string Description,
    string? Icon,
    IReadOnlyList<SkillDetailRowResponse> Rows,
    bool Mastered);

// 轉職條件：需要的職業與等級、角色在那個職業目前的熟練度等級、有沒有達成
public sealed record JobProficiencyRequirementCheckResponse(string JobId, string Name, int Level, int CurrentLevel, bool Met);

// 職業補正：target、kind 與內容檔同名；Value 可以是一位小數（Percent）
public sealed record JobBonusResponse(JobBonusTarget Target, JobBonusKind Kind, decimal Value)
{
    public static IReadOnlyList<JobBonusResponse> From(IReadOnlyList<JobBonus> bonuses) =>
        bonuses.Select(bonus => new JobBonusResponse(bonus.Target, bonus.Kind, bonus.Value)).ToList();
}

// Level 是角色目前的技能等級（沒學為 0）；Levels 是 1～MaxLevel 每級的數值列，和技能頁同一份；Prerequisite 沒有前置技能時為 null
public sealed record JobOptionSkillResponse(
    string Id,
    string Name,
    string Description,
    SkillType SlotType,
    string? Icon,
    int MaxLevel,
    int Level,
    SkillPrerequisiteResponse? Prerequisite,
    IReadOnlyList<JobOptionSkillLevelResponse> Levels);

public sealed record JobOptionSkillLevelResponse(int Level, IReadOnlyList<SkillDetailRowResponse> Rows);

public sealed record JobStatCheckResponse(string Stat, int Minimum, bool Met);

public sealed record ChangeJobRequest(string? JobId);

// Liberation 是下一顆星的解放任務，全部解放時 null
public sealed record WorldAreaResponse(string Id, string Name, AreaStarsResponse Stars, LiberationResponse? Liberation, IReadOnlyList<WorldPlaceResponse> Places);

// Stars 是它解放的那顆星；Progress 是上次結算存下的（不超過 Count）；PlaceName 是去哪裡打；Owned 是背包裡的數量
public sealed record LiberationResponse(
    int Stars, string Title, IReadOnlyList<LiberationKillResponse> Kills, IReadOnlyList<LiberationDeliveryResponse> Deliver, bool Ready);

public sealed record LiberationKillResponse(
    string MonsterId, string MonsterName, int Count, int? MinimumMonsterLevel, string PlaceName, int Progress);

public sealed record LiberationDeliveryResponse(string ItemId, string ItemName, int Quantity, int Owned);

// Selected 是目前選的星數、Unlocked 是解放到幾星；Levels 依序是這個大區的每一顆星
public sealed record AreaStarsResponse(int Selected, int Unlocked, IReadOnlyList<AreaStarResponse> Levels);

public sealed record AreaStarResponse(int Stars, int LevelBonus, double ExperienceMultiplier);

// Recommendation 只是提示，移動不看等級；Monsters 是整個地點會遇到的怪物（沒有小地區的地點看這一份）
public sealed record WorldPlaceResponse(
    int Id,
    string Name,
    IReadOnlyList<SubPlaceResponse> SubPlaces,
    LevelRangeResponse Recommended,
    bool Current,
    Recommendation Recommendation,
    IReadOnlyList<PlaceMonsterResponse> Monsters);

// Monsters 是站在這個小地區一般遇敵會遇到的怪物：常見（遇敵率 0）在前、再依最低等級；等級是遭遇列的區間
public sealed record SubPlaceResponse(int Index, string Name, IReadOnlyList<PlaceMonsterResponse> Monsters);

public sealed record PlaceMonsterResponse(string MonsterId, string Name, int MinimumLevel, int MaximumLevel, MonsterFrequency Frequency)
{
    internal static PlaceMonsterResponse From(PlaceMonster entry) =>
        new(entry.Monster.Id, entry.Monster.Name, entry.MinimumLevel, entry.MaximumLevel, entry.Frequency);
}

public sealed record LevelRangeResponse(int Minimum, int Maximum);

// 沒有子地區的地區 SubPlace 必須為 null
public sealed record MoveRequest(int? PlaceId, int? SubPlace);

public sealed record SelectStarsRequest(int? Stars);

// WaitSecondsLeft：到下一場遭遇可以開始的秒數（沒有等待時 0）；WaitEvent：移動或改星數那次結算以間隔或住宿收尾時的那個事件，
// 沒有新事件時是存在角色上的等待；沒有剩餘秒數時 null。Offline 是改變之前先結算的那段時間，
// 形狀同 POST /api/adventure/offline；裡面的 Character 還在原本的地點，不能拿來更新角色狀態
public sealed record MoveResponse(
    CharacterResponse Character, double WaitSecondsLeft, BattleEventResponse? WaitEvent, CurrentAreaStarsResponse AreaStars, AdventureOfflineResponse Offline);

// 背包只含沒有裝備上的道具；每個分類都會列出（含空分類）。Equipment 只列有裝備的欄位。
// CombatWeights 是目前職業的戰鬥能力權重（背包照同一套算法預覽）、JobBonuses 是目前職業的補正、ProficiencyLevelBonuses 是所有職業已達到的熟練度獎勵，
// 給背包預覽換裝後的值與需求；Bonus 只算有效的裝備
public sealed record InventoryResponse(
    IReadOnlyList<BagCategoryResponse> Bag,
    IReadOnlyList<EquippedItemResponse> Equipment,
    StatBonusResponse Bonus,
    JobDamageResponse JobDamage,
    CombatWeightsResponse CombatWeights,
    IReadOnlyList<JobBonusResponse> JobBonuses,
    IReadOnlyList<JobBonusResponse> ProficiencyLevelBonuses);

// 目前職業的傷害設定（不含穩定度：背包只預覽上限）：物理、魔法各一組權重
public sealed record JobDamageResponse(StatWeightsResponse PhysicalWeights, StatWeightsResponse MagicWeights)
{
    public static JobDamageResponse From(JobDamage damage) =>
        new(StatWeightsResponse.From(damage.PhysicalWeights), StatWeightsResponse.From(damage.MagicWeights));
}

// 四項能力各自的權重，職業沒用的能力是 0
public sealed record StatWeightsResponse(double Strength, double Intelligence, double Agility, double Spirit)
{
    public static StatWeightsResponse From(StatWeights weights) => new(weights.Strength, weights.Intelligence, weights.Agility, weights.Spirit);
}

// 職業的戰鬥能力權重：八個戰鬥值與兩種護甲，順序同內容檔
public sealed record CombatWeightsResponse(
    StatWeightsResponse Hit,
    StatWeightsResponse Evasion,
    StatWeightsResponse PhysicalCritical,
    StatWeightsResponse MagicCritical,
    StatWeightsResponse PhysicalCriticalResistance,
    StatWeightsResponse MagicCriticalResistance,
    StatWeightsResponse MagicResistance,
    StatWeightsResponse StatusResistance,
    StatWeightsResponse PhysicalArmor,
    StatWeightsResponse MagicArmor)
{
    public static CombatWeightsResponse From(CombatWeights weights) => new(
        StatWeightsResponse.From(weights.Hit),
        StatWeightsResponse.From(weights.Evasion),
        StatWeightsResponse.From(weights.PhysicalCritical),
        StatWeightsResponse.From(weights.MagicCritical),
        StatWeightsResponse.From(weights.PhysicalCriticalResistance),
        StatWeightsResponse.From(weights.MagicCriticalResistance),
        StatWeightsResponse.From(weights.MagicResistance),
        StatWeightsResponse.From(weights.StatusResistance),
        StatWeightsResponse.From(weights.PhysicalArmor),
        StatWeightsResponse.From(weights.MagicArmor));
}

public sealed record BagCategoryResponse(ItemCategory Category, int Capacity, IReadOnlyList<InventoryItemResponse> Items);

// Active 為 false：需求不足，留在身上但不算任何加成
public sealed record EquippedItemResponse(EquipmentSlot Slot, InventoryItemResponse Item, bool Active);

public sealed record InventoryItemResponse(
    long InventoryId,
    bool Locked,
    string ItemId,
    string Name,
    ItemCategory Category,
    ConsumableKind Consumable,
    int Quantity,
    StatBonusResponse Bonus,
    EquipmentRequirementResponse Requires,
    string? JobId,
    int SupplyHealthPoints,
    int SupplyManaPoints,
    int Amount,
    int RefineLevel,
    int RefineMax,
    StatBonusResponse RefineBonus,
    int Holes,
    IReadOnlyList<SocketResponse> Sockets,
    long Price,
    bool Bound,
    int? RefineStoneLevel, // 只有精鍊石有值
    bool Enhanced, // 精鍊過、有鑲嵌或比原本多打了孔
    WeaponSkillResponse? WeaponSkill, // 只有附帶技能的武器有值
    int ContentOrder, // 道具在內容清單的位置（從 0 起），背包依種類排序用
    ItemElixirResponse? Elixir, // 只有密藥有值
    ItemStoneResponse? Stone, // 只有魔石有值
    IReadOnlyList<RefineRangeResponse> RefineRanges, // 只有精鍊石不為空
    string? EggPlaceName); // 只有寵物蛋有值：孵得出哪個地點的怪

public sealed record WeaponSkillResponse(string SkillId, string Name, int Level, int Rate);

public sealed record ItemElixirResponse(BuffKind Kind, double Multiplier, int Seconds);

// Kind 是魔石種類（九個能力名之一），沒有種類的為 null；Minimum、Maximum 只有隨機魔石有值
public sealed record ItemStoneResponse(string? Kind, bool Random, StatBonusResponse Fixed, StatBonusResponse? Minimum, StatBonusResponse? Maximum)
{
    internal static ItemStoneResponse? From(StoneSpec? stone) => stone is null
        ? null
        : new ItemStoneResponse(
            stone.Kind,
            stone.Random,
            StatBonusResponse.From(stone.Fixed),
            stone.Min is { } minimum ? StatBonusResponse.From(minimum) : null,
            stone.Max is { } maximum ? StatBonusResponse.From(maximum) : null);
}

// Stat 用 StatBonusResponse 的欄位名（physicalAttack、magicAttack…）
public sealed record RefineRangeResponse(string Stat, int Minimum, int Maximum)
{
    internal static IReadOnlyList<RefineRangeResponse> From(RefineStoneSpec refine) =>
        new (string Stat, StatRange? Range)[]
        {
            ("physicalAttack", refine.Attack),
            ("magicAttack", refine.MagicAttack),
            ("physicalArmor", refine.Defense),
            ("magicArmor", refine.MagicDefense),
            ("armorPenetration", refine.ArmorPenetration),
            ("maxHealthPoints", refine.MaxHealthPoints),
            ("strength", refine.Strength),
            ("intelligence", refine.Intelligence),
            ("agility", refine.Agility),
            ("spirit", refine.Spirit),
            ("hit", refine.Hit),
            ("evasion", refine.Evasion),
            ("physicalCritical", refine.PhysicalCritical),
            ("magicCritical", refine.MagicCritical),
            ("physicalCriticalResistance", refine.PhysicalCriticalResistance),
            ("magicCriticalResistance", refine.MagicCriticalResistance),
            ("magicResistance", refine.MagicResistance),
            ("statusResistance", refine.StatusResistance),
        }
        .SelectMany(pair => pair.Range is { } range ? [new RefineRangeResponse(pair.Stat, range.Minimum, range.Maximum)] : Array.Empty<RefineRangeResponse>())
        .ToList();
}

// Kind 是魔石種類（九個能力名之一），沒有種類的魔石為 null；Rolled 是這顆現在加多少，固定魔石照內容
public sealed record SocketResponse(int Hole, string StoneId, string StoneName, string? Kind, StatBonusResponse Rolled);

public sealed record EquipmentLockRequest(long? InventoryId, bool? Locked);

public sealed record EquipRequest(long? InventoryId);

public sealed record UnequipRequest(EquipmentSlot? Slot);

public sealed record UseItemRequest(long? InventoryId);

// InventoryId：背包擴充券那一疊；Category：要擴充的分類
public sealed record ExpandBagRequest(long? InventoryId, ItemCategory? Category);

// Obtained：開出的道具，依抽出順序、同一種合併；HatchedPet：寵物蛋孵出的寵物，不是蛋時 null；LevelsGained：經驗膠囊造成的升級數；
// Buff：喝下的密藥；LevelUp：道具本身造成的升級回報（使用前結算那段的在 Offline.LevelUp），沒升級是 null
// Offline：使用前先結算時，那次結算與離開期間報告（同 /api/adventure/offline 的回應）；不先結算的道具為 null。
// 裡面的 Character 是結算後、使用道具前的角色，不含這次使用的效果，不能拿來更新角色狀態
public sealed record UseItemResponse(
    InventoryResponse Inventory, IReadOnlyList<GrantedItemResponse> Obtained, HatchedPetResponse? HatchedPet, int LevelsGained, BuffResponse? Buff,
    AdventureOfflineResponse? Offline,
    LevelUpReportResponse? LevelUp);

// 剛孵出、存進獸欄的寵物；Rarity 是物種的稀有度
public sealed record HatchedPetResponse(string MonsterId, string Name, int Level, PetPersonality Personality, MonsterRarity Rarity);

// 生效中的密藥：開打時刻早於 EndsAt 的場次乘上 Multiplier
public sealed record BuffResponse(BuffKind Kind, double Multiplier, DateTimeOffset StartsAt, DateTimeOffset EndsAt, string? ItemId, string? ItemName);

// 一家店的商品，欄位對齊背包道具（InventoryItemResponse），前端共用詳情卡
public sealed record ShopGoodsItemResponse(
    string ItemId,
    string Name,
    ItemCategory Category,
    ConsumableKind Consumable,
    long Price,
    StatBonusResponse Bonus,
    EquipmentRequirementResponse Requires,
    int Holes,
    int RefineMax,
    int SupplyHealthPoints,
    int SupplyManaPoints,
    int Amount,
    int ContentOrder);

public sealed record BuyRequest(string? ItemId, int? Quantity);

public sealed record SellRequest(long? InventoryId, int? Quantity);

// 每筆和 SellRequest 相同；全部成功或全部不賣
public sealed record SellBatchRequest(IReadOnlyList<SellRequest?>? Sales);

// UseSafeStone 省略時為 false
public sealed record RefineRequest(long? InventoryId, long? StoneInventoryId, bool? UseSafeStone);

// Hole 從 1 起算
public sealed record SocketRequest(long? InventoryId, int? Hole, long? StoneInventoryId);

public sealed record UnsocketRequest(long? InventoryId, int? Hole);

public sealed record DrillRequest(long? InventoryId);

// Success：精鍊、打洞為擲骰結果；鑲嵌成功才會回 200，一律為 true
public sealed record ForgeResponse(bool Success, InventoryResponse Inventory);

// 使用道具得到的道具：Category 是背包分類（前端找內容圖與佔位圖用）
public sealed record GrantedItemResponse(string ItemId, string Name, ItemCategory Category, int Quantity);

public sealed record RecipeResponse(
    string Id,
    string ResultItemId,
    string ResultName,
    ItemCategory ResultCategory,
    int ResultQuantity,
    IReadOnlyList<RecipeMaterialResponse> Materials,
    RecipeResultResponse Result,
    int SuccessRate,
    long CostPerAttempt,
    RecipeRequiredMissionResponse? RequiredMission);

// 要先完成的任務；Completed：這個角色已經完成
public sealed record RecipeRequiredMissionResponse(string Id, string Title, bool Completed);

public sealed record RecipeMaterialResponse(string ItemId, string Name, int Quantity, ItemSourcesResponse Sources);

// 成品的能力，形狀同商店貨品與背包道具；Stone 只有魔石有值，Refine 只有精鍊石有值
public sealed record RecipeResultResponse(
    StatBonusResponse Bonus, EquipmentRequirementResponse Requires, int Holes, int RefineMax, ItemStoneResponse? Stone,
    RecipeRefineResponse? Refine);

public sealed record RecipeRefineResponse(int Level, int Kind, IReadOnlyList<RefineRangeResponse> RefineRanges);

// 精鍊石配方（往上合、基本石合成），依成品等級、種類排序
public sealed record StoneRecipesResponse(IReadOnlyList<RecipeResponse> Recipes);

// 道具的取得方式；清單都是空的、Shop 與 Honour 都是 null 時就是目前沒有取得方式。
// RecipeIds 是做得出它的所有配方，含精鍊石配方；Boxes 是開得出這顆精鍊石的精鍊寶盒
public sealed record ItemSourcesResponse(
    IReadOnlyList<DropPlaceResponse> Drops, ShopSourceResponse? Shop, HonourSourceResponse? Honour, IReadOnlyList<string> RecipeIds,
    IReadOnlyList<BoxSourceResponse> Boxes)
{
    internal static ItemSourcesResponse From(ItemSources sources) => new(
        sources.Drops.Select(DropPlaceResponse.From).ToList(),
        sources.Shop is { } shop ? new ShopSourceResponse(shop.Level, shop.Price) : null,
        HonourSourceResponse.From(sources.HonourExchangeId),
        sources.RecipeIds,
        sources.Boxes.Select(source => new BoxSourceResponse(source.Box.Id, source.Box.Name, HonourSourceResponse.From(source.HonourExchangeId))).ToList());
}

// SubPlace 只在限定某一個小地區才掉時有值；RecommendedMinimum 是建議等級的下限，含這個大陸所選星數的加級
public sealed record DropPlaceResponse(int PlaceId, string PlaceName, string AreaId, int? SubPlace, int RecommendedMinimum)
{
    internal static DropPlaceResponse From(DropPlace drop) =>
        new(drop.Place.Id, drop.Place.Name, drop.Place.AreaId, drop.SubPlace, drop.RecommendedMinimum);
}

public sealed record ShopSourceResponse(int Level, long Price);

public sealed record HonourSourceResponse(string ExchangeId)
{
    internal static HonourSourceResponse? From(string? exchangeId) => exchangeId is null ? null : new(exchangeId);
}

// Honour 是給這個寶盒的勳章兌換，沒有時 null
public sealed record BoxSourceResponse(string ItemId, string Name, HonourSourceResponse? Honour);

// 內容裡的每一種精鍊石，照內容順序
public sealed record RefineStonesResponse(IReadOnlyList<RefineStoneResponse> Stones);

public sealed record RefineStoneResponse(
    string ItemId, string Name, int Level, int Kind, IReadOnlyList<RefineRangeResponse> RefineRanges, ItemSourcesResponse Sources);

public sealed record SynthesizeRequest(string? RecipeId, int? Attempts);

// Cost 是實際扣的金錢（配方的花費 × Successes）；材料不論成敗都依 Attempts 扣
public sealed record SynthesisResponse(int Successes, int Attempts, long Cost, InventoryResponse Inventory);

// 拆除一律成功；Recovered 為 false 表示魔石沒有回收（沒擲中或背包已滿）
public sealed record UnsocketResponse(bool Success, bool Recovered, InventoryResponse Inventory);

public sealed record MissionRequest(string? MissionId);

// ActiveLimit 是同時進行中的上限；NextDailyReset 為 UTC；FirstDailyLevel 是內容裡每日任務的最低等級（沒有每日任務為 null）
public sealed record MissionBoardResponse(
    IReadOnlyList<MissionResponse> Available,
    IReadOnlyList<MissionResponse> Active,
    IReadOnlyList<MissionResponse> Completed,
    int ActiveLimit,
    DateTimeOffset NextDailyReset,
    int? FirstDailyLevel);

// 每日任務的 Kills 與 Rewards 是該週期擲出的結果；ExpiresAt 只有每日任務有值；CompletionMessage 只有已完成且內容有寫時有值
public sealed record MissionResponse(
    string Id,
    string Giver,
    string Title,
    string Description,
    int Level,
    int? PlaceId,
    string? PlaceName,
    bool Daily,
    IReadOnlyList<MissionKillResponse> Kills,
    IReadOnlyList<MissionDeliverResponse> Deliver,
    MissionRequirementsResponse Requirements,
    MissionRewardResponse Rewards,
    bool Ready,
    DateTimeOffset? ExpiresAt,
    MissionDeliverPetResponse? DeliverPet,
    MissionRequiredSkillResponse? RequiredSkill,
    string? CompletionMessage);

// 回報時要達到的技能等級；Met：已學等級達到要求；LearnedLevel：目前已學等級（沒學過為 null）
public sealed record MissionRequiredSkillResponse(string SkillId, string Name, int Level, bool Met, int? LearnedLevel);

// 要交出的寵物物種；Carried：攜帶中的寵物是這個物種
public sealed record MissionPetResponse(string MonsterId, string Name, bool Carried, bool Locked);

// EggPlaces：哪些地點的寵物蛋孵得出這個物種，照世界的地點順序；孵不出來時是空清單
public sealed record MissionDeliverPetResponse(string MonsterId, string Name, bool Carried, bool Locked, IReadOnlyList<EggPlaceResponse> EggPlaces);

public sealed record EggPlaceResponse(int PlaceId, string PlaceName);

public sealed record MissionKillResponse(string MonsterId, string MonsterName, int PlaceId, string PlaceName, int Count, int Progress);

// Owned 是背包中的持有數（不含已裝備的）
public sealed record MissionDeliverResponse(string ItemId, string Name, int Quantity, int Owned, ItemCategory Category, ItemSourcesResponse Sources);

// JobName、SexName、BirthName 是條件的顯示名稱，沒有限制為 null
public sealed record MissionRequirementsResponse(
    string? JobId, int? Sex, int? Birth, string? PrerequisiteId, string? PrerequisiteTitle, string? JobName, string? SexName, string? BirthName);

public sealed record MissionRewardResponse(
    long Experience, long Money, IReadOnlyList<MissionRewardItemResponse> Items, MissionRewardSkillResponse? Skill, MissionRewardPetResponse? Pet);

public sealed record MissionRewardItemResponse(string ItemId, string Name, int Quantity, ItemCategory Category);

public sealed record MissionRewardSkillResponse(string SkillId, string Name, int Level);

// Level 是能力倍率
public sealed record MissionRewardPetResponse(string MonsterId, string Name, int Level);

// Experience、Money、Items、Skill、Pet 是這次任務的報酬；SkillGranted 為 false 表示沒有技能獎勵或已會該技能；Character 已含獎勵；
// LevelUp 是獎勵經驗的升級回報，沒升級是 null
public sealed record MissionCompleteResponse(
    MissionBoardResponse Board,
    CharacterResponse Character,
    string CompletionMessage,
    long Experience,
    long Money,
    IReadOnlyList<MissionRewardItemResponse> Items,
    MissionRewardSkillResponse? Skill,
    bool SkillGranted,
    int LevelsGained,
    MissionRewardPetResponse? Pet,
    LevelUpReportResponse? LevelUp);

// carry、store、release 只看 PetId；rename 另看 Name；feed 另看 FoodId
// absorb 用 PetId（吃的那隻）與 AbsorbedPetIds（被餵掉的，至少一隻，重複的 id 算一次）
public sealed record PetLockRequest(long? PetId, bool? Locked);

public sealed record PetRequest(long? PetId, string? Name, string? FoodId, IReadOnlyList<long>? AbsorbedPetIds = null);

public sealed record PetsResponse(IReadOnlyList<PetResponse> Pets, int MaxPets, IReadOnlyList<PetFoodResponse> Foods);

// Species 是怪物名；Age 只顯示；NextFeedAt 之前餵食會被拒絕（TOO_SOON）；
// ActivationPercent 是對主人目前能力的登場率（%，一位小數，最多 60）；
// ExperienceToNextLevel 在最高等級時是 0；AbsorbWorth 是被餵掉時給的經驗；能力欄位在物種已移除時為 null，稀有度則是 Common
public sealed record PetResponse(
    long Id,
    string MonsterId,
    string Species,
    string Name,
    PetPersonality Personality,
    int Level,
    int Satiety,
    int Intimacy,
    bool Carried,
    bool Locked,
    int Age,
    DateTimeOffset NextFeedAt,
    int? MaxHealthPoints,
    int? MaxManaPoints,
    int? PhysicalDamage,
    int? MagicDamage,
    int? PhysicalArmor,
    int? MagicArmor,
    int? Agility,
    int? Spirit,
    int? Element,
    double ActivationPercent,
    int Experience,
    int ExperienceToNextLevel,
    int MaxLevel,
    int AbsorbWorth,
    PetBonusesResponse Bonuses,
    int? Strength,
    int? Intelligence,
    int? Hit,
    int? Evasion,
    int? PhysicalCritical,
    int? MagicCritical,
    int? PhysicalCriticalResistance,
    int? MagicCriticalResistance,
    int? MagicResistance,
    int? StatusResistance,
    MonsterRarity Rarity);

// 四項加成；Points 是總點數（果實＋個性，1 點 0.1%），FruitPoints 是其中果實的部分（最多 100）
public sealed record PetBonusesResponse(PetBonusResponse PhysicalDamage, PetBonusResponse MagicDamage, PetBonusResponse HealthPoints, PetBonusResponse Entry);

public sealed record PetBonusResponse(int Points, int FruitPoints);

// Intimacy 是餵一次加的親密度；Points 是餵一次加在 Bonus 那一項的點數
public sealed record PetFoodResponse(string Id, string Name, int Intimacy, long Cost, PetBonus Bonus, int Points);

// Character 已扣餵食的金錢
public sealed record PetFeedResponse(PetsResponse Pets, CharacterResponse Character);

// hire 只看 MercenaryId；deploy 只看 PlaceId；rename 只看 Name；rest、dismiss 不需要 body
public sealed record MercenaryRequest(string? MercenaryId, int? PlaceId, string? Name);

public sealed record MercenaryOverviewResponse(IReadOnlyList<MercenaryCatalogueResponse> Catalogue, MercenaryContractResponse? Contract);

// Price 為 null：只能在勳章所兌換
public sealed record MercenaryCatalogueResponse(
    string Id, string Name, long? Price, int Fights, int MoneyPercent, int DropPercent, int ExperiencePercent, int DeathCost);

// PlaceId／PlaceName／NextFightAt 只在出擊中有值
public sealed record MercenaryContractResponse(
    string MercenaryId, string Name, int Remaining, int? PlaceId, string? PlaceName, bool Fighting, DateTimeOffset? NextFightAt);

// Character 已扣僱用的金錢
public sealed record MercenaryHireResponse(MercenaryOverviewResponse Mercenaries, CharacterResponse Character);

// exchange 只看 ExchangeId
public sealed record HonourExchangeRequest(string? ExchangeId);

// HiredMercenaryName：目前契約的名字，沒有契約為 null
public sealed record HonourShopResponse(
    IReadOnlyList<HonourMedalResponse> Medals, IReadOnlyList<HonourExchangeResponse> Exchanges, string? HiredMercenaryName);

// Owned 是背包中的持有數
public sealed record HonourMedalResponse(string ItemId, string Name, int Owned);

// Kind："item" | "mercenary"；RewardId 是道具或傭兵 id；Item 與 Mercenary 依 Kind 恰好一個有值
public sealed record HonourExchangeResponse(
    string Id,
    string Kind,
    string RewardId,
    string RewardName,
    int Quantity,
    IReadOnlyList<HonourCostResponse> Cost,
    bool Affordable,
    HonourItemResponse? Item,
    HonourMercenaryResponse? Mercenary);

// Elixir 只有密藥有值；Requirements 只列大於 0 的裝備需求
public sealed record HonourItemResponse(
    ItemCategory Category,
    ConsumableKind Consumable,
    StatBonusResponse Bonus,
    IReadOnlyList<HonourRequirementResponse> Requirements,
    int Holes,
    int RefineMax,
    bool Bound,
    int SupplyHealthPoints,
    int SupplyManaPoints,
    int Amount,
    HonourElixirResponse? Elixir);

// Stat 是 strength、intelligence、agility、spirit 之一；Met：角色裸點是否達到
public sealed record HonourRequirementResponse(string Stat, int Minimum, bool Met);

public sealed record HonourElixirResponse(BuffKind Kind, double Multiplier, int Seconds);

public sealed record HonourMercenaryResponse(int Fights, int MoneyPercent, int DropPercent, int ExperiencePercent, int DeathCost);

public sealed record HonourCostResponse(string ItemId, string Name, int Quantity, int Owned);

public sealed record HealthResponse(string Status);

// Price 依角色目前等級
public sealed record InnRoomResponse(string Id, string Name, BuffKind Kind, double Multiplier, int Seconds, long Price);

// 入住中的房型；開打時刻早於 EndsAt 的場次乘上房型倍率
public sealed record LodgingResponse(string RoomId, DateTimeOffset StartsAt, DateTimeOffset EndsAt);

public sealed record InnResponse(IReadOnlyList<InnRoomResponse> Rooms, LodgingResponse? Lodging, long RestFee);

public sealed record InnBookRequest(string? RoomId);

public sealed record InnBookResponse(CharacterResponse Character, LodgingResponse Lodging, long Cost);

public sealed record OptionResponse(int Id, string Name);

public sealed record PublicSettingsResponse(
    IReadOnlyList<OptionResponse> Sexes,
    IReadOnlyList<OptionResponse> Births);

public sealed record GrowthRangeResponse(int Minimum, int Maximum)
{
    public static GrowthRangeResponse From(GrowthRangeView range) => new(range.Minimum, range.Maximum);
}

public sealed record JobGrowthResponse(
    GrowthRangeResponse Strength,
    GrowthRangeResponse Intelligence,
    GrowthRangeResponse Agility,
    GrowthRangeResponse Spirit,
    GrowthRangeResponse MaxHealthPoints,
    GrowthRangeResponse MaxManaPoints)
{
    public static JobGrowthResponse From(JobGrowthView growth) => new(
        GrowthRangeResponse.From(growth.Strength),
        GrowthRangeResponse.From(growth.Intelligence),
        GrowthRangeResponse.From(growth.Agility),
        GrowthRangeResponse.From(growth.Spirit),
        GrowthRangeResponse.From(growth.MaxHealthPoints),
        GrowthRangeResponse.From(growth.MaxManaPoints));
}

// Stat 是 strength、intelligence、agility、spirit 之一
public sealed record JobStatRequirementResponse(string Stat, int Minimum)
{
    public static IReadOnlyList<JobStatRequirementResponse> From(IReadOnlyList<JobStatRequirementView> requirements) =>
        requirements.Select(requirement => new JobStatRequirementResponse(requirement.Stat, requirement.Minimum)).ToList();
}

public sealed record SkillLevelSummaryResponse(int Level, string Summary);

// Prerequisite 在沒有前置技能時為 null；Levels 從 1 到最高級，Summary 與技能頁同一份文字
public sealed record JobSkillResponse(
    string Id,
    string Name,
    string Description,
    SkillType SlotType,
    int MaxLevel,
    SkillPrerequisiteResponse? Prerequisite,
    IReadOnlyList<SkillLevelSummaryResponse> Levels);

// ParentId 在初階職業為 null
public sealed record PublicJobResponse(
    string Id,
    string Name,
    int Tier,
    string? ParentId,
    IReadOnlyList<JobStatRequirementResponse> StatRequirements,
    string MainStat,
    JobGrowthResponse Growth,
    int? StartingHealthPoints,
    int? StartingManaPoints,
    IReadOnlyList<JobSkillResponse> Skills,
    IReadOnlyList<JobBonusResponse> Bonuses,
    IReadOnlyList<JobRequirementResponse> ProficiencyRequirements);

// 轉職條件：職業、它的名稱與需要的熟練度等級
public sealed record JobRequirementResponse(string JobId, string Name, int Level)
{
    public static IReadOnlyList<JobRequirementResponse> From(IReadOnlyList<JobRequirementView> requirements) =>
        requirements.Select(requirement => new JobRequirementResponse(requirement.JobId, requirement.Name, requirement.Level)).ToList();
}

// 資訊頁職業分頁的一個職業：頁面上的算式、條件與累計文字由前端用這些數字組出來
public sealed record InfoJobResponse(
    string Id,
    string Name,
    int Tier,
    IReadOnlyList<JobStatRequirementResponse> StatRequirements,
    IReadOnlyList<JobRequirementResponse> ProficiencyRequirements,
    string MainStat,
    JobGrowthResponse Growth,
    int? StartingHealthPoints,
    int? StartingManaPoints,
    IReadOnlyList<JobBonusResponse> Bonuses,
    InfoJobDamageResponse Damage,
    CombatWeightsResponse CombatWeights,
    JobCriticalDamageResponse CriticalDamage,
    IReadOnlyList<int> ProficiencyLevelCosts,
    IReadOnlyList<InfoJobLevelBonusResponse> ProficiencyLevelBonuses,
    IReadOnlyList<InfoSkillResponse> Skills)
{
    public static InfoJobResponse From(InfoJobView view)
    {
        var job = view.Job;
        return new(
            job.Id,
            job.Name,
            job.Tier,
            JobStatRequirementResponse.From(view.StatRequirements),
            JobRequirementResponse.From(view.ProficiencyRequirements),
            view.MainStat,
            JobGrowthResponse.From(view.Growth),
            job.Starting?.MaxHealthPoints,
            job.Starting?.MaxManaPoints,
            JobBonusResponse.From(job.Bonuses),
            new InfoJobDamageResponse(
                StatWeightsResponse.From(job.Damage.PhysicalWeights),
                StatWeightsResponse.From(job.Damage.MagicWeights),
                job.Damage.Stability,
                job.Damage.NormalAttack),
            CombatWeightsResponse.From(job.CombatWeights),
            new JobCriticalDamageResponse(job.CriticalDamage.Physical, job.CriticalDamage.Magic),
            job.ProficiencyLevelCosts,
            job.ProficiencyLevelBonuses
                .Select(entry => new InfoJobLevelBonusResponse(entry.Level, entry.Bonus.Target, entry.Bonus.Kind, entry.Bonus.Value))
                .ToList(),
            view.Skills.Select(InfoSkillResponse.From).ToList());
    }
}

// Mastery 是奧義；Levels 從 1 到最高級，Money 是學到這一級的費用，Rows 與登入後的技能頁同一份
public sealed record InfoSkillResponse(
    string Id,
    string Name,
    SkillType Type,
    string Description,
    string? Icon,
    int MaxLevel,
    bool Mastery,
    IReadOnlyList<InfoSkillLevelResponse> Levels)
{
    public static InfoSkillResponse From(InfoSkillView view) => new(
        view.Skill.Id,
        view.Skill.Name,
        view.Skill.Type,
        view.Skill.Description,
        view.Skill.Icon,
        view.Skill.MaxLevel,
        view.Mastery,
        view.Levels.Select(level => new InfoSkillLevelResponse(
            level.Level, level.Money, level.Rows.Select(row => new SkillDetailRowResponse(row.Kind, row.Text)).ToList())).ToList());
}

public sealed record InfoSkillLevelResponse(int Level, long Money, IReadOnlyList<SkillDetailRowResponse> Rows);

// Stability 是傷害下限佔上限的百分比
public sealed record InfoJobDamageResponse(
    StatWeightsResponse PhysicalWeights, StatWeightsResponse MagicWeights, int Stability, NormalAttack NormalAttack);

// 暴擊傷害的百分比
public sealed record JobCriticalDamageResponse(int Physical, int Magic);

public sealed record InfoJobLevelBonusResponse(int Level, JobBonusTarget Target, JobBonusKind Kind, decimal Value);

// 資訊頁怪物分頁：公開大區的地點與怪物，數字都是遇到時的值
public sealed record InfoMonstersResponse(
    IReadOnlyList<InfoAreaResponse> Areas, IReadOnlyList<InfoPlaceResponse> Places, IReadOnlyList<InfoMonsterResponse> Monsters)
{
    public static InfoMonstersResponse From(InfoMonstersView view) => new(
        view.Areas.Select(area => new InfoAreaResponse(area.Id, area.Name)).ToList(),
        view.Places.Select(InfoPlaceResponse.From).ToList(),
        view.Monsters.Select(InfoMonsterResponse.From).ToList());
}

public sealed record InfoAreaResponse(string Id, string Name);

public sealed record InfoPlaceResponse(
    int Id,
    string Name,
    string AreaId,
    IReadOnlyList<string> SubPlaces,
    IReadOnlyList<InfoPlaceStarResponse> Stars,
    IReadOnlyList<InfoDropResponse> Drops)
{
    public static InfoPlaceResponse From(InfoPlaceView view) => new(
        view.Place.Id,
        view.Place.Name,
        view.Place.AreaId,
        view.Place.SubPlaces.Select(subPlace => subPlace.Name).ToList(),
        view.Stars.Select(star => new InfoPlaceStarResponse(star.Stars, star.MinimumLevel, star.MaximumLevel)).ToList(),
        view.Drops.Select(InfoDropResponse.From).ToList());
}

public sealed record InfoPlaceStarResponse(int Stars, int MinimumLevel, int MaximumLevel);

// Denominator 是掉落機率的分母，1 表示一定掉；怪物等級不在 MinimumMonsterLevel～MaximumMonsterLevel 內時不掉，null 是不限
public sealed record InfoDropResponse(string ItemId, string ItemName, int Denominator, int? MinimumMonsterLevel, int? MaximumMonsterLevel)
{
    public static InfoDropResponse From(InfoDropView view) =>
        new(view.Drop.ItemId, view.ItemName, view.Denominator, view.Drop.MinimumMonsterLevel, view.Drop.MaximumMonsterLevel);
}

// SubPlaces 是遇得到的分區；整個地點都遇得到時是空的
public sealed record InfoMonsterResponse(
    string Id,
    string Name,
    int Element,
    string ElementName,
    MonsterRarity Rarity,
    int PlaceId,
    IReadOnlyList<string> SubPlaces,
    IReadOnlyList<InfoMonsterStarResponse> Stars)
{
    public static InfoMonsterResponse From(InfoMonsterView view) => new(
        view.Monster.Id,
        view.Monster.Name,
        view.Monster.Element,
        ElementTable.Name(view.Monster.Element),
        view.Monster.Rarity,
        view.PlaceId,
        view.SubPlaces,
        view.Stars.Select(InfoMonsterStarResponse.From).ToList());
}

// Minimum、Maximum 是等級範圍兩端的數值；Skills 是最低等級時的技能，Drops 是這一星的掉落
public sealed record InfoMonsterStarResponse(
    int Stars,
    int MinimumLevel,
    int MaximumLevel,
    InfoMonsterNumbersResponse Minimum,
    InfoMonsterNumbersResponse Maximum,
    IReadOnlyList<InfoMonsterSkillResponse> Skills,
    IReadOnlyList<InfoDropResponse> Drops)
{
    public static InfoMonsterStarResponse From(InfoMonsterStarView view) => new(
        view.Levels.Stars,
        view.Levels.MinimumLevel,
        view.Levels.MaximumLevel,
        InfoMonsterNumbersResponse.From(view.Minimum),
        InfoMonsterNumbersResponse.From(view.Maximum),
        view.Skills.Select(skill => new InfoMonsterSkillResponse(
            skill.Id, skill.Name, skill.Rate, skill.Level, skill.Rows.Select(row => new SkillDetailRowResponse(row.Kind, row.Text)).ToList())).ToList(),
        view.Drops.Select(InfoDropResponse.From).ToList());
}

// 怪物在一個等級的數值；放大後一律是整數
public sealed record InfoMonsterNumbersResponse(
    int HealthPoints,
    int ManaPoints,
    int PhysicalDamage,
    int MagicDamage,
    int PhysicalArmor,
    int MagicArmor,
    int Strength,
    int Intelligence,
    int Agility,
    int Spirit,
    long Experience,
    long Money)
{
    public static InfoMonsterNumbersResponse From(InfoMonsterAtLevelView view) => new(
        (int)view.Monster.HealthPoints,
        (int)view.Monster.ManaPoints,
        (int)view.Monster.Attack,
        (int)view.Monster.MagicAttack,
        (int)view.Monster.Defense,
        (int)view.Monster.MagicDefense,
        (int)view.Monster.Strength,
        (int)view.Monster.Intelligence,
        (int)view.Monster.Agility,
        (int)view.Monster.Spirit,
        view.Experience,
        view.Money);
}

public sealed record InfoMonsterSkillResponse(string Id, string Name, int Rate, int Level, IReadOnlyList<SkillDetailRowResponse> Rows);

// 照分類再照內容順序；各欄位提到的道具都在 Items 裡
public sealed record InfoItemsResponse(IReadOnlyList<InfoItemResponse> Items);

// SellPrice：商店收購一個的價錢，不收時 null。能力欄位的意思與登入後的道具回應相同。UsedIn：用它做得出來的道具
public sealed record InfoItemResponse(
    string Id,
    string Name,
    ItemCategory Category,
    long Price,
    long? SellPrice,
    StatBonusResponse Bonus,
    EquipmentRequirementResponse Requires,
    int Holes,
    int RefineMax,
    int SupplyHealthPoints,
    int SupplyManaPoints,
    ConsumableKind Consumable,
    int Amount,
    ItemElixirResponse? Elixir,
    ItemStoneResponse? Stone,
    int? RefineLevel,
    IReadOnlyList<RefineRangeResponse> RefineRanges,
    string? EggPlaceName,
    InfoWeaponSkillResponse? WeaponSkill,
    InfoItemSourcesResponse Sources,
    IReadOnlyList<string> UsedIn)
{
    public static InfoItemResponse From(InfoItemView view)
    {
        var item = view.Item;
        return new(
            item.Id,
            item.Name,
            item.Category,
            item.Price,
            view.SellPrice,
            StatBonusResponse.From(item.Bonus),
            EquipmentRequirementResponse.From(item.Requires),
            item.Holes,
            item.RefineMax,
            item.SupplyHealthPoints,
            item.SupplyManaPoints,
            item.Consumable,
            item.Amount,
            item.Elixir is { } elixir ? new ItemElixirResponse(elixir.Kind, elixir.Multiplier, elixir.Seconds) : null,
            ItemStoneResponse.From(item.Stone),
            item.Refine?.Level,
            item.Refine is { } refine ? RefineRangeResponse.From(refine) : [],
            view.EggPlaceName,
            view.WeaponSkill is { } weaponSkill ? InfoWeaponSkillResponse.From(weaponSkill) : null,
            InfoItemSourcesResponse.From(view.Sources),
            view.UsedIn);
    }
}

public sealed record InfoWeaponSkillResponse(string SkillId, string Name, int Level, int Rate, IReadOnlyList<SkillDetailRowResponse> Rows)
{
    public static InfoWeaponSkillResponse From(InfoWeaponSkillView view) => new(
        view.Skill.SkillId,
        view.Skill.SkillName,
        view.Skill.Level,
        view.Skill.Rate,
        view.Rows.Select(row => new SkillDetailRowResponse(row.Kind, row.Text)).ToList());
}

// Boxes：開得出它的寶箱。UnreleasedDrop：其他來源全空，但沒公開的地區會掉
public sealed record InfoItemSourcesResponse(
    InfoShopSourceResponse? Shop,
    IReadOnlyList<InfoMonsterDropSourceResponse> MonsterDrops,
    IReadOnlyList<InfoPlaceDropSourceResponse> PlaceDrops,
    IReadOnlyList<InfoRecipeResponse> Recipes,
    IReadOnlyList<InfoHonourSourceResponse> Honour,
    IReadOnlyList<string> Boxes,
    bool UnreleasedDrop)
{
    public static InfoItemSourcesResponse From(InfoItemSourcesView view) => new(
        view.Shop is { } shop ? new InfoShopSourceResponse(shop.Level, shop.Price) : null,
        view.MonsterDrops.Select(drop => new InfoMonsterDropSourceResponse(drop.Monster.Id, drop.Monster.Name, drop.Place.Name, drop.Denominator, drop.Stars)).ToList(),
        view.PlaceDrops.Select(drop => new InfoPlaceDropSourceResponse(
            drop.Place.Id, drop.Place.Name, drop.Area.Id, drop.Area.Name, drop.Denominator)).ToList(),
        view.Recipes.Select(source => new InfoRecipeResponse(
            source.Recipe.Id,
            source.Recipe.ResultQuantity,
            source.Recipe.SuccessRate,
            source.Recipe.Cost,
            source.Recipe.Materials.Select(material => new InfoItemQuantityResponse(material.ItemId, material.Quantity)).ToList(),
            source.RequiredMissionTitle)).ToList(),
        view.Honour.Select(exchange => new InfoHonourSourceResponse(
            exchange.Quantity, exchange.Cost.Select(cost => new InfoItemQuantityResponse(cost.ItemId, cost.Quantity)).ToList())).ToList(),
        view.Boxes,
        view.UnreleasedDrop);
}

public sealed record InfoShopSourceResponse(int Level, long Price);

// Denominator 與怪物資料的掉落同一種算法；Stars 是大區的哪幾顆星會以這個機率掉，每顆星都會時 null
public sealed record InfoMonsterDropSourceResponse(string MonsterId, string MonsterName, string PlaceName, int Denominator, IReadOnlyList<int>? Stars);

public sealed record InfoPlaceDropSourceResponse(int PlaceId, string PlaceName, string AreaId, string AreaName, int Denominator);

// RequiredMissionTitle 是要先完成的任務，不用時 null
public sealed record InfoRecipeResponse(
    string Id, int ResultQuantity, int SuccessRate, long Cost, IReadOnlyList<InfoItemQuantityResponse> Materials, string? RequiredMissionTitle);

public sealed record InfoHonourSourceResponse(int Quantity, IReadOnlyList<InfoItemQuantityResponse> Cost);

public sealed record InfoItemQuantityResponse(string ItemId, int Quantity);

// 資訊頁機制分頁裡來自遊戲內容的數字。ProficiencyLevelTotals：熟練度各級的累積點數，職業之間不同時 null
public sealed record InfoGuideResponse(
    IReadOnlyList<InfoGuideAreaResponse> AreaStars,
    InfoGuideInnResponse Inn,
    IReadOnlyList<InfoGuideMercenaryResponse> Mercenaries,
    IReadOnlyList<long>? ProficiencyLevelTotals)
{
    public static InfoGuideResponse From(InfoGuideView view) => new(
        view.Areas.Select(InfoGuideAreaResponse.From).ToList(),
        new InfoGuideInnResponse(
            view.InnSeconds,
            view.InnRooms.Select(entry => new InfoGuideInnRoomResponse(entry.Room.Name, entry.Room.Kind, entry.Room.Multiplier, entry.PricePerLevel)).ToList()),
        view.Mercenaries.Select(InfoGuideMercenaryResponse.From).ToList(),
        view.ProficiencyLevelTotals);
}

public sealed record InfoGuideAreaResponse(string AreaId, string AreaName, IReadOnlyList<InfoGuideStarResponse> Stars)
{
    public static InfoGuideAreaResponse From(AreaDefinition area) => new(
        area.Id,
        area.Name,
        area.Stars.Select((star, index) => new InfoGuideStarResponse(
            index + 1, star.LevelBonus, star.ExperienceMultiplier, star.Liberation?.Kills.Sum(kill => kill.Count))).ToList());
}

// ExperienceMultiplier 不含大區自己的倍率；LiberationKills 是解放到這顆星要打倒的總隻數，不用解放時 null
public sealed record InfoGuideStarResponse(int Stars, int LevelBonus, double ExperienceMultiplier, int? LiberationKills);

public sealed record InfoGuideInnResponse(int Seconds, IReadOnlyList<InfoGuideInnRoomResponse> Rooms);

public sealed record InfoGuideInnRoomResponse(string Name, BuffKind Kind, double Multiplier, long PricePerLevel);

public sealed record InfoGuideMercenaryResponse(string Name, int Fights, int ExperiencePercent, int MoneyPercent, int DropPercent, int DeathCost)
{
    public static InfoGuideMercenaryResponse From(MercenaryDefinition mercenary) => new(
        mercenary.Name, mercenary.Fights, mercenary.ExperiencePercent, mercenary.MoneyPercent, mercenary.DropPercent, mercenary.DeathCost);
}

public sealed record RebirthTierResponse(int Level, int Percent);

// Ability：strength、intelligence、agility、spirit、maxHealthPoints、maxManaPoints，順序固定
public sealed record RebirthAbilityResponse(string Ability, int Current, int Growth, int Retained, int After);

public sealed record RebirthPreviewResponse(
    int Level, int RequiredLevel, bool Available, int RetainPercent, IReadOnlyList<RebirthTierResponse> Tiers, IReadOnlyList<RebirthAbilityResponse> Abilities);

public sealed record RebirthRetainedResponse(string Ability, int Amount);

// Retained：六項這次留下的量，順序同預覽；Offline：轉生前先結算的那段離開期間，形狀同 /api/adventure/offline
public sealed record RebirthResponse(
    CharacterResponse Character, int RetainPercent, IReadOnlyList<RebirthRetainedResponse> Retained, AdventureOfflineResponse Offline);
