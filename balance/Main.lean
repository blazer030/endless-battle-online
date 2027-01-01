import Balance

/-!
`lake exe matchups [內容資料夾]`：印出各職業在各地點的普通攻擊對照表（Markdown），裸裝與商店裝備各一份。
-/

open Balance

/-- 四捨五入到小數一位。 -/
def oneDecimal (value : Rat) : String :=
  let tenths := roundAwayFromZero (value * 10)
  s!"{tenths / 10}.{tenths % 10}"

/-- 一列一個地點、一欄一個職業。 -/
def table {α : Type} (title : String) (jobs : List Job) (cells : List (Place × List α))
    (cell : α → String) : String :=
  let line (values : List String) := "| " ++ " | ".intercalate values ++ " |"
  let header := line ("地點（等級）" :: jobs.map (·.name))
  let rule := line ("---" :: jobs.map fun _ => "---:")
  let rows := cells.map fun (place, values) =>
    line (s!"{place.name}（{place.recommendedLevel}）" :: values.map cell)
  "\n".intercalate (s!"### {title}\n" :: header :: rule :: rows) ++ "\n"

def printMatchups (jobs : List Job) (cells : List (Place × List (List Matchup))) : IO Unit := do
  IO.println <| table "打倒怪物要幾下" jobs cells fun matchups =>
    oneDecimal (averageOfCommon (·.strikesToKill) matchups)
  IO.println <| table "能撐幾下" jobs cells fun matchups =>
    oneDecimal (averageOfCommon (·.strikesSurvived) matchups)
  IO.println <| table "打得贏幾種怪（40 回合內先打倒對方）" jobs cells fun matchups =>
    s!"{(matchups.filter (·.favorable)).length}/{matchups.length}"

/-- 一個職業在一個地點的結果。 -/
structure Cell where
  outfit : List Equipment
  bare : List Matchup
  equipped : List Matchup

def cellAt (content : Content) (place : Place) (money : Rat) (job : Job) : Cell :=
  let outfit := content.outfitAt place money job
  { outfit, bare := content.matchupsAt place job [], equipped := content.matchupsAt place job outfit }

def main (arguments : List String) : IO Unit := do
  let content ← Content.load (arguments.head?.getD "../backend/content")
  let jobs := content.jobs
  let arrivals := moneyOnArrival content.places
  -- 每個地點、職業各自平行計算
  let tasks := arrivals.map fun (place, money) =>
    (place, jobs.map fun job => Task.spawn fun _ => cellAt content place money job)
  let cells := tasks.map fun (place, row) => (place, row.map Task.get)
  IO.println "只算普通攻擊：沒有技能、藥水、寵物，怪物也不用技能。「幾下」是這個地點常見怪的平均，不含稀有怪；「打得贏幾種怪」兩種都算。\n"
  IO.println "## 裸裝\n"
  printMatchups jobs (cells.map fun (place, row) => (place, row.map Cell.bare))
  IO.println "## 商店裝備\n"
  IO.println "預算是一路練到這裡打怪賺到的錢，武器最多花一半、四件防具各八分之一；不含精鍊與魔石。\n"
  for (place, money) in arrivals do
    IO.println s!"- {place.name}（{place.recommendedLevel}）：{money.floor}"
  IO.println ""
  printMatchups jobs (cells.map fun (place, row) => (place, row.map Cell.equipped))
  IO.println <| table "武器" jobs cells fun cell =>
    ((cell.outfit.find? (·.slot = .weapon)).map Equipment.name).getD "無"
