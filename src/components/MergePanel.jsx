import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import BackgroundPanel from './BackgroundPanel'
import CreatureViewer from './CreatureViewer'
import { useReBornContract } from '../hooks/useReBornContract'
import Button from './ui/Button'
import Card from './ui/Card'

export default function MergePanel(){
  const { contract, mergeBackground } = useReBornContract()
  const [tokenA, setTokenA] = useState('1001')
  const [tokenB, setTokenB] = useState('1002')
  const TYPES = ['kitten','fox','dragonling','puppy','owl','bat','wolf','bunny','chameleon','raccoon']
  const [typeAState, setTypeAState] = useState('kitten')
  const [typeBState, setTypeBState] = useState('fox')
  const [bgA, setBgA] = useState('ascii:1')
  const [bgB, setBgB] = useState('zerebro:2')
  const [blend, setBlend] = useState(0)
  const [animating, setAnimating] = useState(false)
  const [mockMode, setMockMode] = useState(false)
  const [resultId, setResultId] = useState(null)
  const [busy, setBusy] = useState(false)
  function mix(a,b,t){ return a + (b-a)*t }
  function hexToRgb(h){ const s=h.replace('#',''); const n=parseInt(s,16); if (s.length===6){ return [ (n>>16)&255, (n>>8)&255, n&255 ] } else { const r=(n>>8)&15, g=(n>>4)&15, b=n&15; return [ r|(r<<4), g|(g<<4), b|(b<<4) ] } }
  function healthColorFromWellbeing(w){
    const c0 = hexToRgb('#f43f5e');
    const c1 = hexToRgb('#facc15');
    const c2 = hexToRgb('#22c55e');
    const t = Math.max(0, Math.min(1, w))
    let r,g,b
    if (t<0.5){ const k=t*2; r=mix(c0[0],c1[0],k); g=mix(c0[1],c1[1],k); b=mix(c0[2],c1[2],k) }
    else { const k=(t-0.5)*2; r=mix(c1[0],c2[0],k); g=mix(c1[1],c2[1],k); b=mix(c1[2],c2[2],k) }
    return [r/255,g/255,b/255]
  }

  useEffect(()=>{
    if (!animating) return
    let raf, t0
    const loop = (now)=>{
      if (!t0) t0 = now
      const dt = (now - t0)/1000
      const d = Math.min(1, dt/0.9)
      setBlend(d)
      if (d<1) raf = requestAnimationFrame(loop); else setAnimating(false)
    }
    raf = requestAnimationFrame(loop)
    return ()=> cancelAnimationFrame(raf)
  }, [animating])

  const [typeA, idxA] = (bgA||'ascii:0').split(':')
  const [typeB, idxB] = (bgB||'ascii:0').split(':')
  const biA = parseInt(idxA||'0',10)||0
  const biB = parseInt(idxB||'0',10)||0
  const liveType = blend < 0.5 ? typeAState : typeBState

  function rarityOf(cat){
    // higher number dominates
    if (cat==='zerebro') return 3
    if (cat==='ascii') return 2
    return 1
  }
  function computeHybridId(aType, aIdx, bType, bIdx){
    if (aType===bType){
      // choose a stable combined index
      const pick = Math.max(aIdx, bIdx)
      return `${aType}:${pick}`
    }
    // choose dominant by rarity
    const ra = rarityOf(aType), rb = rarityOf(bType)
    if (ra>rb) return `${aType}:${aIdx}`
    if (rb>ra) return `${bType}:${bIdx}`
    // equal fallback (shouldn't happen across categories here)
    return `${aType}:${aIdx}`
  }

  async function onMerge(){
    const a = parseInt(tokenA,10)
    const b = parseInt(tokenB,10)
    if (Number.isNaN(a) || Number.isNaN(b)) return alert('Enter valid token IDs')
    try{
      setBusy(true)
      if (mockMode || !contract.address){
        // mock path: compute a deterministic result and show it
        setAnimating(true); setBlend(0)
        const id = computeHybridId(typeA, biA, typeB, biB)
        setTimeout(()=>{ setResultId(id); setBusy(false); alert(`Mock merge complete. New background: ${id}`) }, 950)
        return
      }
      setAnimating(true)
      setBlend(0)
      await mergeBackground(a,b)
      alert('Merge submitted')
      // optimistic preview until chain confirms
      const id = computeHybridId(typeA, biA, typeB, biB)
      setResultId(id)
    }catch(e){
      console.error(e)
      // fallback to mock to allow UX testing
      const id = computeHybridId(typeA, biA, typeB, biB)
      setResultId(id)
      alert('Merge failed (using mock preview): '+ (e?.shortMessage||e?.message||e))
    }
    finally{ setBusy(false) }
  }

  return (
    <Card className="mt-6 p-3">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-zinc-300">Merge Backgrounds</div>
        <div className="text-xs text-zinc-500">Create Hybrid Realm</div>
      </div>
      <div className="grid lg:grid-cols-3 gap-3">
        <div className="space-y-2">
          <Card className="relative overflow-hidden aspect-[3/2]">
            {/* 50/50 split preview: left half A, right half B */}
            <div className="absolute inset-0" style={{ clipPath: 'inset(0 50% 0 0)' }}>
              <CreatureViewer type="kitten" height="100%" energy={0.65} wellbeing={0.9} bgType={typeA} bgIndex={biA} paused pixelRatio={1.25} healthColor={healthColorFromWellbeing(0.9)} />
            </div>
            <div className="absolute inset-0" style={{ clipPath: 'inset(0 0 0 50%)' }}>
              <CreatureViewer type="kitten" height="100%" energy={0.65} wellbeing={0.9} bgType={typeB} bgIndex={biB} paused pixelRatio={1.25} healthColor={healthColorFromWellbeing(0.9)} />
            </div>
          </Card>
          <label className="block text-xs text-zinc-400">Token A</label>
          <div className="grid grid-cols-2 gap-2">
            <input value={tokenA} onChange={(e)=> setTokenA(e.target.value)} placeholder="e.g. 1001" className="px-3 py-2 rounded bg-white/5 border border-white/10" />
            <select value={typeAState} onChange={e=> setTypeAState(e.target.value)} className="px-3 py-2 rounded bg-white/5 border border-white/10 text-xs">
              {TYPES.map(t=> <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <BackgroundPanel background={bgA} onChange={setBgA} />
        </div>
        <div className="space-y-2">
          <Card className="relative overflow-hidden aspect-[3/2]">
            {/* 50/50 split preview: left half A, right half B (same as A box for clarity) */}
            <div className="absolute inset-0" style={{ clipPath: 'inset(0 50% 0 0)' }}>
              <CreatureViewer type="kitten" height="100%" energy={0.65} wellbeing={0.9} bgType={typeA} bgIndex={biA} paused pixelRatio={1.25} healthColor={healthColorFromWellbeing(0.9)} />
            </div>
            <div className="absolute inset-0" style={{ clipPath: 'inset(0 0 0 50%)' }}>
              <CreatureViewer type="kitten" height="100%" energy={0.65} wellbeing={0.9} bgType={typeB} bgIndex={biB} paused pixelRatio={1.25} healthColor={healthColorFromWellbeing(0.9)} />
            </div>
          </Card>
          <label className="block text-xs text-zinc-400">Token B</label>
          <div className="grid grid-cols-2 gap-2">
            <input value={tokenB} onChange={(e)=> setTokenB(e.target.value)} placeholder="e.g. 1002" className="px-3 py-2 rounded bg-white/5 border border-white/10" />
            <select value={typeBState} onChange={e=> setTypeBState(e.target.value)} className="px-3 py-2 rounded bg-white/5 border border-white/10 text-xs">
              {TYPES.map(t=> <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <BackgroundPanel background={bgB} onChange={setBgB} />
        </div>
        <Card className="relative overflow-hidden">
          <motion.div initial={{ opacity: 0.2, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }} className="relative aspect-[3/2]">
            {/* Backgrounds are blended inside each viewer; we crossfade creature types for hybrid character feel */}
            <div className="absolute inset-0" style={{ opacity: 1 - blend }}>
              <CreatureViewer type={typeAState} energy={0.7} wellbeing={0.85} height="100%"
                bgType={typeA} bgIndex={biA} bg2Type={typeB} bg2Index={biB} blend={blend} paused={!animating} pixelRatio={1.5} healthColor={healthColorFromWellbeing(0.85)} />
            </div>
            <div className="absolute inset-0" style={{ opacity: blend }}>
              <CreatureViewer type={typeBState} energy={0.7} wellbeing={0.85} height="100%"
                bgType={typeA} bgIndex={biA} bg2Type={typeB} bg2Index={biB} blend={blend} paused={!animating} pixelRatio={1.5} healthColor={healthColorFromWellbeing(0.85)} />
            </div>
          </motion.div>
          <div className="absolute inset-0 pointer-events-none">
            <AnimatePresence>
              {animating && (
                <motion.div key="wave" initial={{ opacity: 0.3 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}
                  className="absolute inset-0" style={{ background:'radial-gradient(circle at 50% 50%, rgba(167,139,250,0.25), rgba(34,211,238,0) 60%)' }} />
              )}
            </AnimatePresence>
          </div>
        </Card>
      </div>
      <div className="grid lg:grid-cols-3 gap-3 mt-3">
        <div className="flex items-center gap-3">
          <div className="text-xs text-zinc-500">Blend: {Math.round(blend*100)}%</div>
          <label className="flex items-center gap-2 text-xs text-zinc-400">
            <input type="checkbox" checked={mockMode} onChange={e=> setMockMode(e.target.checked)} /> Mock Merge
          </label>
          <Button onClick={()=>{ setTokenA('1001'); setTokenB('1002') }} size="sm" variant="outline">Fill Temp IDs</Button>
        </div>
        <div className="flex gap-2">
          <Button onClick={()=>{ setBlend(0); setAnimating(true) }} size="sm" variant="outline">Preview Fusion</Button>
          <Button onClick={()=>{ setAnimating(false); setBlend(0.5) }} size="sm" variant="outline">50/50</Button>
          <Button disabled={busy} onClick={onMerge} size="sm" variant="primary">{busy? 'Merging…':'Merge Backgrounds'}</Button>
        </div>
        <Card>
          <div className="text-xs px-2 py-1 text-zinc-400 border-b border-white/10">Result Preview</div>
          <div className="aspect-[3/2] overflow-hidden">
            {(()=>{
              const [rt, rIdxStr] = (resultId||'ascii:0').split(':')
              const rIdx = parseInt(rIdxStr||'0',10)||0
              const mergedType = typeBState // rule: merged character follows Token B species
              return <CreatureViewer type={mergedType} height="100%" energy={0.7} wellbeing={0.85} bgType={rt} bgIndex={rIdx} paused pixelRatio={1.25} healthColor={healthColorFromWellbeing(0.85)} />
            })()}
          </div>
        </Card>
      </div>
    </Card>
  )
}
