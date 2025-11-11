import { useMemo, useState } from 'react'
import Button from './ui/Button'
import Card from './ui/Card'

export default function BackgroundPanel({ background, onChange }){
  const base = useMemo(()=> Array.from({length:6}, (_,i)=> ({ id: `base:${i}`, label: `${i+1}`})), [])
  const ascii = useMemo(()=> Array.from({length:20}, (_,i)=> ({ id: `ascii:${i}`, label: `${i+1}`})), [])
  const zerebro = useMemo(()=> Array.from({length:10}, (_,i)=> ({ id: `zerebro:${i}`, label: `${i+1}`})), [])

  const initialCat = (background?.split(':')[0]) || 'ascii'
  const [cat, setCat] = useState(initialCat)
  const items = cat==='base' ? base : (cat==='zerebro' ? zerebro : ascii)

  return (
    <Card className="mt-3 p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs uppercase tracking-wide text-zinc-400">Background</div>
        <div className="flex gap-1">
          {['base','ascii','zerebro'].map(k=> (
            <Button key={k} onClick={()=> setCat(k)} size="sm" variant={cat===k? 'primary':'outline'}>
              {k==='ascii'?'ASCII':(k==='zerebro'?'Zerebro':'Base')}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-1.5">
        {items.map(t => (
          <Button key={t.id}
            onClick={()=> onChange(t.id)}
            size="sm"
            variant={background===t.id? 'primary':'outline'}
            className="h-8"
            aria-label={t.id}
          >{t.label}</Button>
        ))}
      </div>
    </Card>
  )
}
