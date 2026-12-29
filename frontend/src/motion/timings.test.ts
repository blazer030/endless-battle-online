import { expect, test } from "vitest"
import {
  ActionWaitDelaySeconds,
  ActionWaitFadeInSeconds,
  ActionWaitFadeOutSeconds,
  ActionWaitMinimumMilliseconds,
  PopupInSeconds,
  PopupOutSeconds,
} from "./timings"

// 規格 action-feedback的時長表
test("FeedbackTimings_MatchTheSpecification", () => {
  expect([
    ActionWaitDelaySeconds,
    ActionWaitMinimumMilliseconds,
    ActionWaitFadeInSeconds,
    ActionWaitFadeOutSeconds,
    PopupInSeconds,
    PopupOutSeconds,
  ]).toEqual([0.45, 300, 0.2, 0.15, 0.22, 0.15])
})
