namespace EndlessBattle.Domain.Characters;

public static class Vitals
{
    // 目前 HP 高於上限時降到上限；上限變高時目前 HP 不跟著補。轉職、穿脫裝備、裝備失效後都要套
    public static Character CapHealthPoints(Character character, int maxHealthPoints) =>
        character.HealthPoints > maxHealthPoints ? character with { HealthPoints = maxHealthPoints } : character;
}
