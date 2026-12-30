using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Pets;

namespace EndlessBattle.Application.Pets;

// Abilities 是物種在寵物等級乘親密度比例與加成的戰鬥員狀態；物種已從內容檔移除時沒有能力、登場率 0、稀有度以 Common 計。
// Bonuses 是四項加成的總點數（果實＋個性），果實點數在 Pet.FruitPoints
public sealed record PetView(
    Pet Pet,
    int Age,
    DateTimeOffset NextFeedAt,
    CombatantState? Abilities,
    double ActivationPercent,
    int ExperienceToNextLevel,
    int AbsorbWorth,
    PetBonusPoints Bonuses,
    MonsterRarity Rarity);

public sealed record PetOverview(IReadOnlyList<PetView> Pets, int MaxPets, IReadOnlyList<PetFood> Foods);

// 每個寫入型用例一筆交易：讀取與驗證 → 角色版本鎖（餵食時一併扣錢）→ 寫寵物；
// 不存在或別的角色的寵物一律 PET_UNKNOWN
public sealed class PetService(
    ICharacterRepository characters,
    IPetRepository pets,
    IEquipmentRepository equipment,
    IJobProficiencyRepository proficiencies,
    IGameContent content,
    IClock clock,
    IRandomSourceFactory randomFactory,
    IUnitOfWork unitOfWork)
{
    public async Task<PetOverview> GetAsync(long accountId, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        return await OverviewAsync(character, cancellationToken);
    }

    // 同時只攜帶一隻：原本攜帶的放回獸欄
    public Task<PetOverview> CarryAsync(long accountId, long petId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var owned = await pets.ListAsync(character.Id, cancellationToken);
            FindPet(owned, petId);
            await characters.UpdateAsync(character, cancellationToken);
            foreach (var pet in PetRules.Carry(owned, petId).Except(owned))
            {
                await pets.UpdateAsync(character.Id, pet, cancellationToken);
            }

            return await OverviewAsync(character, cancellationToken);
        }, cancellationToken);

    public Task<PetOverview> SetLockedAsync(long accountId, long petId, bool locked, CancellationToken cancellationToken) =>
        WriteAsync(accountId, petId, pet => pet with { Locked = locked }, cancellationToken);

    public Task<PetOverview> StoreAsync(long accountId, long petId, CancellationToken cancellationToken) =>
        WriteAsync(accountId, petId, pet => pet with { Carried = false }, cancellationToken);

    public Task<PetOverview> RenameAsync(long accountId, long petId, string? name, CancellationToken cancellationToken) =>
        WriteAsync(accountId, petId, pet =>
        {
            var reasons = PetRules.CanRename(name);
            if (name is null || reasons.Count > 0)
            {
                throw new InputValidationException("名字必須是 1～12 個字", reasons);
            }

            return pet with { Name = name.Trim() };
        }, cancellationToken);

    public Task<PetOverview> ReleaseAsync(long accountId, long petId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var pet = FindPet(await pets.ListAsync(character.Id, cancellationToken), petId);
            Check(PetRules.CanRelease(pet), "無法放生寵物");
            await characters.UpdateAsync(character, cancellationToken);
            await pets.RemoveAsync(character.Id, petId, cancellationToken);
            return await OverviewAsync(character, cancellationToken);
        }, cancellationToken);

    public Task<PetOverview> FeedAsync(long accountId, long petId, string foodId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var pet = FindPet(await pets.ListAsync(character.Id, cancellationToken), petId);
            var food = PetCare.Foods.FirstOrDefault(food => food.Id == foodId)
                ?? throw new InputValidationException("沒有這種食物", [ErrorCodes.FoodUnknown]);
            var now = clock.UtcNow;
            Check(PetCare.CanFeed(pet, food, character.Money, now), "無法餵食");

            var fed = PetCare.Feed(pet, food, now, randomFactory.Create());
            await characters.UpdateAsync(character with { Money = character.Money - food.Cost }, cancellationToken);
            await pets.UpdateAsync(character.Id, fed, cancellationToken);
            return await OverviewAsync(character, cancellationToken);
        }, cancellationToken);

    // 餵寵物：同一次儲存裡刪掉全部被餵掉的、寫回吃的那隻；不花錢、不看飽腹
    public Task<PetOverview> AbsorbAsync(
        long accountId, long petId, IReadOnlyCollection<long> absorbedPetIds, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var owned = await pets.ListAsync(character.Id, cancellationToken);
            Check(PetGrowth.CanAbsorb(owned, petId, absorbedPetIds), "無法餵寵物");

            var after = PetGrowth.Absorb(owned, petId, absorbedPetIds, pet => RarityOf(FindSpecies(pet)));
            await characters.UpdateAsync(character, cancellationToken);
            await pets.RemoveManyAsync(character.Id, absorbedPetIds, cancellationToken);
            await pets.UpdateAsync(character.Id, after.Single(pet => pet.Id == petId), cancellationToken);
            return await OverviewAsync(character, cancellationToken);
        }, cancellationToken);

    private Task<PetOverview> WriteAsync(long accountId, long petId, Func<Pet, Pet> change, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var changed = change(FindPet(await pets.ListAsync(character.Id, cancellationToken), petId));
            await characters.UpdateAsync(character, cancellationToken);
            await pets.UpdateAsync(character.Id, changed, cancellationToken);
            return await OverviewAsync(character, cancellationToken);
        }, cancellationToken);

    // 登場率以主人目前的能力（含裝備與已達到的等級獎勵）算，與冒險開戰時相同
    private async Task<PetOverview> OverviewAsync(Character character, CancellationToken cancellationToken)
    {
        var now = clock.UtcNow;
        var job = content.GetJob(character.JobId);
        var levelBonuses = await proficiencies.LoadLevelBonusesAsync(character.Id, content, cancellationToken);
        var bonus = EquipmentBonusCalculator.Sum(character, job, levelBonuses, await equipment.GetAsync(character.Id, cancellationToken), content.FindItem);
        var hero = CombatBridge.ToCombatant(character, job, levelBonuses, bonus);
        var views = (await pets.ListAsync(character.Id, cancellationToken))
            .Select(pet =>
            {
                var species = FindSpecies(pet);
                var carried = species is null ? null : new CarriedPet(pet, species);
                return new PetView(
                    pet,
                    PetCare.Age(pet, now),
                    PetCare.NextFeedAt(pet),
                    carried?.State(),
                    carried?.EntryPercent(hero) ?? 0,
                    PetGrowth.ExperienceToNextLevel(pet.Level),
                    PetGrowth.Worth(pet, RarityOf(species)),
                    PetBonuses.Total(pet),
                    RarityOf(species));
            })
            .ToList();
        return new PetOverview(views, PetRules.MaxPets, PetCare.Foods);
    }

    private MonsterDefinition? FindSpecies(Pet pet) => content.AllMonsters.FirstOrDefault(monster => monster.Id == pet.MonsterId);

    private static MonsterRarity RarityOf(MonsterDefinition? species) => species?.Rarity ?? MonsterRarity.Common;

    private static Pet FindPet(IReadOnlyList<Pet> owned, long petId) =>
        owned.FirstOrDefault(pet => pet.Id == petId) ?? throw new InputValidationException("沒有這隻寵物", [ErrorCodes.PetUnknown]);

    private static void Check(IReadOnlyList<string> reasons, string message)
    {
        if (reasons.Count > 0)
        {
            throw new InputValidationException(message, reasons);
        }
    }

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
