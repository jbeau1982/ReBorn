import { useMemo } from 'react'

export default function AccessoryPanel({ accessories, onToggle }){
  const set = useMemo(()=> new Set(accessories.map(a=>a.id)), [accessories])
  const items = [
    { id: 'hat', label: 'Hat' },
    { id: 'ring', label: 'Ring' },
    { id: 'wing', label: 'Wings' },
    { id: 'baseballcap', label: 'Baseball Cap' },
    { id: 'beanie', label: 'Beanie' },
    { id: 'headphones', label: 'Headphones' },
    { id: 'cigarette', label: 'Cigarette' },
    { id: 'pipe', label: 'Pipe' },
  ]
  return (
    <div className="p-3 rounded-lg border border-white/10 bg-black/30">
      <div className="text-xs uppercase tracking-wide text-zinc-400 mb-2">Accessories</div>
      <div className="flex gap-2 flex-wrap">
        {items.map(it=>{
          const active = set.has(it.id)
          return (
            <button key={it.id}
              onClick={()=> onToggle(it.id)}
              className={
                "px-3 py-1.5 rounded text-sm border " +
                (active ? "bg-bdag-primary/20 border-bdag-primary/40" : "bg-white/5 border-white/10")
              }
            >{it.label}</button>
          )
        })}
      </div>
    </div>
  )
}
