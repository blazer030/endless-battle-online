namespace EndlessBattle.Tests.Support;

// 規格 combat-stat-weights 的例子用的戰士命中權重（力量 0.3＋敏捷 0.7）；TestContent 的測試戰士是預設的敏捷 1，
// 在 AdminContentDirectories 的暫存副本裡改，不動來源
public static class WarriorHitWeights
{
    public static void Apply(AdminContentDirectories directories)
    {
        var jobsFile = Path.Combine(directories.Official, "jobs.json");
        var text = File.ReadAllText(jobsFile);
        const string warriorStart = "{\"id\": \"warrior\"";
        const string defaultHit = "\"combatWeights\": {\"hit\": {\"agility\": 1}";
        var warrior = text.IndexOf(warriorStart, StringComparison.Ordinal);
        var hit = text.IndexOf(defaultHit, warrior, StringComparison.Ordinal);
        var nextJob = text.IndexOf("{\"id\": ", warrior + warriorStart.Length, StringComparison.Ordinal);
        if (warrior < 0 || hit < 0 || (nextJob >= 0 && hit > nextJob))
        {
            throw new InvalidOperationException("TestContent 的測試戰士權重跟預期不同");
        }

        File.WriteAllText(
            jobsFile,
            string.Concat(text.AsSpan(0, hit), "\"combatWeights\": {\"hit\": {\"strength\": 0.3, \"agility\": 0.7}", text.AsSpan(hit + defaultHit.Length)));
    }
}
