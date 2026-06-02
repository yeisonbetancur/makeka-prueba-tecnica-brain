'use client'
import { useEffect, useRef } from 'react'
import { useTheme } from './ThemeProvider'

const NODE_COUNT = 160
const MAX_DIST = 160
const MOUSE_RADIUS = 100
const MOUSE_FORCE = 0.012

interface Node {
  x: number
  y: number
  vx: number
  vy: number
  baseVx: number
  baseVy: number
  radius: number
  pulseOffset: number
  pulseSpeed: number
}

export function NeuronBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef<{ x: number; y: number } | null>(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    let animId: number
    let W = 0, H = 0
    let nodes: Node[] = []
    let t = 0

    const resize = () => {
      W = canvas.width = canvas.offsetWidth
      H = canvas.height = canvas.offsetHeight
    }

    const init = () => {
      resize()
      nodes = Array.from({ length: NODE_COUNT }, () => {
        const vx = (Math.random() - 0.5) * 0.8
        const vy = (Math.random() - 0.5) * 0.8
        return {
          x: Math.random() * W,
          y: Math.random() * H,
          vx, vy,
          baseVx: vx,
          baseVy: vy,
          radius: Math.random() * 1.5 + 1.5,
          pulseOffset: Math.random() * Math.PI * 2,
          pulseSpeed: 0.01 + Math.random() * 0.015,
        }
      })
    }

    const isLight = () => document.documentElement.getAttribute('data-theme') === 'light'

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      t++

      const light = isLight()
      const mouse = mouseRef.current

      const nodeColor    = light ? '124,58,237'   : '167,139,250'
      const lineColor    = light ? '167,139,250'  : '59,31,110'
      const signalColor  = light ? '#7c3aed'      : '#c4b5fd'
      const glowColor    = light ? 'rgba(124,58,237,0.12)' : 'rgba(167,139,250,0.08)'

      // Move nodes + mouse repulsion
      nodes.forEach(n => {
        // Gradually return to base velocity
        n.vx += (n.baseVx - n.vx) * 0.02
        n.vy += (n.baseVy - n.vy) * 0.02

        // Mouse influence
        if (mouse) {
          const dx = n.x - mouse.x
          const dy = n.y - mouse.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < MOUSE_RADIUS && dist > 0) {
            const force = (1 - dist / MOUSE_RADIUS) * MOUSE_FORCE
            n.vx += (dx / dist) * force * 60
            n.vy += (dy / dist) * force * 60
          }
        }

        // Speed cap
        const speed = Math.sqrt(n.vx * n.vx + n.vy * n.vy)
        if (speed > 2.5) { n.vx = (n.vx / speed) * 2.5; n.vy = (n.vy / speed) * 2.5 }

        n.x += n.vx
        n.y += n.vy

        // Wrap edges
        if (n.x < -20) n.x = W + 20
        if (n.x > W + 20) n.x = -20
        if (n.y < -20) n.y = H + 20
        if (n.y > H + 20) n.y = -20
      })

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const na = nodes[i], nb = nodes[j]
          const dx = na.x - nb.x
          const dy = na.y - nb.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist > MAX_DIST) continue

          let opacity = (1 - dist / MAX_DIST) * 0.35

          // Boost lines near mouse
          if (mouse) {
            const mx = (na.x + nb.x) / 2 - mouse.x
            const my = (na.y + nb.y) / 2 - mouse.y
            const md = Math.sqrt(mx * mx + my * my)
            if (md < MOUSE_RADIUS) {
              opacity += (1 - md / MOUSE_RADIUS) * 0.4
            }
          }

          ctx.beginPath()
          ctx.moveTo(na.x, na.y)
          ctx.lineTo(nb.x, nb.y)
          ctx.strokeStyle = `rgba(${lineColor},${Math.min(opacity, 1)})`
          ctx.lineWidth = 1.4
          ctx.stroke()
        }
      }

      // Draw nodes
      nodes.forEach(n => {
        const pulse = Math.sin(t * n.pulseSpeed + n.pulseOffset) * 0.5 + 0.5
        const r = n.radius + pulse * 1.2

        // Boost glow near mouse
        let glowR = r * 4
        let nodeOpacity = 0.5 + pulse * 0.4
        if (mouse) {
          const dx = n.x - mouse.x
          const dy = n.y - mouse.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < MOUSE_RADIUS) {
            const boost = (1 - dist / MOUSE_RADIUS)
            glowR += boost * 12
            nodeOpacity = Math.min(1, nodeOpacity + boost * 0.5)
          }
        }

        // Glow
        const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glowR)
        grd.addColorStop(0, glowColor)
        grd.addColorStop(1, 'transparent')
        ctx.beginPath()
        ctx.arc(n.x, n.y, glowR, 0, Math.PI * 2)
        ctx.fillStyle = grd
        ctx.fill()

        // Core dot
        ctx.beginPath()
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${nodeColor},${nodeOpacity})`
        ctx.fill()
      })

      // Occasional signal pulse
      if (t % 20 === 0) {
        const eligible: { a: Node; b: Node }[] = []
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x
            const dy = nodes[i].y - nodes[j].y
            if (Math.sqrt(dx * dx + dy * dy) < MAX_DIST) {
              eligible.push({ a: nodes[i], b: nodes[j] })
            }
          }
        }
        if (eligible.length > 0) {
          const pick = eligible[Math.floor(Math.random() * eligible.length)]
          fireSignal(pick.a, pick.b, signalColor)
        }
      }

      animId = requestAnimationFrame(draw)
    }

    // Signal pulses as separate animation
    const signals: { a: Node; b: Node; t: number; speed: number; color: string }[] = []

    const fireSignal = (a: Node, b: Node, color: string) => {
      signals.push({ a, b, t: 0, speed: 0.014 + Math.random() * 0.014, color })
    }

    const drawSignals = () => {
      for (let i = signals.length - 1; i >= 0; i--) {
        const s = signals[i]
        s.t += s.speed
        if (s.t > 1.1) { signals.splice(i, 1); continue }
        const ct = Math.min(s.t, 1)
        const sx = s.a.x + (s.b.x - s.a.x) * ct
        const sy = s.a.y + (s.b.y - s.a.y) * ct
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 5)
        g.addColorStop(0, s.color)
        g.addColorStop(1, 'transparent')
        ctx.beginPath()
        ctx.arc(sx, sy, 5, 0, Math.PI * 2)
        ctx.fillStyle = g
        ctx.fill()
      }
    }

    // Wrap draw to include signals
    const originalDraw = draw
    const fullDraw = () => {
      drawSignals()
    }

    // Mouse events
    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }
    const onMouseLeave = () => { mouseRef.current = null }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseleave', onMouseLeave)

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    init()
    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseleave', onMouseLeave)
      ro.disconnect()
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}