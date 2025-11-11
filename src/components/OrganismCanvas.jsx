import { useEffect, useRef } from 'react'

/*
  OrganismCanvas
  - BlockDOG renderer with 7 variants, Zerebro glow + ASCII fragments
  - Props: energy (0..1), emotionSpeed (0..1), palette ([hex...]), complexity (0..1)
    blockdogVariant: 'v1'..'v7', accessories: ['cigarette'|'joint'],
    emotion: 'HAPPY'|'SAD'|'ANGRY'|'CALM'|'CURIOUS', zerebro: 0..1, background
*/
export default function OrganismCanvas({
  energy = 0.6,
  emotionSpeed = 0.6,
  complexity = 0.6,
  palette = ['#0ff5ff', '#7200ff', '#ffffff'],
  blockdogVariant = 'v1',
  accessories = [],
  emotion = 'CALM',
  zerebro = 0.6,
  background = 'nebula',
}){
  const ref = useRef(null)

  useEffect(()=>{
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let raf, t = 0

    function resize(){
      const dpr = window.devicePixelRatio || 1
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (canvas.width !== Math.floor(w*dpr) || canvas.height !== Math.floor(h*dpr)) {
        canvas.width = Math.floor(w*dpr); canvas.height = Math.floor(h*dpr)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
    }

    function drawMountainRange(x, baseY, w, amp, noiseScale){
      ctx.beginPath();
      ctx.moveTo(x, baseY)
      for (let i=0; i<=w; i+=8){
        const yy = baseY - Math.abs(Math.sin((i*0.01)+t*0.2))*amp*noiseScale
        ctx.lineTo(i, yy)
      }
      ctx.lineTo(w, baseY)
      ctx.lineTo(0, baseY)
      ctx.closePath(); ctx.fill()
    }

    function drawCloud(cx, cy, w, h){
      ctx.fillStyle = 'rgba(255,255,255,0.12)'
      ctx.beginPath(); ctx.ellipse(cx, cy, w*0.6, h*0.6, 0, 0, Math.PI*2); ctx.fill()
      ctx.beginPath(); ctx.ellipse(cx-w*0.3, cy+h*0.1, w*0.4, h*0.4, 0, 0, Math.PI*2); ctx.fill()
      ctx.beginPath(); ctx.ellipse(cx+w*0.35, cy+h*0.05, w*0.5, h*0.5, 0, 0, Math.PI*2); ctx.fill()
    }

    function noise(x){
      // lightweight pseudo-noise
      return Math.sin(x*1.3)*0.5 + Math.sin(x*2.7+1.7)*0.3 + Math.sin(x*5.1+0.9)*0.2
    }

    function drawTentacle(cx, cy, r, angle, len, k){
      const baseAng = angle + 0.6*noise(t*0.8 + k)
      const tipX = cx + Math.cos(baseAng)*len
      const tipY = cy + Math.sin(baseAng)*len
      ctx.lineWidth = Math.max(2, r*0.08)
      const grd = ctx.createLinearGradient(cx, cy, tipX, tipY)
      grd.addColorStop(0, palette[0])
      grd.addColorStop(1, palette[1])
      ctx.strokeStyle = grd
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(baseAng-0.3)*r*0.6, cy + Math.sin(baseAng-0.3)*r*0.6)
      const c1x = cx + Math.cos(baseAng-0.15)*len*0.4
      const c1y = cy + Math.sin(baseAng-0.15)*len*0.4
      const c2x = cx + Math.cos(baseAng+0.15)*len*0.7
      const c2y = cy + Math.sin(baseAng+0.15)*len*0.7
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, tipX, tipY)
      ctx.stroke()
    }

    function drawEye(cx, cy, r, lookX, lookY){
      // sclera
      ctx.fillStyle = '#fff'
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill()
      // iris/pupil
      const ix = cx + (lookX-cx)*0.2
      const iy = cy + (lookY-cy)*0.2
      ctx.fillStyle = '#222'
      ctx.beginPath(); ctx.arc(ix, iy, r*0.45, 0, Math.PI*2); ctx.fill()
      ctx.fillStyle = '#09f'
      ctx.beginPath(); ctx.arc(ix, iy, r*0.25, 0, Math.PI*2); ctx.fill()
      // spec
      ctx.fillStyle = 'rgba(255,255,255,0.8)'
      ctx.beginPath(); ctx.arc(ix-r*0.12, iy-r*0.12, r*0.12, 0, Math.PI*2); ctx.fill()
    }

    function drawMouthEmotion(cx, cy, w, h, mood){
      // mouth curve by mood
      const moodMap = { HAPPY: -0.7, SAD: 0.7, ANGRY: 0.2, CALM: -0.2, CURIOUS: -0.1 }
      const k = moodMap[mood] ?? 0
      ctx.strokeStyle = '#a0a0b0'
      ctx.lineWidth = Math.max(1, h*0.1)
      ctx.beginPath()
      const start = 0.15*Math.PI + k*0.15
      const end = 0.85*Math.PI - k*0.15
      ctx.arc(cx, cy, w*0.5, start, end)
      ctx.stroke()
    }

    // Fragmented pixel particles that respond to emotion
    function drawFragments(cx, cy, bodyR, mood){
      const count = 60 + Math.floor(complexity*80)
      const moodAmp = { HAPPY: 1.2, SAD: 0.5, ANGRY: 1.5, CALM: 0.8, CURIOUS: 1.0 }[mood] ?? 1.0
      for (let i=0;i<count;i++){
        const ang = (i/count)*Math.PI*2 + t*0.2*(moodAmp)
        const radius = bodyR*(1.1 + 0.35*Math.sin(i*1.7 + t*1.4*energy))
        const x = cx + Math.cos(ang)*radius
        const y = cy + Math.sin(ang)*radius
        ctx.fillStyle = hexToRgba(palette[i%palette.length], 0.18)
        const s = 2 + (i%3)
        ctx.fillRect(x, y, s, s)
        // ASCII shard
        ctx.globalAlpha = 0.25
        ctx.font = `${10+s}px monospace`
        const glyphs = '@#$*+:. '
        const gi = (i + Math.floor(t*60)) % glyphs.length
        ctx.fillText(glyphs[gi], x - s, y - s)
        ctx.globalAlpha = 1
      }
    }

    function asciiOverlay(w, h, alpha){
      // Subtle ASCII grid overlay inspired by earlier design
      const cell = 18
      ctx.globalAlpha = alpha
      ctx.font = `${cell}px monospace`
      for (let y=cell; y<h; y+=cell*1.5){
        for (let x=cell; x<w; x+=cell){
          const n = Math.sin(0.01*x + 0.02*y + t*0.8)
          const glyphs = '@#$*+:. '
          const gi = Math.floor(((n+1)/2) * (glyphs.length-1))
          ctx.fillStyle = 'rgba(255,255,255,0.08)'
          ctx.fillText(glyphs[gi], x, y)
        }
      }
      ctx.globalAlpha = 1
    }

    function drawBackground(w, h){
      ctx.clearRect(0,0,w,h)
      if (background === 'nebula'){
        const g1 = ctx.createRadialGradient(w*0.3, h*0.3, 10, w*0.3, h*0.3, Math.max(w,h)*0.8)
        g1.addColorStop(0, hexToRgba(palette[0], 0.35))
        g1.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g1; ctx.fillRect(0,0,w,h)
        const g2 = ctx.createRadialGradient(w*0.7, h*0.6, 10, w*0.7, h*0.6, Math.max(w,h)*0.7)
        g2.addColorStop(0, hexToRgba(palette[1], 0.25))
        g2.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g2; ctx.fillRect(0,0,w,h)
        ctx.fillStyle = 'rgba(255,255,255,0.05)'
        for(let i=0;i<80;i++){
          const x = (i*89 + Math.sin(t+i)*9999) % w
          const y = (i*144 + Math.cos(t*0.7+i)*8888) % h
          ctx.fillRect(x, y, 2, 2)
        }
      } else if (background === 'aurora'){
        const g = ctx.createLinearGradient(0,0,w,h)
        g.addColorStop(0, '#001021')
        g.addColorStop(1, '#020406')
        ctx.fillStyle = g; ctx.fillRect(0,0,w,h)
        ctx.globalAlpha = 0.35
        for(let i=0;i<4;i++){
          const y = h*(0.2 + 0.2*i + 0.05*Math.sin(t*0.6+i))
          auroraBand(0, y, w, 50 + 40*Math.sin(t*0.5+i), palette[i%palette.length])
        }
        ctx.globalAlpha = 1
      } else if (background === 'noir'){
        const g = ctx.createLinearGradient(0,0,0,h)
        g.addColorStop(0, '#0a0a0a')
        g.addColorStop(1, '#000000')
        ctx.fillStyle = g; ctx.fillRect(0,0,w,h)
        vignette(w,h,0.6)
      } else if (background === 'sunset'){
        const g = ctx.createLinearGradient(0,0,0,h)
        g.addColorStop(0, '#ff8a00')
        g.addColorStop(0.5, '#e52e71')
        g.addColorStop(1, '#2b2d42')
        ctx.fillStyle = g; ctx.fillRect(0,0,w,h)
      } else if (background === 'matrix'){
        ctx.fillStyle = '#000'; ctx.fillRect(0,0,w,h)
        ctx.fillStyle = 'rgba(0,255,120,0.12)'
        const cell = 16
        for(let y=cell; y<h; y+=cell){
          for(let x=0; x<w; x+=cell){
            if (((x+y+Math.floor(t*60))%37)===0){
              ctx.fillText(String.fromCharCode(0x30A0 + ((x+y)%96)), x, y)
            }
          }
        }
      } else if (background === 'forest'){
        // layered tree silhouettes
        ctx.fillStyle = '#08120a'; ctx.fillRect(0,0,w,h)
        const layers = [ '#0b1f0f', '#103317', '#184a22' ]
        for (let li=0; li<layers.length; li++){
          ctx.fillStyle = layers[li]
          const baseY = h*(0.6 + li*0.1)
          for (let i=0;i<12;i++){
            const x = (i*97 + (Math.sin(t*0.3+i)*9999))%w
            const treeW = 40 + li*20
            const treeH = 120 + li*40
            ctx.beginPath()
            ctx.moveTo(x, baseY)
            ctx.lineTo(x+treeW/2, baseY-treeH)
            ctx.lineTo(x+treeW, baseY)
            ctx.closePath(); ctx.fill()
          }
        }
        vignette(w,h,0.5)
      } else if (background === 'lake'){
        const sky = ctx.createLinearGradient(0,0,0,h*0.5)
        sky.addColorStop(0, '#071427'); sky.addColorStop(1, '#0b203c')
        ctx.fillStyle = sky; ctx.fillRect(0,0,w,h*0.5)
        const water = ctx.createLinearGradient(0,h*0.5,0,h)
        water.addColorStop(0, '#0b203c'); water.addColorStop(1, '#0a1830')
        ctx.fillStyle = water; ctx.fillRect(0,h*0.5,w,h*0.5)
        // ripples
        ctx.globalAlpha = 0.2; ctx.strokeStyle = '#4fb0ff';
        for (let ry=0; ry<8; ry++){
          ctx.beginPath()
          for (let x=0; x<=w; x+=6){
            const y = h*0.65 + ry*12 + Math.sin(x*0.03 + t*2 + ry)*2
            if (x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y)
          }
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      } else if (background === 'mountains'){
        ctx.fillStyle = '#0a0a12'; ctx.fillRect(0,0,w,h)
        ctx.fillStyle = '#1b1d2b'; drawMountainRange(0,h*0.75,w,100, 0.8)
        ctx.fillStyle = '#252840'; drawMountainRange(0,h*0.8,w,140, 0.5)
        ctx.fillStyle = '#2e3357'; drawMountainRange(0,h*0.85,w,160, 0.3)
      } else if (background === 'clouds'){
        const g = ctx.createLinearGradient(0,0,0,h)
        g.addColorStop(0, '#1a2640'); g.addColorStop(1, '#0c1224')
        ctx.fillStyle = g; ctx.fillRect(0,0,w,h)
        ctx.globalAlpha = 0.5
        for (let i=0;i<12;i++){
          const x = (i*181 + Math.sin(t*0.2+i)*9999)%w
          const y = h*(0.2 + 0.5*Math.abs(Math.sin(t*0.1+i)))
          drawCloud(x, y, 80 + 20*Math.sin(i), 30)
        }
        ctx.globalAlpha = 1
      } else if (background === 'desert'){
        const g = ctx.createLinearGradient(0,0,0,h)
        g.addColorStop(0,'#1b0f09'); g.addColorStop(1,'#2a1a0f')
        ctx.fillStyle = g; ctx.fillRect(0,0,w,h)
        ctx.fillStyle = '#5c3b1f'
        for(let i=0;i<6;i++){
          ctx.beginPath()
          const y = h*0.7 + i*10
          ctx.moveTo(0,y)
          for(let x=0;x<=w;x+=12){
            const yy = y + Math.sin(x*0.01 + t*0.5 + i)*4
            ctx.lineTo(x, yy)
          }
          ctx.lineTo(w,h); ctx.lineTo(0,h); ctx.closePath(); ctx.fill()
        }
      } else if (background === 'ocean'){
        const g = ctx.createLinearGradient(0,0,0,h)
        g.addColorStop(0,'#02101f'); g.addColorStop(1,'#03253f')
        ctx.fillStyle = g; ctx.fillRect(0,0,w,h)
        ctx.strokeStyle = hexToRgba(palette[0],0.25)
        for(let y=h*0.6;y<h;y+=10){
          ctx.beginPath()
          for(let x=0;x<=w;x+=6){
            const yy = y + Math.sin(x*0.03 + t*2)*2
            if(x===0) ctx.moveTo(x,yy); else ctx.lineTo(x,yy)
          }
          ctx.stroke()
        }
      } else if (background === 'city'){
        ctx.fillStyle = '#0a0a0f'; ctx.fillRect(0,0,w,h)
        ctx.fillStyle = '#151522'
        for(let i=0;i<30;i++){
          const bw = 10 + (i%5)*6
          const bh = 40 + ((i*37)%120)
          const x = (i*57)%w
          const y = h - bh
          ctx.fillRect(x,y,bw,bh)
          for(let wy=y+4; wy<y+bh; wy+=8){
            ctx.fillStyle = Math.random()>0.7? '#ffd86b' : '#33364a'
            ctx.fillRect(x+2, wy, bw-4, 2)
          }
        }
      } else if (background === 'cave'){
        ctx.fillStyle = '#0b0b0f'; ctx.fillRect(0,0,w,h)
        ctx.fillStyle = '#121218'
        for(let i=0;i<5;i++){
          ctx.beginPath()
          ctx.moveTo(0, h*(0.3 + i*0.1))
          for(let x=0;x<=w;x+=12){
            const yy = h*(0.3 + i*0.1) + Math.sin(x*0.02 + i + t*0.5)*10
            ctx.lineTo(x, yy)
          }
          ctx.lineTo(w,0); ctx.lineTo(0,0); ctx.closePath(); ctx.fill()
        }
      } else if (background === 'rainforest'){
        ctx.fillStyle = '#06150a'; ctx.fillRect(0,0,w,h)
        const layers = ['#0b2a15','#0f4221','#155a2e']
        for(let li=0; li<layers.length; li++){
          ctx.fillStyle = layers[li]
          for(let i=0;i<15;i++){
            const x = (i*89 + Math.sin(t*0.3+i)*9999)%w
            const y = h*(0.5 + li*0.12)
            ctx.fillRect(x, y-40, 6, 60)
            ctx.beginPath(); ctx.ellipse(x-6, y-60, 20, 14, 0, 0, Math.PI*2); ctx.fill()
            ctx.beginPath(); ctx.ellipse(x+12, y-65, 24, 16, 0, 0, Math.PI*2); ctx.fill()
          }
        }
      } else if (background === 'galaxy'){
        ctx.fillStyle = '#05050a'; ctx.fillRect(0,0,w,h)
        for(let i=0;i<150;i++){
          ctx.fillStyle = i%7===0? palette[0] : 'rgba(255,255,255,0.8)'
          const x = (i*131 + Math.sin(t+i)*9999)%w
          const y = (i*199 + Math.cos(t*0.7+i)*8888)%h
          ctx.fillRect(x,y,1,1)
        }
        const g = ctx.createRadialGradient(w*0.6,h*0.4,10,w*0.6,h*0.4, Math.max(w,h)*0.5)
        g.addColorStop(0, hexToRgba(palette[1], 0.25))
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g; ctx.fillRect(0,0,w,h)
      } else if (background === 'ice'){
        const g = ctx.createLinearGradient(0,0,0,h)
        g.addColorStop(0,'#0b1724'); g.addColorStop(1,'#0e2233')
        ctx.fillStyle = g; ctx.fillRect(0,0,w,h)
        ctx.strokeStyle = 'rgba(180,220,255,0.2)'
        for(let y=h*0.55;y<h;y+=14){
          ctx.beginPath()
          for(let x=0;x<=w;x+=10){
            const yy = y + Math.sin(x*0.02 + t)*3
            if(x===0) ctx.moveTo(x,yy); else ctx.lineTo(x,yy)
          }
          ctx.stroke()
        }
      } else if (background === 'cybergrid'){
        ctx.fillStyle = '#050508'; ctx.fillRect(0,0,w,h)
        ctx.strokeStyle = hexToRgba(palette[0], 0.2)
        for(let y=0;y<h;y+=20){
          ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke()
        }
        for(let x=0;x<w;x+=20){
          ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke()
        }
      }
    }

    function auroraBand(x, y, w, amp, color){
      const grad = ctx.createLinearGradient(0, y-amp, 0, y+amp)
      grad.addColorStop(0, 'rgba(0,0,0,0)')
      grad.addColorStop(0.5, hexToRgba(color, 0.8))
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(x, y-amp)
      for(let i=0;i<=w;i+=10){
        const yy = y + Math.sin((i*0.01)+t)*amp
        ctx.lineTo(i, yy)
      }
      ctx.lineTo(w, y+amp)
      ctx.lineTo(0, y+amp)
      ctx.closePath(); ctx.fill()
    }

    function vignette(w,h,intensity){
      const g = ctx.createRadialGradient(w/2,h/2, Math.min(w,h)*0.3, w/2,h/2, Math.max(w,h)*0.7)
      g.addColorStop(0, 'rgba(0,0,0,0)')
      g.addColorStop(1, `rgba(0,0,0,${intensity})`)
      ctx.fillStyle = g
      ctx.fillRect(0,0,w,h)
    }

    function loop(){
      resize()
      const w = canvas.width, h = canvas.height
      t += 0.016 * (0.5 + emotionSpeed*1.2)

      // background themes
      drawBackground(w,h)

      // organism center and radius
      const cx = w*0.5, cy = h*0.55
      const baseR = Math.min(w,h)*0.42
      const pulse = 1.0 + 0.08*Math.sin(t*2.2)*energy
      const bodyR = baseR * pulse

      // Zerebro glow: multi-pass soft halo with palette blend and additive bloom
      for (let i=0;i<3;i++){
        const r = bodyR * (1.2 + i*0.2)
        const g = ctx.createRadialGradient(cx, cy, r*0.2, cx, cy, r)
        const a = 0.35 * (1 - i*0.3) * (0.6 + zerebro*0.8)
        g.addColorStop(0, hexToRgba(palette[0], a))
        g.addColorStop(0.6, hexToRgba(palette[1], a*0.7))
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill()
      }

      // BlockDOG core (blocky body + head)
      const { headX, headY, headW, headH, mouth } = drawBlockDog(ctx, cx, cy, bodyR, blockdogVariant, palette, t, energy, complexity)

      // eyes with variant offsets
      const lookX = headX + Math.cos(t*0.9)*headW*0.15
      const lookY = headY + Math.sin(t*1.1)*headH*0.1
      const eyeR = Math.max(6, headH*0.18)
      const ex = headW * (0.18 + (mouth.eyeSpread || 0))
      const ey = headH * (0.22 + (mouth.eyeLift || 0))
      drawEye(headX - ex, headY + ey, eyeR, lookX, lookY)
      drawEye(headX + ex, headY + ey, eyeR, lookX, lookY)

      // mouth by emotion
      drawMouthEmotion(mouth.x, mouth.y, mouth.w, Math.max(4, mouth.w*0.25), emotion)

      // accessories aligned to mouth
      for (const a of accessories){
        if (a === 'cigarette') drawCigaretteAtMouth(ctx, mouth.x + mouth.w*0.35, mouth.y + 2, headH)
        if (a === 'joint') drawJointAtMouth(ctx, mouth.x + mouth.w*0.35, mouth.y + 2, headH)
      }

      // Zerebro ASCII fragments
      drawFragments(cx, cy, bodyR, emotion)

      // subtle ASCII layer to retain heritage feel
      asciiOverlay(w, h, 0.5 * zerebro * 0.25)

      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return ()=> cancelAnimationFrame(raf)
  }, [energy, emotionSpeed, complexity, palette, blockdogVariant, accessories, emotion, zerebro, background])

  return (
    <canvas ref={ref} style={{ width:'100%', height:'100vh', display:'block', background:'#000' }} />
  )
}

function hexToRgba(hex, a){
  const h = hex.replace('#','')
  const bigint = parseInt(h, 16)
  const r = (bigint >> 16) & 255
  const g = (bigint >> 8) & 255
  const b = bigint & 255
  return `rgba(${r},${g},${b},${a})`
}

// simple character renderers
// Draw BlockDOG body and return head/mouth metrics
function drawBlockDog(ctx, cx, cy, bodyR, variant, palette, t, energy, complexity){
  const unit = bodyR * 0.6
  const bodyW = unit * 2.2
  const bodyH = unit * 1.3
  const headW = unit * ({ v1:1.2, v2:1.3, v3:1.1, v4:1.4, v5:1.25, v6:1.35, v7:1.15 }[variant] || 1.2)
  const headH = unit * ({ v1:1.0, v2:1.0, v3:1.1, v4:0.95, v5:1.05, v6:0.9, v7:1.0 }[variant] || 1.0)
  // Body
  drawBlockRect(ctx, cx - bodyW/2, cy - bodyH*0.1, bodyW, bodyH, '#15161e', '#0f1016')
  // Head
  const headX = cx + bodyW*0.45
  const headY = cy - bodyH*0.55
  drawBlockRect(ctx, headX - headW/2, headY, headW, headH, '#1a1b24', '#0f1016')
  // Ears by variant
  const earW = headW*0.28, earH = headH*0.35
  if (['v3','v4','v7'].includes(variant)){
    // left
    drawBlockRect(ctx, headX - headW*0.6 - earW*0.1, headY - earH*0.2, earW, earH, '#1a1b24', '#0f1016')
    // right
    drawBlockRect(ctx, headX + headW*0.32, headY - earH*0.2, earW, earH, '#1a1b24', '#0f1016')
  }
  if (variant==='v4'){
    // pointier ears tip accents
    ctx.fillStyle = hexToRgba(palette[0],0.25)
    ctx.fillRect(headX - headW*0.53, headY - earH*0.1, earW*0.15, earH*0.15)
    ctx.fillRect(headX + headW*0.45, headY - earH*0.1, earW*0.15, earH*0.15)
  }
  // Legs
  const lw = unit*0.35, lh = unit*0.8
  drawBlockRect(ctx, cx - bodyW*0.35 - lw/2, cy + bodyH*0.4, lw, lh, '#14151b', '#0c0c10')
  drawBlockRect(ctx, cx - bodyW*0.05 - lw/2, cy + bodyH*0.4, lw, lh, '#14151b', '#0c0c10')
  drawBlockRect(ctx, cx + bodyW*0.15 - lw/2, cy + bodyH*0.4, lw, lh, '#14151b', '#0c0c10')
  drawBlockRect(ctx, cx + bodyW*0.45 - lw/2, cy + bodyH*0.4, lw, lh, '#14151b', '#0c0c10')
  // Tail
  drawBlockRect(ctx, cx - bodyW*0.7, cy - bodyH*0.1, unit*0.7, unit*0.16, '#1a1b22', '#0f0f14')
  // Stripe/detail by variant
  if (['v2','v4','v6'].includes(variant)){
    ctx.fillStyle = hexToRgba(palette[0],0.15)
    ctx.fillRect(cx - bodyW*0.3, cy - bodyH*0.05, bodyW*0.6, bodyH*0.2)
  }
  if (variant==='v5'){
    ctx.fillStyle = hexToRgba(palette[1],0.15)
    ctx.fillRect(cx - bodyW*0.35, cy - bodyH*0.1, bodyW*0.7, bodyH*0.12)
    ctx.fillStyle = hexToRgba(palette[2]||'#fff',0.12)
    ctx.fillRect(cx - bodyW*0.3, cy + bodyH*0.05, bodyW*0.6, bodyH*0.1)
  }
  // Snout by variant
  const snoutL = headW*({ v1:0.2, v2:0.35, v3:0.18, v4:0.22, v5:0.25, v6:0.28, v7:0.2 }[variant] || 0.22)
  drawBlockRect(ctx, headX + headW*0.1, headY + headH*0.45, snoutL, headH*0.22, '#14151b', '#0e0f14')
  // Mouth metrics
  const eyeSpread = ({ v1:0.0, v2:-0.02, v3:-0.04, v4:0.02, v5:0.01, v6:-0.03, v7:0.05 }[variant] || 0)
  const eyeLift = ({ v1:0.0, v2:0.0, v3:0.02, v4:-0.01, v5:0.0, v6:-0.02, v7:0.01 }[variant] || 0)
  const mouth = { x: headX, y: headY + headH*0.68, w: headW*0.6, eyeSpread, eyeLift }
  return { headX, headY, headW, headH, mouth }
}

function drawBlockRect(ctx, x, y, w, h, colorFront, colorSide){
  ctx.fillStyle = colorFront
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  ctx.fillRect(x, y, w, h*0.2)
  const sx = 8
  ctx.fillStyle = colorSide
  ctx.beginPath()
  ctx.moveTo(x+w, y)
  ctx.lineTo(x+w+sx, y - sx*0.5)
  ctx.lineTo(x+w+sx, y + h - sx*0.5)
  ctx.lineTo(x+w, y + h)
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'
  ctx.lineWidth = 1
  ctx.strokeRect(x, y, w, h)
}

function drawCigaretteAtMouth(ctx, x, y, headH){
  const len = headH*0.55, th = Math.max(2, headH*0.06)
  ctx.fillStyle = '#f2e6d9'; ctx.fillRect(x, y, len, th)
  ctx.fillStyle = '#ff3b30'; ctx.fillRect(x + len*0.9, y, len*0.1, th)
  // smoke
  ctx.globalAlpha = 0.5
  for (let i=0;i<3;i++){
    const sx = x + len + i*4
    const sy = y - 10 - i*6
    ctx.fillStyle = 'rgba(210,210,220,0.6)'
    ctx.beginPath(); ctx.ellipse(sx, sy, 8-i*2, 5-i, 0, 0, Math.PI*2); ctx.fill()
  }
  ctx.globalAlpha = 1
}

function drawJointAtMouth(ctx, x, y, headH){
  const len = headH*0.6, th = Math.max(3, headH*0.07)
  ctx.fillStyle = '#e8e2d5'; ctx.fillRect(x, y, len, th)
  // cone tip and greenish ember
  ctx.fillStyle = '#c9bfae'; ctx.fillRect(x + len*0.82, y-1, len*0.2, th+2)
  ctx.fillStyle = '#79ff79'; ctx.fillRect(x + len*0.96, y, len*0.04, th)
  // thicker smoke
  ctx.globalAlpha = 0.55
  for (let i=0;i<4;i++){
    const sx = x + len + i*5
    const sy = y - 12 - i*7
    ctx.fillStyle = 'rgba(220,235,220,0.7)'
    ctx.beginPath(); ctx.ellipse(sx, sy, 10-i*2, 6-i, 0, 0, Math.PI*2); ctx.fill()
  }
  ctx.globalAlpha = 1
}
