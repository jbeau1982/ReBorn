import { useEffect, useRef } from 'react'

// Minimal ASCII-like shader effect via canvas 2D for deploy safety; replace with WebGL later
export default function AsciiCanvas({ energy=0.5, emotionSpeed=0.5, complexity=0.5 }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let raf, t = 0
    function loop() {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h
      }
      t += 0.016 * (0.5 + emotionSpeed)
      ctx.fillStyle = '#000'; ctx.fillRect(0,0,w,h)
      const cell = Math.max(8, 24 - Math.floor(complexity*16))
      ctx.font = `${cell}px monospace`
      for (let y=0; y<h; y+=cell) {
        for (let x=0; x<w; x+=cell) {
          const n = Math.sin(0.02*x + 0.02*y + t) * Math.cos(0.015*y + t)
          const b = Math.floor(128 + 127*n*energy)
          ctx.fillStyle = `rgb(${b},${Math.min(255,b+80)},255)`
          const glyphs = '@#$*+:. '
          const gi = Math.floor(((n+1)/2) * (glyphs.length-1))
          ctx.fillText(glyphs[gi], x, y)
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [energy, emotionSpeed, complexity])
  return (<canvas ref={ref} style={{ width:'100%', height:'420px', display:'block' }} />)
}
