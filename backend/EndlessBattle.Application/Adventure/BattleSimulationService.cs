using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Items;
using EndlessBattle.Application.Pets;
using EndlessBattle.Application.Rest;
using EndlessBattle.Application.Skills;
using EndlessBattle.Application.World;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Rest;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.Adventure;

// 一場模擬戰鬥。Events 從遭遇事件開始，Snapshots 和它一一對應；遭遇事件之後的樣子就是 Entry
public sealed record BattleSimulation(
    int PlaceId,
    int? SubPlace,
    int Stars,
    string PlayerName,
    MetMonster Met,
    AdventureFight Fight,
    IReadOnlyList<BattleEvent> Events,
    BattleSnapshot Entry,
    IReadOnlyList<BattleSnapshot> Snapshots);

// 模擬戰鬥（規格 battle-simulation）：和冒險開打的一場同一套規則，但主角的 HP、SP 從滿的開始，只讀、什麼都不存
public sealed class BattleSimulationService(
    ICharacterRepository characters,
    IJobProficiencyRepository proficiencies,
    ISkillBookRepository skillBook,
    ISkillLoadoutRepository loadout,
    IInventoryRepository inventory,
    IEquipmentRepository equipment,
    IPetRepository pets,
    IBuffRepository buffs,
    ILodgingRepository lodgings,
    IAreaStarsRepository areaStars,
    IGameContent content,
    IClock clock,
    IRandomSourceFactory randomFactory)
{
    public async Task<BattleSimulation> SimulateAsync(long accountId, int placeId, int? subPlace, string monsterId, CancellationToken cancellationToken)
    {
        var character = await characters.FindByAccountAsync(accountId, cancellationToken)
            ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
        var place = content.AllPlaces.FirstOrDefault(candidate => candidate.Id == placeId);
        if (place is null || (place.HasSubPlaces ? place.SubPlaces.All(candidate => candidate.Index != subPlace) : subPlace is not null))
        {
            throw EncounterNotFound();
        }

        var area = content.GetArea(place.AreaId);
        var stars = AreaStars.Of(area, await areaStars.ListAsync(character.Id, cancellationToken)).Selected;
        var random = randomFactory.Create();
        var met = MonsterPool.Meet(content.EncountersOf(placeId), placeId, subPlace, monsterId, random, stars, area.Stars[stars - 1].LevelBonus) ?? throw EncounterNotFound();

        var equipped = await equipment.GetAsync(character.Id, cancellationToken);
        var proficiency = await proficiencies.ListAsync(character.Id, cancellationToken);
        var jobProficiency = proficiency.FirstOrDefault(entry => entry.JobId == character.JobId)?.Proficiency ?? 0;
        var skillsAt = await EquippedSkills.LoadAtAsync(
            loadout, skillBook, content, character, proficiency, MasterySkill.Mastered(proficiency, content.GetJob), equipped, cancellationToken);
        var carriedPet = (await pets.ListAsync(character.Id, cancellationToken)).FirstOrDefault(pet => pet.Carried);
        // 物種已從內容移除時當作沒帶寵物
        var species = carriedPet is null ? null : content.AllMonsters.FirstOrDefault(monster => monster.Id == carriedPet.MonsterId);
        var carried = carriedPet is null || species is null ? null : new CarriedPet(carriedPet, species);
        var now = clock.UtcNow;
        var definition = met.Monster.AtLevel(met.Level);
        var fight = AdventureFight.Run(
            character,
            content.GetJob(character.JobId),
            ReachedLevelBonuses.Of(proficiency, content.GetJob),
            EquipmentBonusLoader.BonusAt(proficiency, equipped, content)(character, jobProficiency),
            skillsAt(character, jobProficiency),
            BagPotions.Of(character.Settings, BagReader.BagOf(await inventory.ListAsync(character.Id, cancellationToken), equipped), content),
            carried,
            await buffs.ListAsync(character.Id, cancellationToken),
            Inn.ToBuffs(await lodgings.ListEndingAfterAsync(character.Id, now, cancellationToken), content.Inn),
            now,
            definition,
            met.Level,
            random,
            simulated: true);
        var snapshots = fight.Outcome.Snapshots!;
        return new BattleSimulation(
            placeId, subPlace, stars, character.Name, met, fight,
            [fight.EncounterAt(0, definition, met.Level, carried), .. fight.Outcome.Events], snapshots.Entry, [snapshots.Entry, .. snapshots.AfterEvents]);
    }

    private static NotFoundException EncounterNotFound() => new("這個地點遇不到這隻怪物", ErrorCodes.EncounterNotFound);
}
