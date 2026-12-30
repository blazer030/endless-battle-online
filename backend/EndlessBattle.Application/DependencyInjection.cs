using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Application.Accounts;
using EndlessBattle.Application.Admin;
using EndlessBattle.Application.Balance;
using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Economy;
using EndlessBattle.Application.Forge;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Jobs;
using EndlessBattle.Application.Honour;
using EndlessBattle.Application.Mercenaries;
using EndlessBattle.Application.Missions;
using EndlessBattle.Application.Pets;
using EndlessBattle.Application.Rebirth;
using EndlessBattle.Application.Rest;
using EndlessBattle.Application.Skills;
using EndlessBattle.Application.World;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<AccountService>();
        services.AddScoped<ContentAdminService>();
        services.AddScoped<ContentRecordService<MonsterRecord>>();
        services.AddScoped<ContentRecordService<ItemRecord>>();
        services.AddScoped<ContentRecordService<JobRecord>>();
        services.AddScoped<ContentRecordService<AreaRecord>>();
        services.AddScoped<ContentRecordService<PlaceRecord>>();
        services.AddScoped<ContentRecordService<SkillRecord>>();
        services.AddScoped<ContentRecordService<EncounterRecord>>();
        services.AddScoped<IContentRecordCheck<SkillRecord>, SkillJobCheck>();
        services.AddScoped<IContentRecordCheck<SkillRecord>, SkillStrikeCheck>();
        services.AddScoped<IContentRecordCheck<SkillRecord>, SkillPartsCheck>();
        services.AddScoped<IContentRecordCheck<JobRecord>, JobDamageCheck>();
        services.AddScoped<IContentRecordCheck<JobRecord>, JobBonusCheck>();
        services.AddScoped<IContentRecordCheck<JobRecord>, JobCombatWeightsCheck>();
        services.AddScoped<IContentRecordCheck<JobRecord>, JobProficiencyCheck>();
        services.AddScoped<IContentRecordCheck<JobRecord>, JobMasterySkillCheck>();
        services.AddScoped<ContentRecordService<MissionSummaryRecord>>();
        services.AddScoped<IContentRecordCheck<MonsterRecord>, MonsterSkillCheck>();
        services.AddScoped<IContentRecordCheck<MonsterRecord>, MonsterRatingCheck>();
        services.AddScoped<IContentRecordCheck<MonsterRecord>, MonsterExperienceCheck>();
        services.AddScoped<IContentRecordCheck<MonsterRecord>, MonsterDecimalCheck>();
        services.AddScoped<IContentRecordCheck<MonsterRecord>, MonsterHatchCheck>();
        services.AddScoped<IContentRecordCheck<MonsterRecord>, MonsterDropLevelCheck>();
        services.AddScoped<IContentRecordCheck<PlaceRecord>, PlaceDropLevelCheck>();
        services.AddScoped<IContentRecordCheck<AreaRecord>, AreaStarsCheck>();
        services.AddScoped<IContentRecordCheck<EncounterRecord>, EncounterStarsCheck>();
        services.AddScoped<IContentRecordCheck<ItemRecord>, ItemRatingCheck>();
        services.AddScoped<IContentRecordCheck<ItemRecord>, ItemEggPlaceCheck>();
        services.AddScoped<IContentRecordCheck<ItemRecord>, ItemStoneKindCheck>();
        services.AddSingleton<IBalanceReportBuilder, BalanceReportService>();
        services.AddSingleton<JobAbilitiesService>();
        services.AddScoped<ContentReportService>();
        services.AddScoped<ContentJobAbilitiesService>();
        services.AddScoped<CharacterService>();
        services.AddScoped<AdventureService>();
        services.AddScoped<BattleSimulationService>();
        services.AddScoped<PotionListService>();
        services.AddScoped<SkillService>();
        services.AddScoped<JobService>();
        services.AddScoped<RebirthService>();
        services.AddScoped<PublicJobService>();
        services.AddScoped<InfoJobService>();
        services.AddScoped<InfoMonsterService>();
        services.AddScoped<InfoItemService>();
        services.AddScoped<InfoGuideService>();
        services.AddScoped<WorldService>();
        services.AddScoped<CurrentAreaStarsReader>();
        services.AddScoped<LevelUpProficiencyService>();
        services.AddScoped<InventoryService>();
        services.AddScoped<ShopService>();
        services.AddScoped<ForgeService>();
        services.AddScoped<ItemSourceReader>();
        services.AddScoped<ForgeListService>();
        services.AddScoped<ActiveMissionsReader>();
        services.AddScoped<MissionService>();
        services.AddScoped<PetService>();
        services.AddScoped<MercenaryService>();
        services.AddScoped<HonourService>();
        services.AddScoped<InnService>();
        return services;
    }
}
