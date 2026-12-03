import { useCallback, useEffect, useState } from 'react'

// Two ways to see the same portfolio: "space" (the solar system you scroll through) and "desk"
// (a computer on a desk whose screen opens into a small OS). The choice is remembered between visits.
const KEY = 'portfolio-mode'
const MODES = ['space', 'desk']

function initial() {
  const fromUrl = new URLSearchParams(window.location.search).get('mode')
  if (MODES.includes(fromUrl)) return fromUrl
  try { const saved = localStorage.getItem(KEY); if (MODES.includes(saved)) return saved } catch { /* storage blocked */ }
  return 'space'
}

export function useMode() {
  const [mode, setModeState] = useState(initial)
  const setMode = useCallback(m => {
    setModeState(m)
    try { localStorage.setItem(KEY, m) } catch { /* storage blocked */ }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.mode = mode
  }, [mode])
  return [mode, setMode]
}

// Nav links and the terminal ask the desk to open its screen on a tab; the desk listens.
export const DESK_OPEN = 'desk:open'
export const openDeskTab = (tab, detail = {}) => window.dispatchEvent(new CustomEvent(DESK_OPEN, { detail: { tab, ...detail } }))
