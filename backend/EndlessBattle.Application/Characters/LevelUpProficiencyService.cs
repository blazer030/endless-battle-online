using EndlessBattle.Application.Content;
using EndlessBattle.Application.Items;
using EndlessBattle.Application.Rest;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Rest;

namespace EndlessBattle.Application.Characters;

// 升級給熟練度要的兩個數（規格 job-proficiency-levels、elixir-buffs）：現職目前的熟練度，與那一刻的 JobExperience 倍率（密藥 × 同種房型）；
// MasterySkillName 是現職奧義的名稱，升級事件練滿時帶上（規格 level-up-popup）
public sealed record LevelUpProficiency(long Proficiency, double JobExperienceMultiplier, string? MasterySkillName);

public static class MasterySkillNames
{
    // 職業奧義的名稱；職業沒有奧義時 null
    public static string? Of(IGameContent content, JobDefinition job) => job.MasterySkillId is { } skillId ? content.GetSkill(skillId).Name : null;
}

// 任務獎勵與經驗膠囊造成的升級用請求當下的倍率；冒險與傭兵戰鬥由 AdventureService 依每場的時刻算
public sealed class LevelUpProficiencyService(IJobProficiencyRepository proficiencies, IBuffRepository buffs, ILodgingRepository lodgings, IGameContent content)
{
    public async Task<LevelUpProficiency> ReadAsync(Character character, DateTimeOffset at, CancellationToken cancellationToken)
    {
        var points = (await proficiencies.ListAsync(character.Id, cancellationToken)).FirstOrDefault(entry => entry.JobId == character.JobId)?.Proficiency ?? 0;
        var stays = Inn.ToBuffs(await lodgings.ListEndingAfterAsync(character.Id, at, cancellationToken), content.Inn);
        var multiplier = Buffs.Multiplier(await buffs.ListAsync(character.Id, cancellationToken), BuffKind.JobExperience, at, stays);
        return new LevelUpProficiency(points, multiplier, MasterySkillNames.Of(content, content.GetJob(character.JobId)));
    }

    // 一次請求升的級合成一份回報；character 是升級前的角色，proficiencyBefore 是那時現職的熟練度。沒升級是 null
    public LevelUpReport? Report(Character character, IReadOnlyList<LevelUpEvent> levelUps, long proficiencyBefore) =>
        LevelUpReport.From(levelUps, character.Level, content.GetJob(character.JobId), proficiencyBefore, skillId => content.GetSkill(skillId).Name);

    // 要在角色以版本鎖寫入之後呼叫；升級事件的量是讀到的值封頂後的結果，寫入時對現值再封一次（同 AdventureService）
    public async Task RecordAsync(Character character, IReadOnlyList<LevelUpEvent> levelUps, CancellationToken cancellationToken)
    {
        var gained = levelUps.Sum(levelUp => levelUp.Proficiency);
        if (gained <= 0)
        {
            return;
        }

        var current = (await proficiencies.ListAsync(character.Id, cancellationToken)).FirstOrDefault(entry => entry.JobId == character.JobId)?.Proficiency ?? 0;
        var capped = ProficiencyLevel.Gain(current, gained, content.GetJob(character.JobId).ProficiencyLevelCosts);
        if (capped > 0)
        {
            await proficiencies.AddAsync(character.Id, character.JobId, capped, cancellationToken);
        }
    }
}
