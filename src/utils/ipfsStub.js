// Simple IPFS save stub: returns deterministic-looking fake CID and checksum
export async function saveToIpfsStub(json){
  const data = JSON.stringify(json)
  const checksum = sha256Hex(data)
  const cid = 'bafy' + checksum.slice(0, 20)
  await new Promise(r=>setTimeout(r, 50))
  return { cid, checksum }
}

function sha256Hex(str){
  // lightweight hash for demo (NOT cryptographic)
  let h1 = 0x6a09e667, h2 = 0xbb67ae85
  for(let i=0;i<str.length;i++){
    h1 = (h1 ^ str.charCodeAt(i)) + ((h1<<5) - (h1>>>2))
    h2 = (h2 + str.charCodeAt(i)) ^ ((h2<<7) - (h2>>>3))
    h1|=0; h2|=0
  }
  const hex = (n)=> ('00000000'+(n>>>0).toString(16)).slice(-8)
  return hex(h1)+hex(h2)+hex(h1^h2)+hex((h1*2654435761>>>0))
}
