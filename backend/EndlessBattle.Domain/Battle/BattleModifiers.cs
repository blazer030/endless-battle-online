using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Domain.Battle;

// Level 已依技能書與內容上限整理好；主動技能的發動率取 Skill.LevelAt(Level).Chance
public sealed record EquippedSkill(SkillDefinition Skill, int Level, int Slot);

// 生效中技能對這一回合的修正；全部預設值等於沒有技能
public sealed record BattleModifiers(
    double PhysicalDamage = 1,
    double MagicDamage = 1,
    double PhysicalArmor = 1,
    double MagicArmor = 1,
    double Agility = 1,
    int FlatPhysicalDamage = 0,
    int HitRate = 0,
    double CritChanceBonus = 0,
    int BonusDamage = 0,
    double PhysicalTaken = 1,
    int PhysicalHits = 1,
    int MagicHits = 1,
    double EnemyAgility = 1,
    int StunChance = 0,
    int FlatMagicDamage = 0,
    int FlatPhysicalArmor = 0,
    int FlatMagicArmor = 0,
    int FlatAgility = 0,
    double EnemyPhysicalDamage = 1,
    double EnemyMagicDamage = 1,
    int PhysicalBonusDamage = 0,
    int MagicBonusDamage = 0,
    double Spirit = 1,
    int FlatSpirit = 0,
    double EnemyPhysicalArmor = 1,
    double EnemyMagicArmor = 1,
    double EnemySpirit = 1,
    int EnemyFlatPhysicalDamage = 0,
    int EnemyFlatMagicDamage = 0,
    int EnemyFlatPhysicalArmor = 0,
    int EnemyFlatMagicArmor = 0,
    int EnemyFlatAgility = 0,
    int EnemyFlatSpirit = 0,
    int EnemyHitRate = 0,
    double MagicCritChanceBonus = 0,
    double PhysicalCriticalDamageBonus = 0,
    double MagicCriticalDamageBonus = 0,
    int EscapeBonus = 0,
    double MagicTaken = 1,
    int? AttackElement = null,
    int? DefenseElement = null,
    double ElementAdvantagePercent = 0)
{
    // 倍率為 1 時數值完全不變；護甲可以被減到負的，敏捷、精神減到負數時當 0
    public CombatantState ApplyToCaster(CombatantState caster) => caster with
    {
        PhysicalDamage = caster.PhysicalDamage?.Scale(this.PhysicalDamage).AddToMaximum(FlatPhysicalDamage, caster.Stability),
        MagicDamage = caster.MagicDamage?.Scale(this.MagicDamage).AddToMaximum(FlatMagicDamage, caster.Stability),
        PhysicalArmor = ScaleArmor(caster.PhysicalArmor, this.PhysicalArmor) + FlatPhysicalArmor,
        MagicArmor = ScaleArmor(caster.MagicArmor, this.MagicArmor) + FlatMagicArmor,
        Agility = Math.Max(0, Scale(caster.Agility, this.Agility) + FlatAgility),
        Spirit = Math.Max(0, Scale(caster.Spirit, this.Spirit) + FlatSpirit),
    };

    public CombatantState ApplyToOpponent(CombatantState opponent) => opponent with
    {
        PhysicalDamage = opponent.PhysicalDamage?.Scale(EnemyPhysicalDamage).AddToMaximum(EnemyFlatPhysicalDamage, opponent.Stability),
        MagicDamage = opponent.MagicDamage?.Scale(EnemyMagicDamage).AddToMaximum(EnemyFlatMagicDamage, opponent.Stability),
        PhysicalArmor = ScaleArmor(opponent.PhysicalArmor, EnemyPhysicalArmor) + EnemyFlatPhysicalArmor,
        MagicArmor = ScaleArmor(opponent.MagicArmor, EnemyMagicArmor) + EnemyFlatMagicArmor,
        Agility = Math.Max(0, Scale(opponent.Agility, EnemyAgility) + EnemyFlatAgility),
        Spirit = Math.Max(0, Scale(opponent.Spirit, EnemySpirit) + EnemyFlatSpirit),
    };

    // 施放者受到的物理傷害；原本有傷害時減免後至少 1
    public int PhysicalDamageTaken(int damage) => DamageTaken(AttackKind.Physical, damage);

    // 施放者受到的傷害，依攻擊方式套用減傷；原本有傷害時減免後至少 1
    public int DamageTaken(AttackKind kind, int damage) =>
        damage > 0 ? Math.Max(1, Round(damage * (kind == AttackKind.Physical ? PhysicalTaken : MagicTaken))) : damage;

    // 施放者出手時的攻擊屬性、被攻擊時的防禦屬性（魔劍、魔盾）；沒有轉換時用本身的屬性
    public CombatantState AttackingAs(CombatantState caster) => AttackElement is { } element ? caster with { Element = element } : caster;

    public CombatantState DefendingAs(CombatantState caster) => DefenseElement is { } element ? caster with { Element = element } : caster;

    // 施放者這一下的暴擊率加成與暴擊傷害加成（都是百分點），依攻擊方式
    public double CriticalChanceFor(AttackKind kind) => kind == AttackKind.Physical ? CritChanceBonus : MagicCritChanceBonus;

    public double CriticalDamageFor(AttackKind kind) => kind == AttackKind.Physical ? PhysicalCriticalDamageBonus : MagicCriticalDamageBonus;

    // 這一份的連打下數
    public int HitsOf(AttackKind kind) => kind == AttackKind.Physical ? PhysicalHits : MagicHits;

    // 施放者這一份專屬的追加傷害（不含不分種類的 BonusDamage）
    public int PartBonusDamage(AttackKind kind) => kind == AttackKind.Physical ? PhysicalBonusDamage : MagicBonusDamage;

    internal static int Round(double value) => (int)Math.Round(value, MidpointRounding.AwayFromZero);

    private static int Scale(int value, double multiplier) => Round(value * multiplier);

    private static int ScaleArmor(int armor, double multiplier) => Round(CombatFormulas.ScaleArmor(armor, multiplier));
}
