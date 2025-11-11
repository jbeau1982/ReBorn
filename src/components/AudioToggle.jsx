import { useEffect, useRef, useState } from 'react'

export default function AudioToggle(){
  const audioRef = useRef(null)
  const [on, setOn] = useState(false)
  const [mode, setMode] = useState('ambient') // 'ambient' | 'celestial'
  const ambient = import.meta.env.VITE_AMBIENT_URL || 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_5b580b0f40.mp3?filename=ambient-110253.mp3'
  const celestial = import.meta.env.VITE_CELESTIAL_URL || 'https://cdn.pixabay.com/download/audio/2022/03/28/audio_4dd2a2b1a3.mp3?filename=ethereal-112199.mp3'
  const src = mode==='celestial' ? celestial : ambient

  useEffect(()=>{
    const a = audioRef.current
    if (!a) return
    a.volume = 0.35
    if (on){
      a.play().catch(()=>{})
    } else {
      a.pause()
    }
  }, [on])

  // When switching modes, reload the source and keep playback state
  useEffect(()=>{
    const a = audioRef.current
    if (!a) return
    a.load()
    if (on){
      a.play().catch(()=>{})
    }
  }, [mode])

  return (
    <div className="flex items-center gap-2">
      <audio ref={audioRef} loop src={src} />
      <button
        onClick={()=> setOn(v=>!v)}
        className={
          "px-3 py-1.5 rounded border text-sm transition-shadow " +
          (on ? "bg-bdag-accent/20 border-bdag-accent/40 shadow-[0_0_20px_rgba(34,211,238,0.25)]" : "bg-white/5 border-white/10")
        }
        aria-pressed={on}
      >{on ? 'Music: On' : 'Music: Off'}</button>
      <button
        onClick={()=> setMode(m=> m==='ambient' ? 'celestial' : 'ambient')}
        className="px-3 py-1.5 rounded border text-sm bg-white/5 border-white/10 hover:bg-white/10"
        aria-label="Toggle music mode"
      >Mode: {mode==='ambient' ? 'Ambient' : 'Celestial'}</button>
    </div>
  )
}
