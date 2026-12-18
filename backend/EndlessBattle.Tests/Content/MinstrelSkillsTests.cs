using System.Text.Json.Nodes;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-bard-skills：二階職業吟遊詩人（job-16）與它的技能（正式內容）
public class MinstrelSkillsTests
{
    private static readonly string ContentDirectory = Path.Combine(BackendPaths.BackendDirectory, "content");

    private static readonly JsonGameContent Content = JsonGameContent.Load(ContentDirectory);

    // 改名前 jobs.json 的 job-16 除了 name 以外的內容（2026-12-18 抽出）：成長、補正、權重、轉職條件、parentId、masterySkillId 都不變
    private const string SettingsBeforeTheRename = """
        {"id": "job-16", "tier": 2, "parentId": "job-9", "proficiencyLevelCosts": [4000, 6000, 9000, 13000, 18000], "proficiencyRequirements": [{"jobId": "job-9", "level": 3}],
         "proficiencyLevelBonuses": [{"target": "Evasion", "kind": "Flat", "value": 10}, {"target": "Evasion", "kind": "Flat", "value": 10}, {"target": "Evasion", "kind": "Flat", "value": 10},
         {"target": "Evasion", "kind": "Flat", "value": 10}, {"target": "Evasion", "kind": "Flat", "value": 10}], "masterySkillId": "skill-611", "statRequirements": [], "mainStat": "Spirit",
         "growth": {"strength": [0, 1], "intelligence": [1, 2], "agility": [2, 2], "spirit": [3, 5], "healthPoints": [30, 50], "manaPoints": [8, 12]},
         "damage": {"weights": {"spirit": 1.1, "agility": 0.6}, "physicalMultiplier": 0.3, "magicMultiplier": 0.7, "stability": 70, "normalAttack": "Both"},
         "combatWeights": {"hit": {"agility": 1}, "evasion": {"agility": 0.8, "spirit": 0.35}, "physicalCritical": {"agility": 1}, "magicCritical": {"intelligence": 1},
         "physicalCriticalResistance": {"strength": 1}, "magicCriticalResistance": {"spirit": 1.1}, "magicResistance": {"spirit": 1}, "statusResistance": {"spirit": 1},
         "physicalArmor": {"agility": 0.15}, "magicArmor": {"spirit": 0.25}}, "criticalDamage": {"physical": 150, "magic": 140}, "bonuses": [{"target": "Spirit", "kind": "Percent", "value": 10}]}
        """;

    // 規格「job-16 is 吟遊詩人 and teaches three skills」的名稱部分：叫吟遊詩人，其餘設定不變
    [Fact]
    public void Job_16_is_the_minstrel_with_its_settings_unchanged()
    {
        var job = Content.GetJob("job-16");
        var stored = JsonNode.Parse(File.ReadAllText(Path.Combine(ContentDirectory, "jobs.json")))!["jobs"]!.AsArray().Single(node => node!["id"]!.GetValue<string>() == "job-16")!.AsObject();
        stored.Remove("name");

        Assert.Equal(("吟遊詩人", 2, "job-9", "skill-611"), (job.Name, job.Tier, job.ParentId, job.MasterySkillId));
        Assert.Equal("樂手", Content.GetJob("job-9").Name);
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse(SettingsBeforeTheRename), stored));
    }
}
