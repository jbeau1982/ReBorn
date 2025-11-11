import { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import BackgroundPanel from './components/BackgroundPanel'
import { useWallet } from './hooks/useWallet'
import { mapGenomeToRenderProps } from './utils/genomeMapper'
import { useMockChain } from './hooks/useMockChain'
import CreatureViewer from './components/CreatureViewer'
import ParallaxBackground from './components/ParallaxBackground'
import AudioToggle from './components/AudioToggle'
import { useReBornContract } from './hooks/useReBornContract'
import MergePanel from './components/MergePanel'
import Button from './components/ui/Button'
import Card from './components/ui/Card'

export default function App() {
  const { address, connectInjected, connectQr } = useWallet()
  const { state, feed, evolve } = useMockChain()
  const { contract, mint, evolve: evolveOnChain, buy, sell, merge, updateEnergy } = useReBornContract()
  const [zerebro, setZerebro] = useState(0.7)
  const [background, setBackground] = useState('ascii:0')
  const [bgRipple, setBgRipple] = useState(0)
  const heroWell = 0.85
  const [effectsEnabled, setEffectsEnabled] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [traitFilter, setTraitFilter] = useState('All Traits')
  const [bgFilter, setBgFilter] = useState('All Backgrounds')
  const [showQr, setShowQr] = useState(false)
  const MARKET_CARDS = useMemo(()=>[
    // 24 stable, unique variations with stable tokenIds
    { id:'c1',  tokenId:2001, t:'kitten',     p:0,  energy:0.90, well:0.90, bgType:'ascii',   bgIndex:3,  isMerge:false, editionMax:11, mintNum:1,  ageDays:310 },
    { id:'c2',  tokenId:2002, t:'fox',        p:2,  energy:0.62, well:0.70, bgType:'zerebro', bgIndex:7,  isMerge:true,  editionMax:8,  mintNum:2,  ageDays:120 },
    { id:'c3',  tokenId:2003, t:'dragonling', p:4,  energy:0.80, well:0.65, bgType:'base',    bgIndex:4,  isMerge:false, editionMax:11, mintNum:3,  ageDays:210 },
    { id:'c4',  tokenId:2004, t:'puppy',      p:6,  energy:0.55, well:0.50, bgType:'ascii',   bgIndex:12, isMerge:false, editionMax:11, mintNum:4,  ageDays:45  },
    { id:'c5',  tokenId:2005, t:'owl',        p:8,  energy:0.70, well:0.80, bgType:'zerebro', bgIndex:1,  isMerge:true,  editionMax:8,  mintNum:5,  ageDays:95  },
    { id:'c6',  tokenId:2006, t:'raccoon',    p:9,  energy:0.75, well:0.60, bgType:'base',    bgIndex:2,  isMerge:false, editionMax:11, mintNum:6,  ageDays:260 },
    { id:'c7',  tokenId:2007, t:'wolf',       p:5,  energy:0.85, well:0.72, bgType:'ascii',   bgIndex:17, isMerge:false, editionMax:11, mintNum:7,  ageDays:180 },
    { id:'c8',  tokenId:2008, t:'bunny',      p:3,  energy:0.68, well:0.58, bgType:'base',    bgIndex:5,  isMerge:false, editionMax:11, mintNum:8,  ageDays:330 },
    { id:'c9',  tokenId:2009, t:'chameleon',  p:7,  energy:0.77, well:0.66, bgType:'zerebro', bgIndex:5,  isMerge:true,  editionMax:8,  mintNum:1,  ageDays:75  },
    { id:'c10', tokenId:2010, t:'bat',        p:1,  energy:0.53, well:0.62, bgType:'ascii',   bgIndex:9,  isMerge:false, editionMax:11, mintNum:9,  ageDays:50  },
    { id:'c11', tokenId:2011, t:'puppy',      p:2,  energy:0.81, well:0.74, bgType:'base',    bgIndex:0,  isMerge:false, editionMax:11, mintNum:10, ageDays:140 },
    { id:'c12', tokenId:2012, t:'owl',        p:6,  energy:0.64, well:0.55, bgType:'ascii',   bgIndex:14, isMerge:false, editionMax:11, mintNum:11, ageDays:365 },
    { id:'c13', tokenId:2013, t:'raccoon',    p:4,  energy:0.72, well:0.83, bgType:'zerebro', bgIndex:9,  isMerge:true,  editionMax:8,  mintNum:3,  ageDays:290 },
    { id:'c14', tokenId:2014, t:'kitten',     p:8,  energy:0.59, well:0.49, bgType:'base',    bgIndex:3,  isMerge:false, editionMax:11, mintNum:2,  ageDays:15  },
    { id:'c15', tokenId:2015, t:'fox',        p:0,  energy:0.93, well:0.88, bgType:'ascii',   bgIndex:18, isMerge:false, editionMax:11, mintNum:5,  ageDays:205 },
    { id:'c16', tokenId:2016, t:'dragonling', p:9,  energy:0.66, well:0.71, bgType:'zerebro', bgIndex:0,  isMerge:true,  editionMax:8,  mintNum:6,  ageDays:98  },
    { id:'c17', tokenId:2017, t:'wolf',       p:7,  energy:0.74, well:0.52, bgType:'base',    bgIndex:1,  isMerge:false, editionMax:11, mintNum:9,  ageDays:240 },
    { id:'c18', tokenId:2018, t:'bunny',      p:5,  energy:0.88, well:0.77, bgType:'ascii',   bgIndex:6,  isMerge:false, editionMax:11, mintNum:3,  ageDays:320 },
    { id:'c19', tokenId:2019, t:'chameleon',  p:2,  energy:0.61, well:0.69, bgType:'zerebro', bgIndex:3,  isMerge:true,  editionMax:8,  mintNum:7,  ageDays:60  },
    { id:'c20', tokenId:2020, t:'wolf',       p:1,  energy:0.71, well:0.64, bgType:'ascii',   bgIndex:1,  isMerge:false, editionMax:11, mintNum:4,  ageDays:110 },
    { id:'c21', tokenId:2021, t:'bunny',      p:4,  energy:0.79, well:0.86, bgType:'zerebro', bgIndex:2,  isMerge:true,  editionMax:8,  mintNum:4,  ageDays:200 },
    { id:'c22', tokenId:2022, t:'chameleon',  p:6,  energy:0.67, well:0.57, bgType:'base',    bgIndex:0,  isMerge:false, editionMax:11, mintNum:7,  ageDays:155 },
    { id:'c23', tokenId:2023, t:'bat',        p:3,  energy:0.83, well:0.82, bgType:'zerebro', bgIndex:8,  isMerge:true,  editionMax:8,  mintNum:8,  ageDays:285 },
    { id:'c24', tokenId:2024, t:'raccoon',    p:2,  energy:0.69, well:0.63, bgType:'ascii',   bgIndex:0,  isMerge:false, editionMax:11, mintNum:6,  ageDays:45  },
  ], [])
  function mix(a,b,t){ return a + (b-a)*t }
  function hexToRgb(h){ const s=h.replace('#',''); const n=parseInt(s,16); if (s.length===6){ return [ (n>>16)&255, (n>>8)&255, n&255 ] } else { const r=(n>>8)&15, g=(n>>4)&15, b=n&15; return [ r|(r<<4), g|(g<<4), b|(b<<4) ] } }
  function healthColorFromWellbeing(w){
    const c0 = hexToRgb('#f43f5e');
    const c1 = hexToRgb('#facc15');
    const c2 = hexToRgb('#22c55e');
    const t = Math.max(0, Math.min(1, w))
    let r,g,b
    if (t<0.5){
      const k=t*2; r=mix(c0[0],c1[0],k); g=mix(c0[1],c1[1],k); b=mix(c0[2],c1[2],k)
    } else {
      const k=(t-0.5)*2; r=mix(c1[0],c2[0],k); g=mix(c1[1],c2[1],k); b=mix(c1[2],c2[2],k)
    }
    return [r/255,g/255,b/255]
  }
  function cssFromHealth(arr){ const r=Math.round(arr[0]*255), g=Math.round(arr[1]*255), b=Math.round(arr[2]*255); return `rgb(${r}, ${g}, ${b})` }
  const heroHealthColor = useMemo(()=> healthColorFromWellbeing(heroWell), [heroWell])

  useEffect(()=>{
    const saved = localStorage.getItem('reborn.background')
    if (saved) setBackground(saved)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(()=>{
    localStorage.setItem('reborn.background', background)
  }, [background])
  const baseProps = useMemo(()=> mapGenomeToRenderProps(state.genome), [state.genome])
  const [emotion, setEmotion] = useState('HAPPY')
  const [blockdogVariant, setBlockdogVariant] = useState('v1')
  const [accessories, setAccessories] = useState([])

  return (
    <div className="min-h-screen text-white bg-gradient-to-b from-zinc-950 to-black relative">
      {effectsEnabled && <ParallaxBackground />}
      <header className="px-6 py-4 flex items-center justify-between">
        <div className="text-xl font-semibold tracking-wide">
          <span className="text-bdag-primary">ReBorn</span>
          <span className="text-zinc-500"> • BlockDAG</span>
          <AudioToggle />
          <Button onClick={()=> setEffectsEnabled(v=>!v)} variant="outline" size="md" className="ml-2">
            {effectsEnabled ? 'Effects: On' : 'Effects: Off'}
          </Button>
          <Button onClick={connectInjected} variant="gradient" size="md" className="ml-3">
            {address ? address.slice(0,6)+"…"+address.slice(-4) : 'MetaMask'}
          </Button>
          <div className="relative inline-block ml-2">
            <Button onClick={()=> setShowQr(v=>!v)} variant="outline" size="md">
              Scan QR
            </Button>
            {showQr && (
              <div className="absolute right-0 mt-2 w-64 rounded-lg border border-white/10 bg-black/90 p-3 z-50">
                <div className="text-xs text-zinc-400 mb-2">Scan to open MetaMask</div>
                <div className="aspect-square rounded bg-white/5 flex items-center justify-center overflow-hidden">
                  <img
                    alt="MetaMask QR"
                    className="w-full h-full object-contain"
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent('https://metamask.io/download/')}`}
                  />
                </div>
                <div className="flex items-center justify-between mt-2">
                  <Button onClick={connectQr} size="sm" variant="primary">WalletConnect</Button>
                  <a href="https://metamask.io/download/" target="_blank" rel="noreferrer" className="text-xs text-bdag-primary hover:underline">Open link</a>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="grid lg:grid-cols-2 gap-6 p-6">
        <section className="order-2 lg:order-1">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            ReBorn - Evolutions
          </motion.h1>
          <p className="text-zinc-400 mb-6 max-w-xl italic">
            Where living art meets evolution on BlockDAG.
          </p>
          <Card className="mb-4 p-4">
            <div className="text-sm text-zinc-300 font-semibold mb-1">Overview</div>
            <p className="text-sm text-zinc-400 mb-2">
              ReBorn is a living NFT dApp built on BlockDAG, an EVM-compatible DAG-based Layer 1 blockchain optimized for fast, parallel, and dynamic transactions.
            </p>
            <p className="text-sm text-zinc-400 mb-2">
              Inspired by Pet Rocks, ASCII art, and the vibrant, motion-shifting aesthetic of Zerebro’s art, ReBorn transforms the NFT experience into something alive, evolving, and emotional.
            </p>
            <p className="text-sm text-zinc-400">
              Each ReBorn NFT begins as a minimalistic Living NFT — an evolving digital lifeform composed of luminous ASCII-style art that changes color, motion, and traits through owner interaction. Using BDAG, the native token of the ecosystem, users can feed, accessorize, and merge NFTs to unlock new forms, emotions, and rare generational offspring.
            </p>
          </Card>
          <div className="flex gap-3 mb-3">
            <Button variant="primary">Mint</Button>
            <Button variant="outline" onClick={evolve}>Evolve</Button>
            <a href="#marketplace" className="px-4 py-2 rounded bg-bdag-accent/20 border border-bdag-accent/40 hover:bg-bdag-accent/30 transition-all shadow-[0_0_0_rgba(34,211,238,0)] hover:shadow-[0_0_20px_rgba(34,211,238,0.35)] hover:scale-[1.02]">Explore Marketplace</a>
          </div>
          <div className="text-xs text-zinc-500 mb-6">
            Counter: <span className="text-zinc-300">{state.counter}</span>
            <span className="mx-2">•</span>
            GenomeHash: <span className="font-mono">{state.genomeHash.slice(0,10)}…</span>
          </div>
          <BackgroundPanel background={background} onChange={(id)=>{ setBackground(id); setBgRipple(v=>v+1) }} />
          <div className="mt-2">
            <button
              onClick={async()=>{
                const tokenIdStr = prompt('Apply background to tokenId:')
                if (!tokenIdStr) return
                const tokenId = parseInt(tokenIdStr,10)
                if (Number.isNaN(tokenId)) return alert('Invalid tokenId')
                try{
                  if (!contract.address) return alert('Contract not configured')
                  await updateBackground(tokenId, background)
                  alert('Background update submitted')
                }catch(e){ alert('Update failed: '+ (e?.shortMessage||e?.message||e)) }
              }}
              className="px-3 py-1.5 rounded bg-white/5 border border-white/10 text-sm hover:bg-white/10"
            >Apply Background</button>
          </div>
        </section>

      <section id="merge" className="p-6 pt-0 order-3 lg:order-2">
        <MergePanel />
      </section>
        <Card className="relative overflow-hidden order-1 lg:order-3">
          {(()=>{
            const [bt, biStr] = (background||'ascii:0').split(':')
            const bi = parseInt(biStr||'0',10) || 0
            const bgType = bt==='zerebro' ? 'zerebro' : (bt==='base' ? 'base' : 'ascii')
            return (
              <>
                <motion.div key={background} initial={{ opacity: 0.2, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
                  <CreatureViewer type="kitten" paletteIndex={0} energy={0.7} wellbeing={heroWell} height="60vh" bgType={bgType} bgIndex={bi} healthColor={heroHealthColor} />
                </motion.div>
                <div className="p-3 border-t border-white/10 bg-black/30">
                  <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
                    <span>Wellbeing</span>
                    <span className="text-zinc-300">{Math.round(heroWell*100)}%</span>
                  </div>
                  <div className="h-2 rounded bg-white/5 overflow-hidden">
                    <div className="h-full rounded" style={{ width: `${heroWell*100}%`, background: cssFromHealth(heroHealthColor) }} />
                  </div>
                </div>
              </>
            )
          })()}
          <div key={`r-${bgRipple}`} className="pointer-events-none absolute inset-0">
            <motion.div initial={{ opacity: 0.3, scale: 0.8 }} animate={{ opacity: 0, scale: 1.2 }} transition={{ duration: 0.6 }}
              className="absolute inset-0" style={{ background: 'radial-gradient( circle at 50% 50%, rgba(34,211,238,0.25), rgba(124,58,237,0) 60%)' }} />
          </div>
        </Card>
      </main>

      <section id="marketplace" className="p-6 pt-0">
        <div className="flex items-end justify-between mb-4">
          <h2 className="text-2xl font-semibold">Marketplace</h2>
          <div className="w-full sm:w-auto grid grid-cols-1 sm:flex gap-2 sm:gap-2 mt-2 sm:mt-0">
            <input value={searchQuery} onChange={e=> setSearchQuery(e.target.value)} placeholder="Search NFTs…" className="w-full px-3 py-3 rounded bg-white/5 border border-white/10 focus:outline-none" />
            <select value={traitFilter} onChange={e=> setTraitFilter(e.target.value)} className="w-full sm:w-auto px-3 py-3 rounded bg-white/5 border border-white/10">
              <option>All Traits</option>
              <option>kitten</option>
              <option>fox</option>
              <option>dragonling</option>
              <option>puppy</option>
              <option>owl</option>
              <option>bat</option>
              <option>wolf</option>
              <option>bunny</option>
              <option>chameleon</option>
              <option>raccoon</option>
            </select>
            <select value={bgFilter} onChange={e=> setBgFilter(e.target.value)} className="w-full sm:w-auto px-3 py-3 rounded bg-white/5 border border-white/10">
              <option>All Backgrounds</option>
              <option>Base</option>
              <option>ASCII</option>
              <option>Zerebro</option>
              <option>Hybrid</option>
            </select>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(()=>{
            const all = MARKET_CARDS
            const traitMatches = (c)=> traitFilter==='All Traits' || c.t===traitFilter
            const bgMatches = (c)=> bgFilter==='All Backgrounds' || (bgFilter==='Hybrid'? c.isMerge : (bgFilter.toLowerCase()===c.bgType))
            const text = (searchQuery||'').toLowerCase()
            const searchMatches = (c)=> !text || (`${c.t} #${c.tokenId} ${c.bgType}:${c.bgIndex}`).toLowerCase().includes(text)
            const cards = all.filter((c)=> traitMatches(c) && bgMatches(c) && searchMatches(c))
            function rarityOf(cat){ if (cat==='zerebro') return 3; if (cat==='ascii') return 2; return 1 }
            return cards.map((cfg, i)=>{
              const tokenId = cfg.tokenId
              const healthCol = healthColorFromWellbeing(cfg.well)
              let rarityBase = 40 + rarityOf(cfg.bgType)*20
              if (cfg.isMerge) rarityBase += 5
              const rarity = Math.min(100, Math.round(rarityBase))
              const price = (0.02 + rarity*0.0003).toFixed(3)
              const editionMax = cfg.editionMax
              const mintNum = cfg.mintNum
              const isOffspring = (tokenId % 5) === 0
              const isTwin = isOffspring && ((tokenId % 2) === 0)
              const ageDays = cfg.ageDays
              const ageYears = ageDays / 365
              const rewardBase = 4.0
              const reward = rewardBase * (0.6 + 0.4*cfg.well) * (0.6 + 0.4*(rarity/100)) * (1.0 + 0.5*ageYears)
              const rewardPct = reward.toFixed(2)
              // Karma combines wellbeing, rarity, energy, age, merge status, and background type
              const rN = rarity/100
              const ageN = Math.min(ageYears/3, 1)
              const bgBonus = cfg.bgType==='zerebro' ? 0.03 : (cfg.bgType==='ascii' ? 0.02 : 0.0)
              const mergeBonus = cfg.isMerge ? 0.05 : 0.0
              const karmaBase = 0.4*cfg.well + 0.3*rN + 0.2*cfg.energy + 0.1*ageN + bgBonus + mergeBonus
              const karmaPct = Math.round(Math.max(0, Math.min(1, karmaBase)) * 100)
              return (
                <Card key={i} className="group overflow-hidden">
                  <div className="aspect-video">
                    <CreatureViewer type={cfg.t} paletteIndex={cfg.p} energy={cfg.energy} wellbeing={cfg.well} height="100%" bgType={cfg.bgType} bgIndex={cfg.bgIndex} pixelRatio={1.25} healthColor={healthCol} />
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-zinc-300">ReBorn #{tokenId}</div>
                      <div className="text-xs text-zinc-500">Energy: {Math.round(cfg.energy*100)}%</div>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
                      <div>Karma: <span className="text-zinc-200">{karmaPct}%</span></div>
                      <div className="uppercase tracking-wide">{cfg.bgType}{cfg.isMerge? ' • Hybrid':''}</div>
                    </div>
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                        <span>Wellbeing</span>
                        <span className="text-zinc-300">{Math.round(cfg.well*100)}%</span>
                      </div>
                      <div className="h-1.5 rounded bg-white/5 overflow-hidden">
                        <div className="h-full rounded" style={{ width: `${cfg.well*100}%`, background: cssFromHealth(healthCol) }} />
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <div className="text-zinc-300">Price: <span className="text-bdag-primary">{price} Ξ</span></div>
                      <div className="text-zinc-400">Rarity: <span className="text-zinc-200">{rarity}/100</span></div>
                    </div>
                    <div className="h-1 mt-1 rounded bg-white/5 overflow-hidden">
                      <div className="h-full" style={{ width: `${rarity}%`, background:'linear-gradient(90deg, rgba(59,130,246,0.8), rgba(147,51,234,0.8))' }} />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-400">
                      <div>Age: <span className="text-zinc-300">{ageDays}d</span></div>
                      <div>Rewards: <span className="text-bdag-primary">{rewardPct}%</span></div>
                    </div>
                    <div className="mt-2 text-[11px] text-zinc-400 flex items-center justify-between">
                      <div>{isOffspring ? (isTwin ? 'Twins 1 of 2' : '1 of 1') : `Mint ${mintNum}/${editionMax}`}</div>
                      <div className="uppercase tracking-wide">{cfg.isMerge ? 'Hybrid' : 'Original'}</div>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <Button
                        onClick={async()=>{
                          try{
                            if (!contract.address) return alert('Contract not configured')
                            await buy(tokenId)
                            alert('Buy submitted')
                          }catch(e){ alert('Buy failed: '+ (e?.shortMessage||e?.message||e)) }
                        }}
                        size="sm" variant="primary">Buy</Button>
                      <Button
                        onClick={async()=>{
                          try{
                            if (!contract.address) return alert('Contract not configured')
                            await evolveOnChain(tokenId)
                            alert('Evolve submitted')
                          }catch(e){ alert('Evolve failed: '+ (e?.shortMessage||e?.message||e)) }
                        }}
                        size="sm" variant="outline">Evolve</Button>
                      <Button
                        onClick={async()=>{
                          try{
                            if (!contract.address) return alert('Contract not configured')
                            await merge(tokenId, tokenId+1)
                            alert('Merge submitted')
                          }catch(e){ alert('Merge failed: '+ (e?.shortMessage||e?.message||e)) }
                        }}
                        size="sm" variant="outline">Merge</Button>
                    </div>
                  </div>
                </Card>
              )
            })
          })()}
        </div>
      </section>

      <footer className="px-6 py-8 text-xs text-zinc-500">
        © {new Date().getFullYear()} ReBorn on BlockDAG • Buildathon scaffold
      </footer>
    </div>
  )
}
