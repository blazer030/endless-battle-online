using System.Globalization;
using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Items;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.Characters;

public sealed class CharacterService(
    ICharacterRepository characters,
    IJobProficiencyRepository proficiencies,
    IEquipmentRepository equipment,
    IBuffRepository buffs,
    IGameContent content,
    IClock clock,
    AdventureService adventure,
    IUnitOfWork unitOfWork)
{
    private const int MinimumNameLength = 2;
    private const int MaximumNameLength = 12;

    public async Task<Character> CreateAsync(long accountId, CreateCharacterCommand request, CancellationToken cancellationToken)
    {
        var trimmedName = request.Name.Trim();

        // 以「文字單位」計算長度，組合字元與 emoji 都算一個字
        var nameLength = new StringInfo(trimmedName).LengthInTextElements;
        if (nameLength < MinimumNameLength || nameLength > MaximumNameLength)
        {
            throw new InputValidationException($"角色名稱必須是 {MinimumNameLength}～{MaximumNameLength} 個字", [ErrorCodes.CharacterNameLength]);
        }

        // 資料庫欄位 VARCHAR(12) 以 code point 計算；組合 emoji 一個字就可能佔好幾個
        if (trimmedName.EnumerateRunes().Count() > MaximumNameLength)
        {
            throw new InputValidationException("角色名稱含有過多組合字元，請改用較簡單的字", [ErrorCodes.CharacterNameTooComplex]);
        }

        if (content.AllJobs.All(candidate => candidate.Id != request.JobId))
        {
            throw new InputValidationException("不存在的職業", [ErrorCodes.JobUnknown]);
        }

        var command = request with { Name = trimmedName };

        Character character;
        try
        {
            character = CharacterFactory.Create(
                accountId, command, content.GetJob(command.JobId), content.StartingPlaceId, content.StartingSubPlace, clock.UtcNow);
        }
        catch (CharacterCreationException exception)
        {
            throw new InputValidationException(exception.Message, [exception.Reason]);
        }

        return await characters.AddAsync(character, cancellationToken);
    }

    public async Task<CharacterProfile> GetAsync(long accountId, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        // 內容移除了目前地區：送回起始地區（與推進同一條規則）
        if (PlaceRecovery.Relocate(character, content.AllPlaces.Select(place => place.Id), content.StartingPlaceId, content.StartingSubPlace, clock.UtcNow) is { } relocated)
        {
            character = await unitOfWork.RunAsync(cancellationToken => characters.UpdateAsync(relocated, cancellationToken), cancellationToken);
        }

        var rows = await proficiencies.ListAsync(character.Id, cancellationToken);
        return new CharacterProfile(
            character,
            rows,
            await equipment.LoadBonusAsync(character, ReachedLevelBonuses.Of(rows, content.GetJob), content, cancellationToken));
    }

    // 能力明細：跟角色資料同一份裝備與等級獎勵，交給 Domain 的同一套計算
    public async Task<StatBreakdown> GetStatBreakdownAsync(long accountId, CancellationToken cancellationToken)
    {
        var profile = await GetAsync(accountId, cancellationToken);
        return StatBreakdown.From(
            profile.Character, content.GetJob(profile.Character.JobId), ReachedLevelBonuses.Of(profile.JobProficiency, content.GetJob), profile.Equipment);
    }

    // 只列還沒到期的密藥（now < EndsAt），依種類
    public async Task<IReadOnlyList<BuffView>> ListBuffsAsync(long accountId, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        var now = clock.UtcNow;
        return (await buffs.ListAsync(character.Id, cancellationToken)).Where(buff => !buff.ExpiredAt(now)).Select(buff => BuffView.Of(buff, content)).ToList();
    }

    // 先以舊設定把經過的時間結算到現在（新設定不回溯），再以結算後的版本寫入新設定；推進或寫入撞版本都丟 ConflictException。
    // 推進自己提交；設定的寫入另包一筆交易，資料庫死鎖等才會轉成 409（同 WorldService.MoveAsync）
    public async Task<CharacterProfile> UpdateSettingsAsync(
        long accountId, AdventureSettings settings, CancellationToken cancellationToken)
    {
        await FindCharacterAsync(accountId, cancellationToken);
        var reasons = settings.Validate(content.FindItem);
        if (reasons.Count > 0)
        {
            throw new InputValidationException("設定無效", reasons);
        }

        var settled = await adventure.SettleAsync(accountId, cancellationToken);
        var updated = await unitOfWork.RunAsync(
            cancellationToken => characters.UpdateAsync(settled.Character with { Settings = settings }, cancellationToken), cancellationToken);
        return new CharacterProfile(updated, settled.JobProficiency, settled.Equipment);
    }

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
