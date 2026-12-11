namespace EndlessBattle.Domain.Battle;

// 一下造成的傷害類型，決定過哪一種防禦（規格 skill-strikes「Defense follows the damage type」）；真實不過護甲、魔法抵抗與減傷
public enum DamageType
{
    Physical,
    Magic,
    True,
}
