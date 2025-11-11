// Map a ReBorn genome JSON (simplified) to renderer props
// Input genome shape aligns with earlier spec (subset used here)
export function mapGenomeToRenderProps(genome){
  const energy = clamp01((genome?.state?.energy ?? 60)/100)
  const emotion = (genome?.state?.emotion ?? 'CALM').toUpperCase()
  const motionSpeedBase = {
    CALM: 0.45,
    ELATED: 0.75,
    ANGRY: 0.9,
    SAD: 0.35,
    CURIOUS: 0.6,
  }[emotion] ?? 0.55

  const complexity = clamp01((genome?.visual?.complexity ?? 50)/100)
  const palette = (genome?.visual?.palette ?? ['#0ff5ff','#7200ff','#ffffff'])
  const accessories = (genome?.accessories ?? []).map(a=>({ id: a.id, count: a.count||1 }))
  return {
    energy,
    emotionSpeed: motionSpeedBase,
    complexity,
    palette,
    accessories,
    emotion,
  }
}

function clamp01(x){ return Math.max(0, Math.min(1, x)) }
