using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Pets;

// 個性加成已套用；Guard 是這一場的代擋量
public sealed record PetCombatant(string Name, double Attack, double Magic, int Guard, double Activation);

public readonly record struct PetStrikeResult(AttackKind Kind, bool Hit, bool Critical, int Damage);

public static class PetBattle
{
    public const double MaxActivation = 35;

    private const double PersonalityBonus = 1.2;
    private const double DesperateSpiritBonus = 1.5;
    private const double MaxBondScore = 255;
    private const double BondWeight = 10;

    // player／monster 是含裝備的有效能力；怪物精神為 0 時當 1
    public static PetCombatant ToCombatant(Pet pet, CombatantState player, CombatantState monster)
    {
        var attack = pet.Personality == PetPersonality.Aggressive ? pet.Attack * PersonalityBonus : pet.Attack;
        var magic = pet.Personality == PetPersonality.Cold ? pet.Magic * PersonalityBonus : pet.Magic;
        var guard = pet.Personality == PetPersonality.Ironwall ? DerivedStats.RoundLikePhp(pet.Defense * PersonalityBonus) : pet.Defense;

        var monsterSpirit = monster.Spirit == 0 ? 1 : monster.Spirit;
        var activation = Activation(pet, DerivedStats.RoundLikePhp((double)player.Spirit / monsterSpirit));
        return new PetCombatant(pet.Name, attack, magic, guard, activation);
    }

    // 給畫面看的估計值：對精神與玩家相同的怪物（精神比 1）
    public static double EstimatedActivation(Pet pet) => Activation(pet, auRatio: 1);

    private static double Activation(Pet pet, double auRatio)
    {
        var spirit = pet.Personality == PetPersonality.Desperate ? pet.Spirit * DesperateSpiritBonus : pet.Spirit;
        var activation = pet.Intimacy / MaxBondScore * BondWeight + spirit / MaxBondScore * BondWeight + auRatio;
        return Math.Min(MaxActivation, activation);
    }

    // 代擋與出手共用：rand(1,100) < 出擊率
    public static bool Activates(PetCombatant pet, IRandomSource random) => PhpRandom.Between(random, 1, 100) < pet.Activation;

    // 出擊成功後的一擊：方式 rand(1,2) → 命中 rand(1,3) < 3 → 暴擊（比玩家與怪物的敏捷＋精神，暴擊傷害 150%）→
    // 寵物的攻或魔（不擲浮動）用怪物的護甲減傷；不會被魔法抵抗。player／monster 是本回合套用技能修正後的能力
    public static PetStrikeResult Strike(PetCombatant pet, CombatantState player, CombatantState monster, IRandomSource random)
    {
        var kind = PhpRandom.Between(random, 1, 2) == 1 ? AttackKind.Physical : AttackKind.Magic;
        if (PhpRandom.Between(random, 1, 3) == 3)
        {
            return new PetStrikeResult(kind, Hit: false, Critical: false, Damage: 0);
        }

        var criticalChance = CombatFormulas.CriticalChance(player.Agility + player.Spirit, monster.Agility + monster.Spirit, skillPoints: 0);
        var critical = CombatFormulas.Roll(criticalChance, random);
        var (attack, armor) = kind == AttackKind.Physical ? (pet.Attack, monster.PhysicalArmor) : (pet.Magic, monster.MagicArmor);
        var beforeArmor = DerivedStats.RoundLikePhp(attack * (critical ? CombatFormulas.PhysicalCriticalDamage / 100.0 : 1));
        return new PetStrikeResult(kind, Hit: true, critical, CombatFormulas.Mitigate(beforeArmor, armor, armorPenetration: 0));
    }
}
