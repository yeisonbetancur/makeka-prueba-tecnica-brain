'use client'
import { useEffect, useRef } from 'react'

export function BrainSVG() {
  const nodesRef = useRef<SVGGElement>(null)
  const frameRef = useRef<number>(0)

  const frontalThreshold = 90

  const pts: [number, number][] = [
    [170,44],[210,38],[240,50],[264,68],[280,92],[288,118],[284,146],[272,170],[252,192],[228,216],[204,238],[170,248],
    [136,238],[112,216],[88,192],[68,170],[56,146],[52,118],[60,92],[76,68],[100,50],[130,38],
    [148,72],[170,60],[192,72],[218,80],[240,100],[254,124],[248,150],[232,172],[210,194],[186,214],[170,224],
    [154,214],[130,194],[108,172],[92,150],[86,124],[100,100],[122,80],
    [170,100],[148,116],[170,132],[192,116],[214,132],[200,152],[170,160],[140,152],[126,132],
    [170,188],[150,174],[190,174],
  ]

  const connections: [number, number][] = [
    [0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[17,18],[18,19],[19,20],[20,21],[21,0],
    [22,23],[23,24],[24,25],[25,26],[26,27],[27,28],[28,29],[29,30],[30,31],[31,32],[32,33],[33,34],[34,35],[35,36],[36,37],[37,38],[38,22],
    [39,40],[40,41],[41,42],[42,43],[43,44],[44,45],[45,39],
    [0,23],[1,24],[2,25],[3,26],[4,27],[5,28],[6,29],[7,30],[8,31],[9,32],[10,33],[11,34],[21,38],[20,37],[19,36],[18,35],[17,34],
    [22,40],[24,41],[26,42],[28,43],[30,44],[32,45],[34,46],[36,47],[38,48],[23,39],[25,40],[27,41],[29,42],[31,43],[33,44],[35,45],
    [39,49],[41,50],[43,51],[49,50],[50,51],[51,49],
  ]

  const isFrontal = (i: number) => pts[i]?.[1] < frontalThreshold
  const bigNodes = [0,4,6,11,15,39,45,49]
  const frontalBig = [0,1,21,22,23,24]

  useEffect(() => {
    let t = 0
    const animate = () => {
      t += 0.038
      if (!nodesRef.current) return
      const children = nodesRef.current.children
      Array.from(children).forEach((el, idx) => {
        const c = el as SVGCircleElement
        const i = parseInt(c.getAttribute('data-i') || '0')
        const frontal = c.getAttribute('data-frontal') === '1'
        if (bigNodes.includes(i) || frontalBig.includes(i)) {
          const speed = frontal ? 1.3 : 1.0
          const amp = frontal ? 1.8 : 1.4
          const base = 4.5
          const r = base + Math.sin(t * speed + idx * 0.7) * amp
          const op = (frontal ? 0.72 : 0.70) + Math.sin(t * speed + idx * 0.7) * 0.25
          c.setAttribute('r', r.toFixed(2))
          c.setAttribute('opacity', Math.min(1, op).toFixed(2))
        }
      })
      frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [])

  const brainPath = `
    M 170 18
    C 210 10, 258 18, 274 48
    C 292 62, 300 82, 296 102
    C 308 116, 312 136, 302 154
    C 310 170, 308 192, 292 206
    C 284 228, 264 242, 240 246
    C 228 256, 210 260, 196 256
    C 188 264, 176 266, 170 264
    C 164 266, 152 264, 144 256
    C 130 260, 112 256, 100 246
    C 76 242, 56 228, 48 206
    C 32 192, 30 170, 38 154
    C 28 136, 32 116, 44 102
    C 40 82, 48 62, 66 48
    C 82 18, 130 10, 170 18 Z
  `

  return (
    <svg width="340" height="280" viewBox="0 0 340 280" style={{ filter: 'drop-shadow(0 0 32px rgba(124,58,237,0.15))' }}>
      <defs>
        <clipPath id="brainClip">
          <path d={brainPath} />
        </clipPath>
        <radialGradient id="frontalGlow" cx="50%" cy="15%" r="35%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="brainGlow" cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Background glow */}
      <ellipse cx="170" cy="60" rx="120" ry="50" fill="url(#frontalGlow)" />
      <ellipse cx="170" cy="160" rx="140" ry="100" fill="url(#brainGlow)" />

      {/* Brain outline */}
      <path d={brainPath} fill="none" stroke="#3b1f6e" strokeWidth="1.5" />

      {/* Center divider */}
      <path d="M 170 18 C 170 80, 170 180, 170 264" fill="none" stroke="#3b1f6e" strokeWidth="1" strokeDasharray="4 6" opacity="0.5" />

      {/* Connections */}
      <g clipPath="url(#brainClip)">
        {connections.map(([a, b], i) => {
          if (!pts[a] || !pts[b]) return null
          const aF = isFrontal(a)
          const bF = isFrontal(b)
          const frontal = aF && bF
          const mixed = aF !== bF
          const dx = pts[a][0] - pts[b][0]
          const dy = pts[a][1] - pts[b][1]
          const dist = Math.sqrt(dx * dx + dy * dy)
          const opacity = Math.max(0.08, 0.38 - dist / 380)
          return (
            <line
              key={i}
              x1={pts[a][0]} y1={pts[a][1]}
              x2={pts[b][0]} y2={pts[b][1]}
              stroke={frontal ? '#ef4444' : mixed ? '#a855f7' : '#7c3aed'}
              strokeWidth="0.8"
              opacity={opacity.toFixed(2)}
            />
          )
        })}
      </g>

      {/* Nodes */}
      <g ref={nodesRef}>
        {pts.map(([x, y], i) => {
          const frontal = isFrontal(i)
          const isBig = bigNodes.includes(i) || frontalBig.includes(i)
          const isMed = [2,3,20,25,26,38].includes(i)
          const r = isBig ? 4.5 : isMed ? 3 : 2
          const opacity = isBig ? 0.95 : isMed ? 0.7 : 0.45
          const color = frontal
            ? (isBig ? '#ff2020' : isMed ? '#ef4444' : '#dc2626')
            : (isBig ? '#a78bfa' : isMed ? '#7c3aed' : '#5b21b6')
          return (
            <circle
              key={i}
              cx={x} cy={y} r={r}
              fill={color}
              opacity={opacity}
              data-i={i}
              data-frontal={frontal ? '1' : '0'}
            />
          )
        })}
      </g>
    </svg>
  )
}
