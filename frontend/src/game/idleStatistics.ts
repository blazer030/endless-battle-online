import { skillOpponent, type BattleEvent } from "./battleEvents"

export type IdleRates = {
  readonly damagePerRound: number
  readonly experiencePerHour: number
  readonly moneyPerHour: number
  readonly winRate: number
}

type Fight = {
  startedAt: number
  rounds: number
  damage: number
  won: boolean
  experience: number
  money: number
}

// 線上遭遇收尾時才併入累計，不保留已播出的事件。
export class IdleStatistics {
  private fight: Fight | null = null
  private fights = 0
  private wins = 0
  private rounds = 0
  private damage = 0
  private combatSeconds = 0
  private waitSeconds = 0
  private experience = 0
  private money = 0

  discardEncounter() {
    this.fight = null
  }

  record(event: BattleEvent) {
    if (event.type === "encounter") {
      this.fight = {
        startedAt: event.atSeconds,
        rounds: 0,
        damage: 0,
        won: false,
        experience: 0,
        money: 0,
      }
      return
    }
    const fight = this.fight
    if (event.type === "interval" || event.type === "rest") {
      if (fight !== null) {
        this.fights++
        if (fight.won) this.wins++
        this.rounds += fight.rounds
        this.damage += fight.damage
        this.experience += fight.experience
        this.money += fight.money
        this.combatSeconds += event.atSeconds - fight.startedAt
        this.fight = null
      }
      // 單獨住宿與 NPC 間隔從第 0 秒開始。中途歸零的那一場連結尾等待也略過。
      if (fight !== null || event.atSeconds === 0) this.waitSeconds += event.waitSeconds
      return
    }
    if (fight === null) return

    switch (event.type) {
      // 開打就算一回合，怪中途倒下也一樣
      case "round":
        fight.rounds++
        break
      // damage 是這一下的完整傷害，超過怪物剩餘 HP 的部分、倒下後剩下的幾下都算
      case "attack":
        if (event.target === "Monster") fight.damage += event.damage
        break
      case "skill":
        if (event.opponentHealthPointsAfter !== null && skillOpponent(event) === "Monster") {
          fight.damage += event.damage
        }
        break
      case "defeat":
        fight.won = event.loser === "Monster"
        break
      case "reward":
        fight.experience += event.experience
        fight.money += event.money
        break
    }
  }

  get rates(): IdleRates | null {
    if (this.fights === 0) return null
    const seconds = this.combatSeconds + this.waitSeconds
    return {
      damagePerRound: this.rounds > 0 ? this.damage / this.rounds : 0,
      experiencePerHour: seconds > 0 ? (this.experience * 3600) / seconds : 0,
      moneyPerHour: seconds > 0 ? (this.money * 3600) / seconds : 0,
      winRate: this.wins / this.fights,
    }
  }
}
