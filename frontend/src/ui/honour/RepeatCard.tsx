import type { CSSProperties } from "react"
import type { HonourExchange } from "../../game/honour"
import { exchangeRow, repeatSubtitle } from "../../game/honourTalk"
import { ExchangeCountFlashMilliseconds } from "../../motion/timings"
import { CardBlock } from "../kit/CardBlock"
import { CardHeading } from "../kit/CardHeading"
import { PictureFrame } from "../kit/PictureFrame"
import { MedalCosts } from "./MedalCosts"
import { RewardPicture } from "./RewardPicture"
import "./RepeatCard.css"

type Props = { exchange: HonourExchange; times: number }

// 換到道具的卡片；次數換了就重建，圖與累計每次都重播
export const RepeatCard = ({ exchange, times }: Props) => (
  <>
    <CardHeading
      picture={
        <span key={times} className="kit-hop flex-none">
          <PictureFrame>
            <RewardPicture {...exchange} />
          </PictureFrame>
        </span>
      }
      title={exchange.rewardName}
      subtitle={
        <span
          key={times}
          className="repeat-count tabular-nums"
          style={{ "--flash": `${ExchangeCountFlashMilliseconds}ms` } as CSSProperties}
        >
          {repeatSubtitle(exchange, times)}
        </span>
      }
    />
    <CardBlock>
      <MedalCosts cost={exchangeRow(exchange).cost} />
    </CardBlock>
  </>
)
