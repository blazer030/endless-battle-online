using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.World;

// Monsters 是整個地點會遇到的怪物（沒有小地區的地點就看這一份）
public sealed record WorldPlaceView(
    int Id,
    string Name,
    IReadOnlyList<WorldSubPlaceView> SubPlaces,
    LevelRange Recommended,
    bool Current,
    Recommendation Recommendation,
    IReadOnlyList<PlaceMonster> Monsters);

public sealed record WorldSubPlaceView(int Index, string Name, IReadOnlyList<PlaceMonster> Monsters);

// Stars 是角色在這個大區的星數（照內容收斂過）；Levels 是這個大區的每一顆星
public sealed record WorldAreaView(string Id, string Name, AreaStars Stars, IReadOnlyList<AreaStar> Levels, IReadOnlyList<WorldPlaceView> Places);

// 移動與改星數不改變等待：WaitSecondsLeft 是到下一場可以開始的秒數；WaitEvent 是那次結算以間隔或住宿收尾時的那個事件
public sealed record MoveResult(CharacterProfile Profile, double WaitSecondsLeft, BattleEvent? WaitEvent);

public sealed class WorldService(
    ICharacterRepository characters,
    IAreaStarsRepository areaStars,
    IGameContent content,
    IUnitOfWork unitOfWork,
    AdventureService adventure)
{
    public async Task<IReadOnlyList<WorldAreaView>> GetAsync(long accountId, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        var stored = await areaStars.ListAsync(character.Id, cancellationToken);
        return content.AllAreas.Select(area => ToView(area, AreaStars.Of(area, stored), character)).ToList();
    }

    // 地點的建議等級、標籤與怪物都照這個大區目前選的星數
    private WorldAreaView ToView(AreaDefinition area, AreaStars stars, Character character)
    {
        var levelBonus = area.Stars[stars.Selected - 1].LevelBonus;
        IReadOnlyList<PlaceMonster> MonstersOf(int placeId, int? subPlace) =>
            PlaceMonsters.For(content.EncountersOf(placeId), placeId, subPlace, stars.Selected, levelBonus);

        return new WorldAreaView(
            area.Id,
            area.Name,
            stars,
            area.Stars,
            area.PlaceIds.Select(content.GetPlace).Select(place => new WorldPlaceView(
                place.Id,
                place.Name,
                place.SubPlaces.Select(subPlace => new WorldSubPlaceView(subPlace.Index, subPlace.Name, MonstersOf(place.Id, subPlace.Index))).ToList(),
                PlaceRecommendation.RangeOf(place, levelBonus),
                place.Id == character.PlaceId,
                PlaceRecommendation.For(place, character.Level, levelBonus),
                MonstersOf(place.Id, subPlace: null))).ToList());
    }

    // 先把到現在為止的時間在舊地區結算，再以結算後的版本寫入新位置；推進或寫入撞版本都丟 ConflictException
    public async Task<MoveResult> MoveAsync(long accountId, int placeId, int? subPlace, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        var target = content.AllPlaces.FirstOrDefault(place => place.Id == placeId);

        // 驗證用的是第一次讀到的角色；期間若有並行變更，由最後寫入時的版本鎖擋下
        var reasons = PlaceMove.Evaluate(character, target, subPlace);
        if (reasons.Count > 0)
        {
            throw new InputValidationException("無法移動", reasons);
        }

        return await SettleThenAsync(
            accountId,
            character => character with { PlaceId = placeId, SubPlace = subPlace },
            (_, _) => Task.CompletedTask,
            cancellationToken);
    }

    // 跟移動同一套：到現在為止的時間用原本的星數結算，再寫入新的星數。角色不在這個大區也一樣（傭兵可能在那裡出擊）
    public async Task<MoveResult> SelectStarsAsync(long accountId, string areaId, int stars, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        var area = content.AllAreas.FirstOrDefault(area => area.Id == areaId);
        var reasons = AreaStars.SelectionRefusals(area, await areaStars.ListAsync(character.Id, cancellationToken), stars);
        if (reasons.Count > 0)
        {
            throw new InputValidationException("無法改變星數", reasons);
        }

        // 結算可能改了這一列，寫入前重讀；改原值，不把收斂過的上限寫回去
        return await SettleThenAsync(
            accountId,
            character => character,
            async (characterId, cancellationToken) => await areaStars.SaveAsync(
                characterId,
                AreaStars.Stored(areaId, await areaStars.ListAsync(characterId, cancellationToken)) with { Selected = stars },
                cancellationToken),
            cancellationToken);
    }

    // 角色那一列一定更新（版本檢查）：同一角色的並行請求在這裡排隊，過期的那個 409、store 不會執行
    private async Task<MoveResult> SettleThenAsync(
        long accountId, Func<Character, Character> change, Func<long, CancellationToken, Task> store, CancellationToken cancellationToken)
    {
        var settled = await adventure.SettleAsync(accountId, cancellationToken);
        return await unitOfWork.RunAsync(async cancellationToken =>
        {
            var updated = await characters.UpdateAsync(change(settled.Character), cancellationToken);
            await store(updated.Id, cancellationToken);
            return new MoveResult(
                new CharacterProfile(updated, settled.JobProficiency, settled.Equipment),
                settled.WaitSecondsLeft,
                settled.WaitEvent);
        }, cancellationToken);
    }

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
