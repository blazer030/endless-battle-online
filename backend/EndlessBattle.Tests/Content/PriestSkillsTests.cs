using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-priest-skills：二階職業祈禱師（job-13）與它的技能（正式內容）
public class PriestSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    // 規格「job-13 is 祈禱師 and teaches three skills」的名稱部分
    [Fact]
    public void Job_13_is_the_priest() =>
        Assert.Equal("祈禱師", Content.GetJob("job-13").Name);
}
