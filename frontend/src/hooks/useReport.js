import { useCallback, useEffect, useRef, useState } from 'react'
import { apiClient, getErrorMessage } from '../services/apiClient'

const IN_PROGRESS = new Set(['queued', 'processing'])

/*
 * Loads one report. While it is still being generated (queued / processing) it asks again
 * every few seconds, slowing down a little each time, and stops when it is completed or failed.
 * Short network problems while polling are retried instead of showing an error straight away.
 */
export function useReport(id, { enabled = true } = {}) {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const timer = useRef(null)
  const alive = useRef(true)
  const runId = useRef(0)

  const load = useCallback(async () => {
    const run = ++runId.current
    clearTimeout(timer.current)
    let failures = 0
    let polls = 0

    const current = () => alive.current && run === runId.current

    const tick = async () => {
      let scheduled = false
      try {
        const data = await apiClient.get(`/interview/report/${id}`)
        if (!current()) return
        const next = data.interviewReport || data
        setReport(next)
        setError('')
        failures = 0
        if (IN_PROGRESS.has(next.status)) {
          polls += 1
          timer.current = setTimeout(tick, Math.min(5000, 1500 * 1.25 ** polls))
          scheduled = true
        }
      } catch (err) {
        if (!current()) return
        const permanent = [400, 401, 404].includes(err.status)
        if (!permanent && ++failures < 5) {
          timer.current = setTimeout(tick, 3000)
          scheduled = true
        } else {
          setError(getErrorMessage(err))
        }
      } finally {
        if (current() && !scheduled) setLoading(false)
      }
    }

    await tick()
  }, [id])

  useEffect(() => {
    alive.current = true
    if (!enabled) return undefined
    setLoading(true)
    load()
    return () => {
      alive.current = false
      clearTimeout(timer.current)
    }
  }, [enabled, load])

  return { report, loading, error, refresh: load }
}
