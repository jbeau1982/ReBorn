export function randomHash(seed=''){
  let x = 2166136261
  for (let i=0;i<seed.length;i++){
    x ^= seed.charCodeAt(i)
    x = Math.imul(x, 16777619)
  }
  x = (x>>>0).toString(16)
  return '0x' + x.padStart(64, '0')
}
