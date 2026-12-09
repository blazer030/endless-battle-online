using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Application.Missions;

// Experience、Money、Items、Skill、Pet 是任務的報酬；SkillGranted 為 false 表示沒有技能獎勵或已會該技能；LevelUp 是獎勵經驗的升級回報，沒升級是 null
public sealed record MissionCompletion(
    MissionBoardView Board,
    string CompletionMessage,
    long Experience,
    long Money,
    IReadOnlyList<ItemQuantity> Items,
    SkillReward? Skill,
    bool SkillGranted,
    int LevelsGained,
    PetReward? Pet = null,
    LevelUpReport? LevelUp = null);
