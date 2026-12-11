import { useEffect, useRef } from 'react'
import { useAppStore } from './useAppStore'

const TICK_MS = 1000
/** Một nhịp chỉ cộng tối đa chừng này để máy ngủ/treo không bị tính là thời gian học. */
const MAX_TICK_MS = 2000

/** Đếm thời gian học thật: chỉ khi `active` (đang ở màn học/luyện) và tab đang hiển thị. */
export function useStudyTimer(active: boolean): void {
  // Phần dư giây được giữ qua các lần ẩn/hiện tab và rời/vào màn học; chỉ commit phút nguyên.
  const carrySeconds = useRef(0)
  useEffect(() => {
    if (!active) return
    let timer: ReturnType<typeof setInterval> | undefined
    let last = 0

    const commit = (minutes: number) => {
      if (minutes > 0) useAppStore.getState().addStudyMinutes(minutes)
    }
    const tick = () => {
      const now = Date.now()
      carrySeconds.current += Math.min(now - last, MAX_TICK_MS) / 1000
      last = now
      while (carrySeconds.current >= 60) {
        commit(1)
        carrySeconds.current -= 60
      }
    }
    const start = () => {
      if (timer !== undefined || document.visibilityState !== 'visible') return
      last = Date.now()
      timer = setInterval(tick, TICK_MS)
    }
    const stop = () => {
      if (timer === undefined) return
      tick()
      clearInterval(timer)
      timer = undefined
    }
    const onVisibility = () => (document.visibilityState === 'visible' ? start() : stop())

    start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      stop()
    }
  }, [active])
}
