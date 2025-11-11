import Button from './ui/Button'
import Card from './ui/Card'

export default function TraitPanel({ trait, onChangeTrait, zerebro=0.6, onChangeZerebro }){
  const types = [
    { id: 'blockdog', label: 'Block Dog' },
    { id: 'human', label: 'Human' },
    { id: 'feline', label: 'Feline' },
    { id: 'avian', label: 'Avian' },
  ]
  return (
    <Card className="mt-3 p-3">
      <div className="text-xs uppercase tracking-wide text-zinc-400 mb-2">Traits</div>
      <div className="flex gap-2 flex-wrap mb-3">
        {types.map(t => (
          <Button key={t.id}
            onClick={()=> onChangeTrait(t.id)}
            size="sm"
            variant={trait===t.id ? 'primary' : 'outline'}
          >{t.label}</Button>
        ))}
      </div>
      <label className="block text-xs text-zinc-400 mb-1">Zerebro Intensity</label>
      <input type="range" min="0" max="1" step="0.05" value={zerebro}
        onChange={e=> onChangeZerebro(parseFloat(e.target.value))}
        className="w-full" />
    </Card>
  )}
