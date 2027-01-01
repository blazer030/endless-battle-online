using System.Text.RegularExpressions;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.World;

public sealed record InfoMonstersView(IReadOnlyList<AreaDefinition> Areas, IReadOnlyList<InfoPlaceView> Places, IReadOnlyList<InfoMonsterView> Monsters);

// Denominator 是掉落機率的分母，1 表示一定掉
public sealed record InfoDropView(DropEntry Drop, string ItemName, int Denominator);

public sealed record InfoPlaceView(PlaceDefinition Place, IReadOnlyList<InfoStarLevelsView> Stars, IReadOnlyList<InfoDropView> Drops);

public sealed record InfoStarLevelsView(int Stars, int MinimumLevel, int MaximumLevel);

// SubPlaces 是遇得到的分區名稱；整個地點都遇得到時是空的
public sealed record InfoMonsterView(
    MonsterDefinition Monster, int PlaceId, IReadOnlyList<string> SubPlaces, IReadOnlyList<InfoMonsterStarView> Stars);

// 一個星數下的怪物：Minimum、Maximum 是等級範圍兩端的樣子，Skills 用最低等級的技能等級，Drops 是這一星的掉落
public sealed record InfoMonsterStarView(
    InfoStarLevelsView Levels, InfoMonsterAtLevelView Minimum, InfoMonsterAtLevelView Maximum, IReadOnlyList<InfoMonsterSkillView> Skills, IReadOnlyList<InfoDropView> Drops);

// Monster 是放大到該等級的能力；Experience 含大區與星數的倍率
public sealed record InfoMonsterAtLevelView(MonsterDefinition Monster, long Experience, long Money);

// Rate 是這隻怪物的發動率；Rows 與登入後的技能頁同一份
public sealed record InfoMonsterSkillView(string Id, string Name, int Rate, int Level, IReadOnlyList<SkillDetailRow> Rows);

// 資訊頁怪物分頁的全部資料，不用登入；數字都照遊戲遇到時的規則（Domain）算好
public sealed partial class InfoMonsterService(IGameContent content)
{
    public InfoMonstersView GetAll()
    {
        var places = InfoWorld.PublicPlaces(content);
        return new(
            InfoWorld.PublicAreas(content),
            [.. places.Select(entry => ToView(entry.Area, entry.Place))],
            [.. places.SelectMany(entry => MonstersOf(entry.Area, entry.Place)).DistinctBy(monster => monster.Monster.Id)]);
    }

    private InfoPlaceView ToView(AreaDefinition area, PlaceDefinition place) =>
        new(place, [.. area.Stars.Select((star, index) => Levels(index + 1, star, place.Recommended.Minimum, place.Recommended.Maximum))], [.. place.Drops.Select(ToView)]);

    // 同地點照 id 的數字；id 沒有數字的照內容順序排在後面
    private IEnumerable<InfoMonsterView> MonstersOf(AreaDefinition area, PlaceDefinition place) =>
        InfoWorld.EncountersIn(content, place)
            .GroupBy(encounter => encounter.Monster.Id)
            .OrderBy(rows => int.TryParse(TrailingNumber().Match(rows.Key).Value, out var number) ? number : int.MaxValue)
            .Select(rows => ToView(area, place, rows.First().Monster, [.. rows.Select(encounter => encounter.Row)]));

    private InfoMonsterView ToView(AreaDefinition area, PlaceDefinition place, MonsterDefinition monster, IReadOnlyList<EncounterRow> rows) => new(
        monster,
        place.Id,
        SubPlacesOf(place, rows),
        [.. StarLevels(area, rows).Select(levels => ToView(monster, levels, PlaceConditions.Of(area, place, levels.Stars)))]);

    // 只有遇得到的星數，等級範圍也只算那個星數遇得到的列
    private static IEnumerable<InfoStarLevelsView> StarLevels(AreaDefinition area, IReadOnlyList<EncounterRow> rows) =>
        area.Stars
            .Select((star, index) => (Star: star, Number: index + 1, Met: rows.Where(row => row.MinimumStars <= index + 1).ToList()))
            .Where(entry => entry.Met.Count > 0)
            .Select(entry => Levels(entry.Number, entry.Star, entry.Met.Min(row => row.MinimumLevel), entry.Met.Max(row => row.MaximumLevel)));

    private InfoMonsterStarView ToView(MonsterDefinition monster, InfoStarLevelsView levels, PlaceConditions conditions)
    {
        InfoMonsterAtLevelView AtLevel(int level) =>
            new(monster.AtLevel(level), RewardFormulas.Experience(monster, level, conditions.ExperienceMultiplier), RewardFormulas.Money(monster, level));
        var minimum = AtLevel(levels.MinimumLevel);
        return new(levels, minimum, AtLevel(levels.MaximumLevel), [.. minimum.Monster.Skills.Select(ToView)], [.. monster.DropsAtStar(levels.Stars).Select(ToView)]);
    }

    // 怪物身上的技能已換成自己的發動率；數值列要跟技能頁一樣，從內容的技能取
    private InfoMonsterSkillView ToView(EquippedSkill equipped)
    {
        var skill = content.GetSkill(equipped.Skill.Id);
        return new(
            skill.Id,
            skill.Name,
            equipped.Skill.LevelAt(equipped.Level).Conditions.Single(condition => condition.Kind == SkillConditionKind.Chance).Percent,
            equipped.Level,
            SkillSummary.RowsOf(skill.LevelAt(equipped.Level), skill.Role, skill.Timing));
    }

    private static IReadOnlyList<string> SubPlacesOf(PlaceDefinition place, IReadOnlyList<EncounterRow> rows)
    {
        var met = place.SubPlaces.Where(subPlace => rows.Any(row => row.SubPlace is null || row.SubPlace == subPlace.Index)).ToList();
        return met.Count == place.SubPlaces.Count ? [] : [.. met.Select(subPlace => subPlace.Name)];
    }

    private InfoDropView ToView(DropEntry drop) => new(drop, content.GetItem(drop.ItemId).Name, InfoWorld.DenominatorOf(drop));

    private static InfoStarLevelsView Levels(int number, AreaStar star, int minimum, int maximum) =>
        new(number, minimum + star.LevelBonus, maximum + star.LevelBonus);

    [GeneratedRegex("[0-9]+$")]
    private static partial Regex TrailingNumber();
}
