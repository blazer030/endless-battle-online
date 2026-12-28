using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Api.Endpoints;

// SubPlace 是分區的編號，沒有分區的地點不帶
public sealed record BattleSimulationRequest(int PlaceId, int? SubPlace, string MonsterId);

// Events 從遭遇事件開始，Snapshots 一一對應：那個事件之後雙方的樣子；Entry 是第一個事件之前。Winner 在逃跑或超過回合上限時是 null
public sealed record BattleSimulationResponse(
    int PlaceId,
    int? SubPlace,
    int Stars,
    SimulatedPlayerResponse Player,
    SimulatedMonsterResponse Monster,
    CombatSide? Winner,
    int Rounds,
    bool Escaped,
    IReadOnlyList<BattleEventResponse> Events,
    BattleSnapshotResponse Entry,
    IReadOnlyList<BattleSnapshotResponse> Snapshots)
{
    public static BattleSimulationResponse From(BattleSimulation simulation)
    {
        var (player, monster) = (simulation.Fight.Player, simulation.Fight.Monster);
        var (entry, outcome) = (simulation.Entry, simulation.Fight.Outcome);
        return new BattleSimulationResponse(
            simulation.PlaceId,
            simulation.SubPlace,
            simulation.Stars,
            new SimulatedPlayerResponse(simulation.PlayerName, player.Level, player.Element, player.Strength, player.Intelligence, player.Agility, player.Spirit,
                CombatantRatingsResponse.From(entry.Player.Ratings)),
            new SimulatedMonsterResponse(simulation.Met.Monster.Id, simulation.Met.Monster.Name, simulation.Met.Level, monster.Element,
                monster.Strength, monster.Intelligence, monster.Agility, monster.Spirit, CombatantRatingsResponse.From(entry.Monster.Ratings)),
            outcome.Winner,
            outcome.Rounds,
            outcome.Escaped,
            simulation.Events.Select(BattleEventResponse.From).ToList(),
            BattleSnapshotResponse.From(entry),
            simulation.Snapshots.Select(BattleSnapshotResponse.From).ToList());
    }
}

// EntryRatings 是開打時的十六個戰鬥數值，已含雙方的常駐效果
public sealed record SimulatedPlayerResponse(
    string Name, int Level, int Element, int Strength, int Intelligence, int Agility, int Spirit, CombatantRatingsResponse EntryRatings);

public sealed record SimulatedMonsterResponse(
    string Id, string Name, int Level, int Element, int Strength, int Intelligence, int Agility, int Spirit, CombatantRatingsResponse EntryRatings);

// 傷害是上限，不打那一種時是 null；暴擊傷害是 %
public sealed record CombatantRatingsResponse(
    int? PhysicalDamage,
    int? MagicDamage,
    int PhysicalArmor,
    int MagicArmor,
    int PhysicalCritical,
    int MagicCritical,
    int PhysicalCriticalResistance,
    int MagicCriticalResistance,
    double PhysicalCriticalDamage,
    double MagicCriticalDamage,
    int Hit,
    int Evasion,
    int MagicResistance,
    int StatusResistance,
    int ArmorPenetration,
    int Stability)
{
    public static CombatantRatingsResponse From(CombatantRatings ratings) => new(
        ratings.PhysicalDamage, ratings.MagicDamage, ratings.PhysicalArmor, ratings.MagicArmor, ratings.PhysicalCritical, ratings.MagicCritical,
        ratings.PhysicalCriticalResistance, ratings.MagicCriticalResistance, ratings.PhysicalCriticalDamage, ratings.MagicCriticalDamage,
        ratings.Hit, ratings.Evasion, ratings.MagicResistance, ratings.StatusResistance, ratings.ArmorPenetration, ratings.Stability);
}

public sealed record BattleSnapshotResponse(SideSnapshotResponse Player, SideSnapshotResponse Monster)
{
    public static BattleSnapshotResponse From(BattleSnapshot snapshot) => new(SideSnapshotResponse.From(snapshot.Player), SideSnapshotResponse.From(snapshot.Monster));
}

public sealed record SideSnapshotResponse(
    int HealthPoints, int MaxHealthPoints, int ManaPoints, int MaxManaPoints, int DefenceElement, CombatantRatingsResponse Ratings, IReadOnlyList<BattleStatusResponse> Statuses)
{
    public static SideSnapshotResponse From(SideSnapshot side) => new(
        side.HealthPoints, side.MaxHealthPoints, side.ManaPoints, side.MaxManaPoints, side.DefenceElement, CombatantRatingsResponse.From(side.Ratings),
        side.Statuses.Select(BattleStatusResponse.From).ToList());
}

// Kind：debuff、buff、permanent。RemainingRounds 含這一回合，沒有期限時 null；Added 是這個事件剛上的或重新上的
public sealed record BattleStatusResponse(
    string SkillId, string SkillName, string Kind, int? RemainingRounds, bool UntilNextHit, int? Stacks, IReadOnlyList<string> Effects, bool Added)
{
    public static BattleStatusResponse From(BattleStatus status)
    {
        var level = status.Skill.Skill.LevelAt(status.Skill.Level);
        return new BattleStatusResponse(
            status.Skill.Skill.Id,
            status.Skill.Skill.Name,
            KindOf(status.Kind),
            status.RemainingRounds,
            status.UntilNextHit,
            status.Stacks,
            status.Kind == BattleStatusKind.Permanent ? SkillSummary.LinesOf(level) : SkillSummary.LinesOf(level, status.Effects),
            status.Added);
    }

    private static string KindOf(BattleStatusKind kind) => kind switch
    {
        BattleStatusKind.Debuff => "debuff",
        BattleStatusKind.Buff => "buff",
        BattleStatusKind.Permanent => "permanent",
        _ => throw new ArgumentOutOfRangeException(nameof(kind), kind, "未知的狀態種類"),
    };
}
