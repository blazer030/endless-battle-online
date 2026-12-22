using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.World;

// Keys 是背包裡這個地區的鑰匙總數；
// Monsters 是整個地點會遇到的怪物（沒有小地區的地點就看這一份）
public sealed record WorldPlaceView(
    int Id,
    string Name,
    IReadOnlyList<WorldSubPlaceView> SubPlaces,
    LevelRange Recommended,
    bool Restricted,
    bool Current,
    Recommendation Recommendation,
    int Keys,
    IReadOnlyList<PlaceMonster> Monsters);

public sealed record WorldSubPlaceView(int Index, string Name, IReadOnlyList<PlaceMonster> Monsters);

public sealed record WorldAreaView(string Id, string Name, IReadOnlyList<WorldPlaceView> Places);

// 移動不改變等待：WaitSecondsLeft 是到下一場可以開始的秒數；WaitEvent 是移動那次結算以間隔或住宿收尾時的那個事件
public sealed record MoveResult(CharacterProfile Profile, double WaitSecondsLeft, BattleEvent? WaitEvent);

public sealed class WorldService(
    ICharacterRepository characters,
    IInventoryRepository inventory,
    IEquipmentRepository equipment,
    IGameContent content,
    IUnitOfWork unitOfWork,
    AdventureService adventure)
{
    public async Task<IReadOnlyList<WorldAreaView>> GetAsync(long accountId, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        var bag = (await BagReader.LoadAsync(inventory, equipment, character.Id, cancellationToken)).Bag;
        var keyItems = KeyItems();
        return content.AllAreas.Select(area => new WorldAreaView(
            area.Id,
            area.Name,
            area.PlaceIds.Select(content.GetPlace).Select(place => new WorldPlaceView(
                place.Id,
                place.Name,
                place.SubPlaces
                    .Select(subPlace => new WorldSubPlaceView(subPlace.Index, subPlace.Name, PlaceMonsters.For(content.EncountersOf(place.Id), place.Id, subPlace.Index)))
                    .ToList(),
                place.Recommended,
                place.Restricted,
                place.Id == character.PlaceId,
                PlaceRecommendation.For(place, character.Level),
                bag.Where(entry => keyItems.GetValueOrDefault(entry.ItemId)?.Key?.PlaceId == place.Id).Sum(entry => entry.Quantity),
                PlaceMonsters.For(content.EncountersOf(place.Id), place.Id, subPlace: null))).ToList())).ToList();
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

        var settled = await adventure.SettleAsync(accountId, cancellationToken);
        return await unitOfWork.RunAsync(async cancellationToken =>
        {
            var updated = await characters.UpdateAsync(settled.Character with { PlaceId = placeId, SubPlace = subPlace }, cancellationToken);
            return new MoveResult(
                new CharacterProfile(updated, settled.JobProficiency, settled.Equipment),
                settled.WaitSecondsLeft,
                settled.WaitEvent);
        }, cancellationToken);
    }

    private Dictionary<string, ItemDefinition> KeyItems() =>
        content.AllItems.Where(item => item.Key is not null).ToDictionary(item => item.Id);

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
