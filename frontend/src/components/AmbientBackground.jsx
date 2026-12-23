import React from 'react'

/*
 * Soft, slowly drifting colour behind the whole app, plus a faint dot grid.
 * Colours come from the --blob-* / --dot tokens, so it follows light and dark mode.
 */
export function AmbientBackground() {
  return (
    <div className="ambient" aria-hidden="true">
      <div
        className="ambient-blob"
        style={{ width: 640, height: 640, top: '-16%', right: '-8%', background: 'var(--blob-1)' }}
      />
      <div
        className="ambient-blob"
        style={{
          width: 540, height: 540, top: '40%', left: '-14%', background: 'var(--blob-2)',
          '--dx': '-36px', '--dy': '44px', animationDuration: '38s',
        }}
      />
      <div
        className="ambient-blob"
        style={{
          width: 480, height: 480, bottom: '-20%', right: '10%', background: 'var(--blob-3)',
          '--dx': '30px', '--dy': '-40px', animationDuration: '44s',
        }}
      />
      <div className="ambient-dots" />
    </div>
  )
}
