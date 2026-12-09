using EndlessBattle.Application.Content;
using EndlessBattle.Application.Items;
using EndlessBattle.Application.Rest;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Rest;

namespace EndlessBattle.Application.Characters;

// 升級給熟練度要的兩個數（規格 job-proficiency-levels、elixir-buffs）：現職目前的熟練度，與那一刻的 JobExperience 倍率（密藥 × 同種房型）
public sealed record LevelUpProficiency(long Proficiency, double JobExperienceMultiplier);

// 任務獎勵與經驗膠囊造成的升級用請求當下的倍率；冒險與傭兵戰鬥由 AdventureService 依每場的時刻算
public sealed class LevelUpProficiencyService(IJobProficiencyRepository proficiencies, IBuffRepository buffs, ILodgingRepository lodgings, IGameContent content)
{
    public async Task<LevelUpProficiency> ReadAsync(Character character, DateTimeOffset at, CancellationToken cancellationToken)
    {
        var points = (await proficiencies.ListAsync(character.Id, cancellationToken)).FirstOrDefault(entry => entry.JobId == character.JobId)?.Proficiency ?? 0;
        var stays = Inn.ToBuffs(await lodgings.ListEndingAfterAsync(character.Id, at, cancellationToken), content.Inn);
        var multiplier = Buffs.Multiplier(await buffs.ListAsync(character.Id, cancellationToken), BuffKind.JobExperience, at, stays);
        return new LevelUpProficiency(points, multiplier);
    }

    // 升級事件帶的是已封頂的量；要在角色以版本鎖寫入之後呼叫
    public async Task RecordAsync(Character character, IReadOnlyList<LevelUpEvent> levelUps, CancellationToken cancellationToken)
    {
        var gained = levelUps.Sum(levelUp => levelUp.Proficiency);
        if (gained > 0)
        {
            await proficiencies.AddAsync(character.Id, character.JobId, gained, 0, cancellationToken);
        }
    }
}
