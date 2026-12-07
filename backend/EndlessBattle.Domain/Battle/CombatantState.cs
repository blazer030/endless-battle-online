using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Battle;

// 戰鬥中一方的狀態；Strength／Intelligence 是有效值（裸點 + 裝備），供戰神之怒與治癒計算
public sealed record CombatantState(
    int HealthPoints,
    int MaxHealthPoints,
    int ManaPoints,
    int MaxManaPoints,
    int PhysicalDamage,
    int MagicDamage,
    int PhysicalArmor,
    int MagicArmor,
    int Agility,
    int Spirit,
    int Element,
    int Strength,
    int Intelligence,
    int Level = 0)
{
    // 怪物每場都從滿 HP／SP 開始
    public static CombatantState From(MonsterDefinition monster) => new(
        HealthPoints: monster.HealthPoints,
        MaxHealthPoints: monster.HealthPoints,
        ManaPoints: monster.ManaPoints,
        MaxManaPoints: monster.ManaPoints,
        PhysicalDamage: monster.Attack,
        MagicDamage: monster.MagicAttack,
        PhysicalArmor: monster.Defense,
        MagicArmor: monster.MagicDefense,
        Agility: monster.Agility,
        Spirit: monster.Spirit,
        Element: monster.Element,
        Strength: monster.Strength,
        Intelligence: monster.Intelligence,
        Level: monster.Level);
}
