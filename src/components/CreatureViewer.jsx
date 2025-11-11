import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { PALETTES } from '../creatures/palettes'

/*
  CreatureViewer
  - type: one of ['kitten','fox','dragonling','puppy','owl','bat','wolf','bunny','chameleon','raccoon']
  - paletteIndex: 0..9
  - energy: 0..1 controls pulse intensity
  - wellbeing: 0..1 controls brightness
  - minimal, high-contrast silhouette + glow implemented in shader
*/
export default function CreatureViewer({ type='kitten', paletteIndex=0, energy=0.6, wellbeing=0.8, height='60vh', bgType='ascii', bgIndex=0, bg2Type=null, bg2Index=0, blend=0, paused=false, pixelRatio=2, healthColor=null }){
  const mountRef = useRef(null)
  const matRef = useRef(null)
  const rendererRef = useRef(null)
  const sceneRef = useRef(null)
  const cameraRef = useRef(null)

  useEffect(()=>{
    const mount = mountRef.current
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, pixelRatio))
    renderer.setClearColor(0x000000, 1)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)
    // store refs for one-off renders when paused
    rendererRef.current = renderer
    sceneRef.current = scene
    cameraRef.current = camera

    const quad = new THREE.PlaneGeometry(2,2)

    const palette = PALETTES[paletteIndex % PALETTES.length]
    const uniforms = {
      uTime: { value: 0 },
      uEnergy: { value: energy },
      uWell: { value: wellbeing },
      uColorA: { value: new THREE.Color(palette[0]) },
      uColorB: { value: new THREE.Color(palette[1]) },
      uHealthColor: { value: new THREE.Color(healthColor? healthColor[0]:1, healthColor? healthColor[1]:1, healthColor? healthColor[2]:1) },
      uType: { value: typeToId(type) },
      uBlinkSeed: { value: Math.random()*10 },
      uResolution: { value: new THREE.Vector2(mount.clientWidth, mount.clientHeight) },
      uBgType: { value: bgType==='ascii' ? 0 : (bgType==='zerebro'?1:2) },
      uBgIndex: { value: bgIndex|0 },
      uBg2Type: { value: bg2Type ? (bg2Type==='ascii'?0:(bg2Type==='zerebro'?1:2)) : -1 },
      uBg2Index: { value: bg2Index|0 },
      uBlend: { value: blend },
    }

    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: `
        varying vec2 vUv;
        void main(){
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec2 vUv;
        uniform float uTime; uniform float uEnergy; uniform float uWell; uniform vec3 uColorA; uniform vec3 uColorB; uniform vec3 uHealthColor; uniform int uType; uniform float uBlinkSeed; uniform vec2 uResolution; uniform int uBgType; uniform int uBgIndex; uniform int uBg2Type; uniform int uBg2Index; uniform float uBlend;

        float sdCircle(vec2 p, float r){ return length(p)-r; }
        float sdRoundedBox(vec2 p, vec2 b, float r){ vec2 q = abs(p)-b; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }

        // Compose silhouette using simple SDFs; parameters depend on creature type
        float creatureSDF(vec2 p){
          // scale and slight wobble
          float pulse = 0.03 * (0.5+0.5*sin(uTime*2.0 * (0.6+uEnergy))) * (0.6 + 0.7*uEnergy);
          p *= 1.05 + pulse;

          float body = sdCircle(p + vec2(0.0, 0.05), 0.42);
          float head = sdCircle(p + vec2(0.0, 0.38), 0.22);

          // ears / horns by type
          float earL = 1.0, earR = 1.0;
          if (uType==0 || uType==3 || uType==7 || uType==6) { // kitten, puppy, bunny, wolf cub rounded ears
            earL = sdCircle((p - vec2(0.15,-0.02)) + vec2(0.0,0.62), 0.11);
            earR = sdCircle((p + vec2(0.15,0.02)) + vec2(0.0,0.62), 0.11);
          } else if (uType==1 || uType==6) { // fox, wolf pointy
            earL = sdRoundedBox((p - vec2(0.16,0.0)) + vec2(0.0,0.63), vec2(0.08,0.14), 0.02);
            earR = sdRoundedBox((p + vec2(0.16,0.0)) + vec2(0.0,0.63), vec2(0.08,0.14), 0.02);
          } else if (uType==2) { // dragonling small horns
            earL = sdRoundedBox((p - vec2(0.12,0.02)) + vec2(0.0,0.58), vec2(0.06,0.12), 0.02);
            earR = sdRoundedBox((p + vec2(0.12,-0.02)) + vec2(0.0,0.58), vec2(0.06,0.12), 0.02);
          } else if (uType==4 || uType==5) { // owl, bat ears and brow
            earL = sdRoundedBox((p - vec2(0.15,0.02)) + vec2(0.0,0.6), vec2(0.09,0.12), 0.03);
            earR = sdRoundedBox((p + vec2(0.15,-0.02)) + vec2(0.0,0.6), vec2(0.09,0.12), 0.03);
          } else if (uType==8) { // chameleon small crest
            earL = sdRoundedBox((p - vec2(0.1,0.0)) + vec2(0.0,0.56), vec2(0.07,0.1), 0.04);
            earR = sdRoundedBox((p + vec2(0.1,0.0)) + vec2(0.0,0.56), vec2(0.07,0.1), 0.04);
          } else { // raccoon
            earL = sdRoundedBox((p - vec2(0.14,0.0)) + vec2(0.0,0.62), vec2(0.09,0.12), 0.04);
            earR = sdRoundedBox((p + vec2(0.14,0.0)) + vec2(0.0,0.62), vec2(0.09,0.12), 0.04);
          }

          float sdf = min(min(body, head), min(earL, earR));
          return sdf;
        }

        float eyesMask(vec2 p){
          // blink
          float blink = smoothstep(0.97, 1.0, sin(uTime*1.2 + uBlinkSeed))*0.9;
          float y = 0.36 + 0.02*sin(uTime*2.0);
          float eL = sdRoundedBox(p + vec2(-0.1, y), vec2(0.06, mix(0.06, 0.01, blink)), 0.02);
          float eR = sdRoundedBox(p + vec2( 0.1, y), vec2(0.06, mix(0.06, 0.01, blink)), 0.02);
          return min(eL, eR);
        }

        // ASCII background: flowing characters as brightness blocks
        float hash12(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123); }
        float hash11(float x){ return fract(sin(x)*43758.5453123); }

        float asciiGlyph(vec2 cell, float h){
          // switch among a few shapes using h in [0,1)
          if (h < 0.25) {
            // cross
            float v = smoothstep(0.18, 0.0, abs(cell.x)) + smoothstep(0.18, 0.0, abs(cell.y));
            return clamp(v,0.0,1.0);
          } else if (h < 0.5) {
            // circle ring
            float d = abs(length(cell) - 0.28);
            return smoothstep(0.08, 0.0, d);
          } else if (h < 0.75) {
            // bracket
            float v = smoothstep(0.03, 0.0, abs(abs(cell.x)-0.28)) * smoothstep(0.36, 0.15, abs(cell.y));
            return v;
          } else {
            // triangle
            float v = max(abs(cell.x)*0.9 + cell.y, abs(cell.y+0.2)-0.2);
            return smoothstep(0.12, 0.02, 0.22 - v);
          }
        }

        float flow(vec2 p, float t, float seed){
          // liquid-like flow field
          float a = 0.0;
          p += 0.12*sin(vec2(p.y, p.x)*2.1 + t*0.6 + seed);
          float v = 0.4 + 0.3*sin(p.x*3.1 + t*0.5 + seed) + 0.3*cos(p.y*2.7 - t*0.4 + seed*1.7);
          return clamp(v,0.0,1.0);
        }

        float asciiBgI(vec2 uv, int idxI){
          // 20 unique variants driven by index, infused with liquid modulation akin to Zerebro
          float idx = float(idxI);
          float seed = hash11(idx*17.0+3.0)*6.2831;
          float gridScale = mix(5.0, 9.0, fract(idx*0.37));
          float warp = mix(0.03, 0.12, fract(idx*0.51));
          vec2 wuv = uv;
          // subtle domain warp
          wuv += warp * vec2(sin(uv.y*3.1 + uTime*0.7 + seed), cos(uv.x*2.7 - uTime*0.6 + seed));

          // grid
          vec2 g = (wuv+1.0)*gridScale;
          vec2 gid = floor(g);
          vec2 cell = fract(g)-0.5;
          // glyph choice varies per cell and index
          float h = hash12(gid + vec2(idx, seed));
          float glyph = asciiGlyph(cell, h);

          // liquid modulation reminiscent of genesis style
          float liq = flow(uv*1.3, uTime*(0.6+0.3*fract(idx*0.23)), seed);
          float pulse = 0.4 + 0.6*liq;
          float ring = smoothstep(0.65, 0.1, length(uv + 0.1*sin(seed))) * 0.25;
          float v = glyph * pulse + ring;
          return clamp(v, 0.0, 1.0);
        }

        // Zerebro background: liquid gradients with iridescent waves
        float zerebroBgI(vec2 uv, int idxI){
          // Distinct families across indices for stronger variation
          float i = float(idxI);
          float seed = hash11(i*23.0+1.0);
          float r = length(uv);
          int fam = int(mod(i, 5.0));
          float v = 0.0;
          if (fam==0) {
            // Concentric rings + gentle swirl
            float kRing = mix(8.0, 18.0, fract(i*0.19));
            float speed = 0.9 + 0.8*fract(i*0.21);
            float rings = 0.5 + 0.5*sin(r*kRing - uTime*speed + i);
            float swirl = 0.2*sin(uv.x*6.0 + uTime*1.2) + 0.2*sin(uv.y*7.0 - uTime*1.0);
            v = rings*0.55 + swirl*0.35;
          } else if (fam==1) {
            // Vortex spiral
            vec2 p = uv;
            float theta = atan(p.y, p.x);
            float rr = length(p);
            float arms = mix(3.0, 6.0, fract(i*0.27));
            float spiral = 0.6 + 0.4*sin(theta*arms + rr*18.0 - uTime*2.0);
            float wobble = 0.2*sin(rr*10.0 + uTime*1.3);
            v = spiral*0.6 + wobble*0.4;
          } else if (fam==2) {
            // Lissajous flow
            float ax = mix(3.0, 9.0, fract(i*0.31));
            float ay = mix(4.0, 10.0, fract(i*0.33));
            vec2 q = uv + 0.12*sin(vec2(uv.y*ay, uv.x*ax) + uTime*vec2(1.0, -1.2) + seed);
            float flow = 0.4 + 0.6*(sin(q.x*8.0 + uTime*1.7) * cos(q.y*9.0 - uTime*1.3));
            v = flow;
          } else if (fam==3) {
            // Radial spokes + ripples
            float spokes = 0.5 + 0.5*cos(atan(uv.y,uv.x)*float(10 + int(i)) + uTime*1.4);
            float rip = 0.5 + 0.5*sin(r*22.0 - uTime*1.8 + seed);
            v = spokes*0.5 + rip*0.5;
          } else {
            // Warped liquid noise bands
            float ax = mix(5.0, 12.0, fract(i*0.41));
            float ay = mix(6.0, 14.0, fract(i*0.37));
            vec2 w = uv + 0.18*sin(vec2(uv.y*ay, uv.x*ax) + uTime*vec2(0.8, -1.1) + seed);
            float bands = 0.5 + 0.5*sin(w.x*ax + w.y*ay - uTime*1.6 + i);
            v = bands;
          }
          return clamp(v, 0.0, 1.0) * 0.42;
        }

        // Base background: soft gradient with slow waves
        // Base: 6 themed silhouettes
        float sdLine(vec2 p, vec2 a, vec2 b, float r){
          vec2 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0.0, 1.0); return length(pa-ba*h)-r;
        }
        float starburst(vec2 p, int rays, float r1, float r2){
          float a = atan(p.y,p.x); float r = length(p);
          float k = float(rays);
          float m = abs(fract(a/6.28318*k)-0.5)*2.0;
          float rr = mix(r1,r2,m);
          return rr - r;
        }
        float tentacle(vec2 p){
          float r = length(p);
          float a = atan(p.y,p.x);
          float arms = 5.0;
          float w = 0.12 + 0.04*sin(a*arms + uTime*1.1);
          float curve = 0.25 + 0.15*sin(r*8.0 - uTime*1.3);
          return smoothstep(0.0, 0.02, w - abs(curve - r));
        }
        float horns(vec2 p){
          float L = smoothstep(0.05, 0.0, sdLine(p, vec2(-0.2,-0.1), vec2(-0.05,0.35), 0.04));
          float R = smoothstep(0.05, 0.0, sdLine(p, vec2( 0.2,-0.1), vec2( 0.05,0.35), 0.04));
          return clamp(L+R,0.0,1.0);
        }
        float antlers(vec2 p){
          float t = 0.0;
          t += smoothstep(0.04, 0.0, sdLine(p, vec2(-0.3,-0.2), vec2(-0.05,0.3), 0.03));
          t += smoothstep(0.04, 0.0, sdLine(p, vec2( 0.3,-0.2), vec2( 0.05,0.3), 0.03));
          t += smoothstep(0.03, 0.0, sdLine(p, vec2(-0.14,0.12), vec2(-0.28,0.28), 0.02));
          t += smoothstep(0.03, 0.0, sdLine(p, vec2( 0.14,0.12), vec2( 0.28,0.28), 0.02));
          return clamp(t,0.0,1.0);
        }
        float spikes(vec2 p){
          float s = smoothstep(0.0, 0.02, -starburst(p*1.2, 8, 0.15, 0.48));
          return s;
        }
        float vines(vec2 p){
          float v = 0.0; vec2 q=p;
          for(int i=0;i<3;i++){
            q += 0.15*sin(vec2(q.y, q.x)*3.0 + uTime*0.7 + float(i));
            float d = abs(sdLine(q, vec2(-0.8+0.5*float(i), -0.5), vec2(0.8-0.3*float(i), 0.5), 0.03));
            v += smoothstep(0.06, 0.0, d);
          }
          return clamp(v,0.0,1.0);
        }
        float feathers(vec2 p){
          float a = atan(p.y,p.x); float r = length(p);
          float band = smoothstep(0.38, 0.36, r) * smoothstep(0.2, 0.22, r);
          float str = 0.5 + 0.5*sin(a*12.0 + uTime*1.4);
          return band * str;
        }
        float baseBgI(vec2 uv, int idxI){
          int idx = idxI % 6;
          vec2 p = uv;
          float m = 0.0;
          if (idx==0) m = tentacle(p);
          else if (idx==1) m = horns(p);
          else if (idx==2) m = antlers(p);
          else if (idx==3) m = spikes(p);
          else if (idx==4) m = vines(p);
          else m = feathers(p);
          // soft floor to keep subtle motion
          float under = 0.15 + 0.15*sin(uv.y*3.0 + uTime*0.8) + 0.1*sin(uv.x*2.3 - uTime*0.6);
          return clamp(under*0.2 + m, 0.0, 1.0) * 0.35;
        }

        void main(){
          vec2 uv = vUv*2.0-1.0;
          uv.x *= uResolution.x/uResolution.y;

          // Background
          float bgvA = (uBgType==0) ? asciiBgI(uv, uBgIndex) : ((uBgType==1) ? zerebroBgI(uv, uBgIndex) : baseBgI(uv, uBgIndex));
          float bgvB = (uBg2Type<0) ? bgvA : ((uBg2Type==0)? asciiBgI(uv, uBg2Index) : ((uBg2Type==1)? zerebroBgI(uv, uBg2Index) : baseBgI(uv, uBg2Index)));
          float bgMix = clamp(uBlend, 0.0, 1.0);
          float bgv = mix(bgvA, bgvB, bgMix);
          float baseLfo = 0.5+0.5*sin(uTime*0.4);
          float baseLfoB = 0.5+0.5*sin(uTime*0.6);
          float biasA = baseLfo;
          if (uBgType==1) { // zerebro per-index bias
            float ii = float(uBgIndex);
            biasA = fract(0.13*ii + baseLfo*0.7);
          }
          float biasB = baseLfoB;
          if (uBg2Type==1) {
            float jj = float(uBg2Index);
            biasB = fract(0.17*jj + baseLfoB*0.7);
          }
          vec3 bgColA = mix(uColorA, uColorB, biasA);
          vec3 bgColB = mix(uColorB, uColorA, biasB);
          vec3 bgCol = mix(bgColA, bgColB, bgMix);
          // tint background towards health color to reflect wellbeing visually
          float tintStrength = 0.6; // keeps underlying palette but reflects health tone
          bgCol = mix(bgCol, uHealthColor, tintStrength);
          vec3 outCol = bgCol * bgv;

          float sdf = creatureSDF(uv);
          float eye = eyesMask(uv);

          // high-contrast ink silhouette
          float ink = smoothstep(0.0, -0.003, sdf);

          // neon rim glow
          float rim = smoothstep(0.12, 0.0, abs(sdf));
          float pulse = (0.5+0.5*sin(uTime*2.1)) * (0.4 + 0.8*uEnergy);
          vec3 glow = mix(uColorA, uColorB, 0.5 + 0.5*sin(uTime*0.7));
          vec3 col = vec3(0.0);
          col += glow * rim * (0.2 + 0.8*uWell) * (0.6 + 0.5*pulse);

          // eyes: cut out from silhouette (white/soft)
          float eyeMask = smoothstep(0.0, -0.003, eye);
          vec3 eyeCol = vec3(1.0) * eyeMask * (0.8 + 0.2*uWell);

          // light ripple overlay
          float ripple = sin((uv.y+uv.x*0.5)*12.0 + uTime*3.0) * 0.5 + 0.5;
          ripple *= (0.1 + 0.3*uWell);
          col += glow * ripple * 0.15;

          // compose with silhouette
          vec3 base = outCol + col;
          // draw silhouette as black fill
          base = mix(base, vec3(0.02), ink);
          // add eyes
          base = mix(base, eyeCol, eyeMask);

          // subtle vignette for depth
          float vign = smoothstep(1.2, 0.2, length(uv));
          base *= vign;

          gl_FragColor = vec4(base, 1.0);
        }
      `,
    })

    const mesh = new THREE.Mesh(quad, mat)
    scene.add(mesh)
    matRef.current = mat

    function onResize(){
      renderer.setSize(mount.clientWidth, mount.clientHeight)
      mat.uniforms.uResolution.value.set(mount.clientWidth, mount.clientHeight)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(mount)

    let t=0, raf, last=performance.now()
    function renderOnce(now){
      if (now==null) now = performance.now()
      const dt = Math.min(32, now - last)
      last = now
      t += paused ? 0 : dt/1000
      mat.uniforms.uTime.value = t
      renderer.render(scene, camera)
    }
    function loop(now){
      renderOnce(now)
      if (!paused) raf = requestAnimationFrame(loop)
    }
    if (!paused) raf = requestAnimationFrame(loop); else renderOnce()

    return ()=>{
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
      mount.removeChild(renderer.domElement)
      renderer.dispose(); quad.dispose(); matRef.current = null
      rendererRef.current = null; sceneRef.current = null; cameraRef.current = null
    }
  }, [type, paletteIndex, bgType, bgIndex, bg2Type, bg2Index, paused, pixelRatio])

  // Lightweight uniform updates without re-init
  useEffect(()=>{
    const m = matRef.current; if (!m) return
    m.uniforms.uEnergy.value = energy
  }, [energy])
  useEffect(()=>{
    const m = matRef.current; if (!m) return
    m.uniforms.uWell.value = wellbeing
  }, [wellbeing])
  useEffect(()=>{
    const m = matRef.current; if (!m) return
    if (healthColor && Array.isArray(healthColor)){
      m.uniforms.uHealthColor.value.set(healthColor[0], healthColor[1], healthColor[2])
    }
  }, [healthColor])
  useEffect(()=>{
    const m = matRef.current; if (!m) return
    m.uniforms.uBlend.value = blend
  }, [blend])

  // Update background uniforms dynamically
  useEffect(()=>{
    const m = matRef.current; if (!m) return
    m.uniforms.uBgType.value = (bgType==='ascii'?0:(bgType==='zerebro'?1:2))
    m.uniforms.uBgIndex.value = (bgIndex|0)
  }, [bgType, bgIndex])
  useEffect(()=>{
    const m = matRef.current; if (!m) return
    m.uniforms.uBg2Type.value = bg2Type ? (bg2Type==='ascii'?0:(bg2Type==='zerebro'?1:2)) : -1
    m.uniforms.uBg2Index.value = (bg2Index|0)
  }, [bg2Type, bg2Index])

  // If paused but props change (e.g., blend), render once
  useEffect(()=>{
    if (!paused) return
    const renderer = rendererRef.current
    const scene = sceneRef.current
    const camera = cameraRef.current
    if (renderer && scene && camera){
      renderer.render(scene, camera)
    }
  }, [paused, blend, energy, wellbeing, bgType, bgIndex, bg2Type, bg2Index])

  return <div ref={mountRef} style={{ width:'100%', height, background:'transparent' }} />
}

function typeToId(t){
  const map = ['kitten','fox','dragonling','puppy','owl','bat','wolf','bunny','chameleon','raccoon']
  const idx = map.indexOf(t)
  return idx<0?0:idx
}
