using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 combat-stat-weights「Skills change battle ratings, not base stats」：正式技能沒有改四項能力的 StatChange（直接看內容檔）
public class OfficialSkillTests
{
    private static readonly string[] BaseStats = ["Strength", "Intelligence", "Agility", "Spirit"];

    [Fact]
    public void OfficialSkills_HaveNoStatChangeOnABaseStat()
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "content", "skills.json")));

        var offending = document.RootElement.GetProperty("skills").EnumerateArray()
            .SelectMany(skill => skill.GetProperty("levels").EnumerateArray()
                .SelectMany(level => level.GetProperty("effects").EnumerateArray())
                .Where(effect => effect.GetProperty("kind").GetString() == "StatChange" && BaseStats.Contains(effect.GetProperty("stat").GetString()))
                .Select(_ => skill.GetProperty("id").GetString()))
            .Distinct()
            .ToList();

        Assert.Empty(offending);
    }

    // 規格 skill-effects「Restoring over rounds」：常駐一級的 RestoreOverTime 要 rounds 0。新規則上線前，正式內容沒有沒條件一級帶 RestoreOverTime 的技能
    //（直接看內容檔，不經過載入檢查）
    [Fact]
    public void OfficialSkills_HaveNoAlwaysOnRestoreOverTimeWithRounds()
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "content", "skills.json")));

        var offending = document.RootElement.GetProperty("skills").EnumerateArray()
            .SelectMany(skill => skill.GetProperty("levels").EnumerateArray()
                .Where(level => level.GetProperty("conditions").GetArrayLength() == 0)
                .SelectMany(level => level.GetProperty("effects").EnumerateArray())
                .Where(effect => effect.GetProperty("kind").GetString() == "RestoreOverTime" && effect.GetProperty("rounds").GetInt32() != 0)
                .Select(_ => skill.GetProperty("id").GetString()))
            .Distinct()
            .ToList();

        Assert.Empty(offending);
    }

    // 固定值的三個被動沿用 705f25f 的原值（新制戰鬥值＝能力 ×1，等價的就是原本的數字）：Lv 1 與最高級
    [Theory]
    [InlineData("skill-588", 1, "Caster:HitRating:150,Caster:EvasionRating:150")]
    [InlineData("skill-588", 10, "Caster:HitRating:2430,Caster:EvasionRating:2430")]
    [InlineData("skill-510", 1, "Opponent:HitRating:-200,Opponent:PhysicalCriticalRating:-200")]
    [InlineData("skill-510", 10, "Opponent:HitRating:-4900,Opponent:PhysicalCriticalRating:-4900")]
    [InlineData("skill-560", 1, "Opponent:MagicResistanceRating:-200")]
    [InlineData("skill-560", 10, "Opponent:MagicResistanceRating:-4900")]
    public void FlatPassives_KeepTheOriginalAmounts(string skillId, int level, string expected)
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "content", "skills.json")));
        var skill = document.RootElement.GetProperty("skills").EnumerateArray().Single(entry => entry.GetProperty("id").GetString() == skillId);

        var effects = skill.GetProperty("levels").EnumerateArray().Single(entry => entry.GetProperty("level").GetInt32() == level)
            .GetProperty("effects").EnumerateArray()
            .Select(effect => $"{effect.GetProperty("target").GetString()}:{effect.GetProperty("stat").GetString()}:{effect.GetProperty("amount").GetInt32()}");

        Assert.Equal(expected, string.Join(",", effects));
    }

    private static readonly string[] AttackKinds = ["MultiHit", "BonusDamage", "PercentDamage"];

    // 作用在自己身上的效果（攻擊技能的這些效果最多持續 1 回合）
    private static bool ActsOnCaster(JsonElement effect) => effect.GetProperty("kind").GetString() switch
    {
        "StatChange" => effect.GetProperty("target").GetString() == "Caster",
        "BonusDamage" or "MultiHit" or "DamageReduction" or "AttackElement" or "DefenseElement" or "ElementAdvantage" => true,
        _ => false,
    };

    // 一階職業的新技能與奧義照 tier-one-job-skills 的表，劍士、騎士、刺客、魔導師、吟遊詩人、格鬥家、祈禱師、馴獸師、元素劍士、咒術師的新技能照各自規格的表，中央大陸怪物專用技能（skill-1001～1011）照 central-continent-monsters 的表，魔法王國怪物專用技能（skill-1012～1030）照 magic-kingdom-monsters 的表，蠻荒邊境怪物專用技能（skill-1031～1045）照 wild-frontier-monsters，末日王城怪物專用技能（skill-1046～1064）照 doom-kingdom-monsters，禁區怪物專用技能（skill-1065～1087）照 restricted-zone-monsters，不套換算規則；
    // 改寫後的隕星（skill-607，規格 tier-two-mage-skills）冷卻 10、只有縮短冷卻，也不合暫定規則
    private static readonly HashSet<string> NewSkillIds =
        [.. Enumerable.Range(601, 7).Concat(Enumerable.Range(701, 8)).Concat(Enumerable.Range(711, 3)).Concat(Enumerable.Range(721, 3)).Concat(Enumerable.Range(731, 3)).Concat(Enumerable.Range(741, 3)).Concat(Enumerable.Range(751, 3)).Concat(Enumerable.Range(761, 3)).Concat(Enumerable.Range(771, 3)).Concat(Enumerable.Range(781, 3)).Concat(Enumerable.Range(791, 3)).Concat(Enumerable.Range(801, 3)).Concat(Enumerable.Range(1001, 87)).Select(number => $"skill-{number}")];

    // 規格 battle-turn-flow「Existing skills carry a provisional role and cooldown」：逐招照規則算出類型與冷卻，每一級的冷卻都相同；
    // 攻擊技能作用在自己身上的效果持續 0 或 1 回合。skill-601～607、701～708、711～713、721～723、731～733、741～743、751～753、761～763、771～773、781～783、791～793、801～803、1001～1087 不在此列
    [Fact]
    public void Every_skill_follows_the_provisional_role_and_cooldown_rules()
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "content", "skills.json")));

        var offending = new List<string>();
        foreach (var skill in document.RootElement.GetProperty("skills").EnumerateArray())
        {
            var id = skill.GetProperty("id").GetString()!;
            if (NewSkillIds.Contains(id))
            {
                continue;
            }

            var levels = skill.GetProperty("levels").EnumerateArray().ToList();
            var effects = levels[0].GetProperty("effects").EnumerateArray().ToList();
            var kinds = effects.Select(effect => effect.GetProperty("kind").GetString()!).ToList();
            var timing = skill.GetProperty("timing").GetString();
            var hasConditions = levels[0].GetProperty("conditions").GetArrayLength() > 0;
            var attack = skill.GetProperty("slotType").GetString() == "Active" && timing == "BeforeAttack" && hasConditions && kinds.Any(AttackKinds.Contains);
            var longest = effects.Max(effect => effect.GetProperty("rounds").GetInt32());
            var cooldown = timing == "AfterHit" || !hasConditions ? 0
                : attack ? (kinds.Contains("Stun") || kinds.Contains("PercentDamage") ? 6 : 4)
                : longest <= 1 ? 3 : longest + 3;

            var role = skill.TryGetProperty("role", out var value) ? value.GetString() : null;
            if (role != (attack ? "Attack" : "Support"))
            {
                offending.Add($"{id} 類型 {role}");
            }

            if (levels.Any(level => level.GetProperty("cooldown").GetInt32() != cooldown))
            {
                offending.Add($"{id} 冷卻應為 {cooldown}");
            }

            if (attack && levels.SelectMany(level => level.GetProperty("effects").EnumerateArray()).Any(effect => ActsOnCaster(effect) && effect.GetProperty("rounds").GetInt32() > 1))
            {
                offending.Add($"{id} 自己身上的效果超過 1 回合");
            }
        }

        Assert.Empty(offending);
    }

    // 規格「Released skills」的例子
    [Theory]
    [InlineData("skill-1", "Support", 6)]
    [InlineData("skill-21", "Attack", 4)]
    [InlineData("skill-404", "Attack", 6)]
    [InlineData("skill-492", "Support", 0)]
    public void Converted_skills_carry_the_listed_role_and_cooldown(string skillId, string role, int cooldown)
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "content", "skills.json")));

        var skill = document.RootElement.GetProperty("skills").EnumerateArray().Single(entry => entry.GetProperty("id").GetString() == skillId);

        Assert.Equal(role, skill.TryGetProperty("role", out var value) ? value.GetString() : null);
        Assert.All(skill.GetProperty("levels").EnumerateArray(), level => Assert.Equal(cooldown, level.GetProperty("cooldown").GetInt32()));
    }

    // 規格 battle-turn-flow「Existing skills carry a provisional role and cooldown」：怪物與武器帶的技能沿用技能本身的類型與冷卻，
    // 只有發動率取代機率（測試內容）。測試亡靈的爆氣（發動率 10）是輔助技能，換成連擊、發動率 25 的測試爆氣刃是攻擊技能
    [Fact]
    public void Monster_and_weapon_skills_take_the_role_of_the_skill_they_name()
    {
        var content = EditedTestContent.Load(("items.json", file =>
            file["items"]!.AsArray().Single(item => (string?)item!["id"] == "test-burst-blade")!["weaponSkill"] = new JsonObject { ["skillId"] = "combo", ["level"] = 2, ["rate"] = 25 }));
        var monsterSkill = Assert.Single(content.GetMonster("test-wraith").Skills);
        var weaponSkill = Assert.Single(SkillLoadout.WithWeaponSkill([], content.GetItem("test-burst-blade").WeaponSkill, content.GetSkill));

        foreach (var (equipped, role, rate) in new[] { (monsterSkill, SkillRole.Support, 10), (weaponSkill, SkillRole.Attack, 25) })
        {
            var named = content.GetSkill(equipped.Skill.Id);
            Assert.Equal((role, role), (named.Role, equipped.Skill.Role));
            Assert.Equal(named.Levels.Select(level => level.Cooldown), equipped.Skill.Levels.Select(level => level.Cooldown));
            Assert.All(equipped.Skill.Levels, level => Assert.Equal(rate, level.Conditions.Single(condition => condition.Kind == SkillConditionKind.Chance).Percent));
        }
    }
}
