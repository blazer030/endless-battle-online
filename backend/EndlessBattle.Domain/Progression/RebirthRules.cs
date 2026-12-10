using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.Progression;

public sealed record RebirthTier(int Level, int Percent);

// 轉生預覽與執行共用的六項：順序固定（四項能力、基礎 HP 上限、基礎 SP 上限）
public enum RebirthAbility
{
    Strength,
    Intelligence,
    Agility,
    Spirit,
    MaxHealthPoints,
    MaxManaPoints,
}

// Current：角色本身的值（不含裝備、住宿、密藥、職業補正）；After：現在轉生會得到的值
public sealed record RebirthAbilityValue(RebirthAbility Ability, int Current, int Growth, int Retained, int After);

public sealed record RebirthPreview(int Level, bool Available, int RetainPercent, IReadOnlyList<RebirthAbilityValue> Abilities);

// 轉生的門檻與保留比例（規格 rebirth）：Lv 100 起可轉；比例取已達到的最高一級，不內插
public static class RebirthRules
{
    public const int RequiredLevel = 100;

    public static readonly IReadOnlyList<RebirthTier> Tiers = [new(100, 5), new(300, 10), new(500, 20)];

    public static bool Available(int level) => level >= RequiredLevel;

    public static int RetainPercent(int level) =>
        Tiers.LastOrDefault(tier => level >= tier.Level)?.Percent ?? 0;

    // 成長 × 比例 ÷ 100 無條件進位，只用整數算
    public static int Retained(int growth, int percent) => (int)(((long)growth * percent + 99) / 100);

    // 預覽與執行共用：每項＝現在 − 本輪成長 ＋ 保留量；未達時比例與保留量都是 0
    public static RebirthPreview Preview(Character character)
    {
        var percent = RetainPercent(character.Level);
        var growth = character.RoundGrowth;
        RebirthAbilityValue Value(RebirthAbility ability, int current, int grown)
        {
            var retained = Retained(grown, percent);
            return new RebirthAbilityValue(ability, current, grown, retained, current - grown + retained);
        }

        return new RebirthPreview(
            character.Level,
            Available(character.Level),
            percent,
            [
                Value(RebirthAbility.Strength, character.Base.Strength, growth.Stats.Strength),
                Value(RebirthAbility.Intelligence, character.Base.Intelligence, growth.Stats.Intelligence),
                Value(RebirthAbility.Agility, character.Base.Agility, growth.Stats.Agility),
                Value(RebirthAbility.Spirit, character.Base.Spirit, growth.Stats.Spirit),
                Value(RebirthAbility.MaxHealthPoints, character.BaseMaxHealthPoints, growth.MaxHealthPoints),
                Value(RebirthAbility.MaxManaPoints, character.BaseMaxManaPoints, growth.MaxManaPoints),
            ]);
    }
}
