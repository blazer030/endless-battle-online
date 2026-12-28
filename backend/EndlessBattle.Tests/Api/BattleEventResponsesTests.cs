using System.Text.Json;
using System.Text.Json.Serialization;
using EndlessBattle.Api.Endpoints;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

public sealed class BattleEventResponsesTests
{
    // 與 Program.cs 相同：列舉序列化成名稱
    private static readonly JsonSerializerOptions ApiOptions = new(JsonSerializerOptions.Web) { Converters = { new JsonStringEnumConverter() } };

    private static JsonElement Serialize(BattleEvent battleEvent) =>
        JsonSerializer.SerializeToElement(BattleEventResponse.From(battleEvent), ApiOptions);

    [Fact]
    public void AttackEvent_SerializesWithoutSpecialAttackName()
    {
        var json = Serialize(TestAttacks.One(0, CombatSide.Player, AttackKind.Physical, hit: true, critical: true, damage: 500, elementMultiplier: 1.0, targetHealthPointsAfter: 0));

        Assert.Equal("attack", json.GetProperty("type").GetString());
        Assert.True(json.GetProperty("parts")[0].GetProperty("critical").GetBoolean());
        Assert.False(json.TryGetProperty("specialAttackName", out _));
    }

    // 規格「A mixed strike」：物理 20、魔法暴擊 90，合計 110
    [Fact]
    public void AttackEvent_MixedStrikeCarriesBothParts()
    {
        var json = Serialize(new AttackEvent(0, CombatSide.Player,
            [new StrikePart(AttackKind.Physical, true, false, false, 20), new StrikePart(AttackKind.Magic, true, true, false, 90)],
            Damage: 110, ElementMultiplier: 1.0, TargetHealthPointsAfter: 0));

        Assert.Equal(
            """[{"kind":"Physical","damageType":"Physical","hit":true,"critical":false,"resisted":false,"damage":20,"trueDamage":0},{"kind":"Magic","damageType":"Magic","hit":true,"critical":true,"resisted":false,"damage":90,"trueDamage":0}]""",
            json.GetProperty("parts").GetRawText());
        Assert.Equal(110, json.GetProperty("damage").GetInt32());
        Assert.DoesNotContain(new[] { "kind", "hit", "critical" }, name => json.TryGetProperty(name, out _));
    }

    // 規格 combat-formulas「A skill's strike dealt as true damage」
    [Fact]
    public void AttackEvent_StrikePartCarriesItsDamageType()
    {
        var json = Serialize(new AttackEvent(0, CombatSide.Player,
            [new StrikePart(AttackKind.Physical, true, false, false, 300) { DamageType = DamageType.True }],
            Damage: 300, ElementMultiplier: 1.0, TargetHealthPointsAfter: 0));

        Assert.Equal(
            """[{"kind":"Physical","damageType":"True","hit":true,"critical":false,"resisted":false,"damage":300,"trueDamage":0}]""",
            json.GetProperty("parts").GetRawText());
    }

    // 規格 skill-strikes「The event keeps the type」：一份裡的真實傷害另外帶出；規格 skill-effects「The events name the action that took it」
    [Fact]
    public void AttackEvent_CarriesTheTrueShareAndTheNextHit()
    {
        var hit = new AttackEvent(0, CombatSide.Player, [new StrikePart(AttackKind.Physical, true, false, false, 130) { TrueDamage = 60 }], Damage: 130, ElementMultiplier: 1.0, TargetHealthPointsAfter: 0);

        Assert.Equal(60, Serialize(hit).GetProperty("parts")[0].GetProperty("trueDamage").GetInt32());
        Assert.False(Serialize(hit).GetProperty("nextHit").GetBoolean());
        Assert.True(Serialize(hit with { NextHit = true }).GetProperty("nextHit").GetBoolean());
    }

    // 規格 battle-turn-flow「A reduction is reported when it happens」
    [Fact]
    public void SkillEvent_CarriesTheCooldownReductions()
    {
        var skill = new SkillEvent(0, CombatSide.Player, "intent", "劍意", SkillRole.Support, 1, 100, 0, Triggered: true);

        Assert.Equal("[]", Serialize(skill).GetProperty("cooldownReductions").GetRawText());
        Assert.Equal("""[{"slot":1,"skillId":"skill-7","rounds":1}]""",
            Serialize(skill with { CooldownReductions = [new CooldownReduction(1, "skill-7", 1)] }).GetProperty("cooldownReductions").GetRawText());
    }

    // 規格 skill-effects「Taking a share of damage from SP」：攻擊事件帶改扣的 SP，沒有時 0
    [Fact]
    public void AttackEvent_CarriesTheTargetsSkillPointLoss()
    {
        var hit = new AttackEvent(0, CombatSide.Monster, [new StrikePart(AttackKind.Physical, true, false, false, 150)], Damage: 150, ElementMultiplier: 1.0, TargetHealthPointsAfter: 850);

        Assert.Equal(150, Serialize(hit with { TargetManaPointsLoss = 150 }).GetProperty("targetManaPointsLoss").GetInt32());
        Assert.Equal(0, Serialize(hit).GetProperty("targetManaPointsLoss").GetInt32());
    }

    // 規格 game-api-contract「Attack events name the skill that struck」：普通攻擊時欄位在、值是 null
    [Fact]
    public void AttackEvent_CarriesTheSkillThatStruck()
    {
        var hit = TestAttacks.One(0, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 10, elementMultiplier: 1.0, targetHealthPointsAfter: 0);

        Assert.Equal("skill-701", Serialize(hit with { SkillId = "skill-701" }).GetProperty("skillId").GetString());
        Assert.Equal(JsonValueKind.Null, Serialize(hit).GetProperty("skillId").ValueKind);
    }

    // 規格 game-api-contract「Encounter events carry the elements of the monster and the pet」
    [Fact]
    public void Encounter_CarriesTheElements()
    {
        var alone = Serialize(Encounter() with { MonsterElement = 3 });
        var withPet = Serialize(Encounter("小白") with { PetElement = 5 });

        Assert.Equal((3, JsonValueKind.Null), (alone.GetProperty("monsterElement").GetInt32(), alone.GetProperty("petElement").ValueKind));
        Assert.Equal((0, 5), (withPet.GetProperty("monsterElement").GetInt32(), withPet.GetProperty("petElement").GetInt32()));
    }

    // 暈眩的那一下沒有出手：parts 是空的
    [Fact]
    public void AttackEvent_StunnedHasNoParts()
    {
        var json = Serialize(new AttackEvent(0, CombatSide.Monster, [], Damage: 0, ElementMultiplier: 1.0, TargetHealthPointsAfter: 50, Stunned: true));

        Assert.Empty(json.GetProperty("parts").EnumerateArray());
    }

    // 規格 game-api-contract「Skill events carry the skill's role」
    [Theory]
    [InlineData(SkillRole.Attack, "Attack")]
    [InlineData(SkillRole.Support, "Support")]
    public void SkillEvent_CarriesTheRole(SkillRole role, string expected)
    {
        var json = Serialize(new SkillEvent(0, CombatSide.Monster, "burst", "爆氣", role, Level: 1, ManaPointsAfter: 10, Heal: 0));

        Assert.Equal(expected, json.GetProperty("role").GetString());
    }

    [Fact]
    public void SkillEvent_CarriesTrueDamage()
    {
        var json = Serialize(new SkillEvent(0, CombatSide.Player, "poison", "毒", SkillRole.Support, Level: 1, ManaPointsAfter: 10, Heal: 0, Damage: 8, OpponentHealthPointsAfter: 40,
            Lasting: true, TrueDamage: true));

        Assert.True(json.GetProperty("trueDamage").GetBoolean());
    }

    // 規格 adventure-screen「Battle log lines for layered and critical damage over time」：技能事件帶 critical（暴擊的一跳才是 true）
    // 與 layers（疊層持續傷害的一跳是層數，其他事件 null）
    [Fact]
    public void SkillEvent_CarriesCriticalAndLayers()
    {
        var tick = Serialize(new SkillEvent(0, CombatSide.Player, "skill-801", "施毒", SkillRole.Support, Level: 1, ManaPointsAfter: 10, Heal: 0, Damage: 60, Lasting: true, TrueDamage: true)
            { Critical = true, Layers = 2 });
        var cast = Serialize(new SkillEvent(0, CombatSide.Player, "skill-801", "施毒", SkillRole.Support, Level: 1, ManaPointsAfter: 10, Heal: 0));

        Assert.Equal((true, 2), (tick.GetProperty("critical").GetBoolean(), tick.GetProperty("layers").GetInt32()));
        Assert.Equal((false, JsonValueKind.Null), (cast.GetProperty("critical").GetBoolean(), cast.GetProperty("layers").ValueKind));
    }

    // 規格 battle-turn-flow「Battle events report the player's skill cooldowns」
    [Fact]
    public void RoundEvent_CarriesTheSkillCooldowns()
    {
        var round = Serialize(new RoundEvent(2.5, 3) { SkillCooldowns = [new SkillCooldown(1, "skill-7", 2, 3), new SkillCooldown(3, "skill-9", 4, 5)] });

        Assert.Equal(
            """[{"slot":1,"skillId":"skill-7","remainingRounds":2,"totalRounds":3},{"slot":3,"skillId":"skill-9","remainingRounds":4,"totalRounds":5}]""",
            round.GetProperty("skillCooldowns").GetRawText());
        Assert.Equal("[]", Serialize(new RoundEvent(1, 1)).GetProperty("skillCooldowns").GetRawText());
    }

    [Fact]
    public void SkillEvent_CarriesTheSlotAndCooldownOfANewActivation()
    {
        var cast = new SkillEvent(0, CombatSide.Player, "burst", "爆氣", SkillRole.Support, Level: 1, ManaPointsAfter: 10, Heal: 0);
        var activated = Serialize(cast with { Slot = 2, CooldownRounds = 3 });
        var plain = Serialize(cast);

        Assert.Equal((2, 3), (activated.GetProperty("slot").GetInt32(), activated.GetProperty("cooldownRounds").GetInt32()));
        Assert.Equal((JsonValueKind.Null, JsonValueKind.Null), (plain.GetProperty("slot").ValueKind, plain.GetProperty("cooldownRounds").ValueKind));
    }

    // 規格 skill-strikes：遊戲 API 的技能事件帶 triggered，觸發的事件是 true、其他是 false
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void SkillEvent_CarriesTriggered(bool triggered)
    {
        var json = Serialize(new SkillEvent(0, CombatSide.Player, "strike", "強擊", SkillRole.Support, Level: 1, ManaPointsAfter: 10, Heal: 150, Triggered: triggered));

        Assert.Equal(triggered, json.GetProperty("triggered").GetBoolean());
    }

    // 規格 adventure-screen：遊戲 API 的技能事件帶 triggerKind，追加出手是 FollowUp，其他是 null
    [Fact]
    public void SkillEvent_CarriesTriggerKind()
    {
        var followUp = Serialize(new SkillEvent(0, CombatSide.Player, "skill-708", "迴響", SkillRole.Support, Level: 1, ManaPointsAfter: 10, Heal: 0, Triggered: true, TriggerKind: SkillTriggerKind.FollowUp));
        var plain = Serialize(new SkillEvent(0, CombatSide.Player, "burst", "爆氣", SkillRole.Support, Level: 1, ManaPointsAfter: 10, Heal: 0));

        Assert.Equal("FollowUp", followUp.GetProperty("triggerKind").GetString());
        Assert.Equal(JsonValueKind.Null, plain.GetProperty("triggerKind").ValueKind);
    }

    // 規格 adventure-screen：撐住的技能事件 triggerKind 是 Endured
    [Fact]
    public void SkillEvent_CarriesEnduredTriggerKind()
    {
        var endured = Serialize(new SkillEvent(0, CombatSide.Player, "skill-601", "不屈", SkillRole.Support, Level: 1, ManaPointsAfter: 10, Heal: 0, Triggered: true, TriggerKind: SkillTriggerKind.Endured));

        Assert.Equal("Endured", endured.GetProperty("triggerKind").GetString());
    }

    [Fact]
    public void SkillEvent_SerializesWithSkillDiscriminator()
    {
        var json = Serialize(new SkillEvent(0, CombatSide.Player, "burst", "爆氣", SkillRole.Support, Level: 1, ManaPointsAfter: 10, Heal: 0));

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

    private static EncounterEvent Encounter(string? petName = null) => new(
        0, "monster-3", "史萊姆", MonsterLevel: 3, MonsterHealthPoints: 40, MonsterMaxHealthPoints: 40,
        PlayerHealthPoints: 60, PlayerMaxHealthPoints: 350, PlayerManaPoints: 25, PlayerMaxManaPoints: 91, petName, petName is null ? null : "monster-9");

    [Fact]
    public void From_Encounter_IncludesMonsterLevel()
    {
        var json = Serialize(Encounter());

        Assert.Equal(3, json.GetProperty("monsterLevel").GetInt32());
    }

}
