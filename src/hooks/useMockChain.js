import { useCallback, useMemo, useState } from 'react'
import { sampleGenome } from '../sampleGenome'
import { saveToIpfsStub } from '../utils/ipfsStub'
import { randomHash } from '../utils/hashStub'

/*
  useMockChain
  - Simulates on-chain state with sequencing and genomeHash updates
  - Exposes: state {genome, counter, genomeHash}, feed(), evolve()
*/
export function useMockChain(){
  const [counter, setCounter] = useState(0)
  const [genome, setGenome] = useState(sampleGenome)
  const [genomeHash, setGenomeHash] = useState(randomHash())

  const state = useMemo(()=>({ genome, counter, genomeHash }), [genome, counter, genomeHash])

  const feed = useCallback(async (delta=5)=>{
    const next = Math.min(100, (genome.state.energy ?? 0) + delta)
    const newGenome = { ...genome, state: { ...genome.state, energy: next } }
    const { cid, checksum } = await saveToIpfsStub(newGenome)
    const newHash = randomHash(cid + checksum)
    setGenome(newGenome)
    setCounter(c => c+1)
    setGenomeHash(newHash)
  }, [genome])

  const evolve = useCallback(async ()=>{
    // change palette/complexity/emotion to simulate evolution
    const palettes = [
      ['#0ff5ff','#7200ff','#ffffff'],
      ['#88ffcc','#0044ff','#ffffff'],
      ['#ffd166','#ef476f','#ffffff'],
      ['#8affff','#8a2be2','#ffffff']
    ]
    const pick = palettes[Math.floor(Math.random()*palettes.length)]
    const newGenome = {
      ...genome,
      visual: { ...genome.visual, palette: pick, complexity: Math.min(100, Math.max(0, genome.visual.complexity + (Math.random()*20-10))) },
      state: { ...genome.state, emotion: ['CALM','ELATED','CURIOUS'][Math.floor(Math.random()*3)] }
    }
    const { cid, checksum } = await saveToIpfsStub(newGenome)
    const newHash = randomHash(cid + checksum)
    setGenome(newGenome)
    setCounter(c => c+1)
    setGenomeHash(newHash)
  }, [genome])

  return { state, feed, evolve }
}
