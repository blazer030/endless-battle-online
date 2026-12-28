import { useEffect, useState } from "react"
import { CapsuleMilliseconds } from "../../motion/timings"

// 做完一件事的短訊息，自己消失
export const useCapsule = () => {
  const [capsule, setCapsule] = useState<{ text: string; serial: number } | null>(null)
  useEffect(() => {
    if (capsule === null) return
    const timer = setTimeout(() => setCapsule(null), CapsuleMilliseconds)
    return () => clearTimeout(timer)
  }, [capsule])
  return {
    text: capsule?.text ?? null,
    show: (text: string) => setCapsule((current) => ({ text, serial: (current?.serial ?? 0) + 1 })),
  }
}
