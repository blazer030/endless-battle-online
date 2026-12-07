using System.Text.Json;
using EndlessBattle.Api.Endpoints;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

public sealed class BattleEventResponsesTests
{
    private static JsonElement Serialize(BattleEvent battleEvent) =>
        JsonSerializer.SerializeToElement(BattleEventResponse.From(battleEvent), JsonSerializerOptions.Web);

    [Fact]
    public void AttackEvent_SerializesWithoutSpecialAttackName()
    {
        var json = Serialize(TestAttacks.One(0, CombatSide.Player, AttackKind.Physical, hit: true, critical: true, damage: 500, elementMultiplier: 1.0, targetHealthPointsAfter: 0));

        Assert.Equal("attack", json.GetProperty("type").GetString());
        Assert.True(json.GetProperty("critical").GetBoolean());
        Assert.False(json.TryGetProperty("specialAttackName", out _));
    }

    [Fact]
    public void SkillEvent_SerializesWithSkillDiscriminator()
    {
        var json = Serialize(new SkillEvent(0, CombatSide.Player, "burst", "爆氣", Level: 1, ManaPointsAfter: 10, Heal: 0));

        Assert.Equal("skill", json.GetProperty("type").GetString());
        Assert.Equal("爆氣", json.GetProperty("skillName").GetString());
    }

    [Theory]
    [InlineData("mission")]
    [InlineData("npc")]
    public void EventDiscriminators_MatchTheDocumentedNames(string expected)
    {
        BattleEvent battleEvent = expected == "mission"
            ? new MissionProgressEvent(0, "mission-1", "任務", "monster-1", "史萊姆", 1, 3, false, false, false)
            : new NpcEncounterEvent(0, "monster-1", "旅人", null);

        Assert.Equal(expected, Serialize(battleEvent).GetProperty("type").GetString());
    }

    private static EncounterEvent Encounter(string? petName = null, int? petGuard = null) => new(
        0, "monster-3", "史萊姆", MonsterLevel: 3, MonsterHealthPoints: 40, MonsterMaxHealthPoints: 40,
        PlayerHealthPoints: 60, PlayerMaxHealthPoints: 350, PlayerManaPoints: 25, PlayerMaxManaPoints: 91, petName, petName is null ? null : "monster-9", petGuard);

    [Fact]
    public void From_Encounter_IncludesMonsterLevel()
    {
        var json = Serialize(Encounter());

        Assert.Equal(3, json.GetProperty("monsterLevel").GetInt32());
    }

    [Fact]
    public void From_Encounter_IncludesPetGuard()
    {
        Assert.Equal(42, Serialize(Encounter("小雪", petGuard: 42)).GetProperty("petGuard").GetInt32());
        Assert.Equal(JsonValueKind.Null, Serialize(Encounter()).GetProperty("petGuard").ValueKind);
    }
}
