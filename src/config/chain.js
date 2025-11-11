// BDAG Awakening Testnet chain config for wagmi/viem
export const bdagTestnet = {
  id: 1043,
  name: 'BlockDAG Awakening Testnet',
  nativeCurrency: { name: 'BDAG', symbol: 'BDAG', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://rpc.awakening.bdagscan.com'] },
    public: { http: ['https://rpc.awakening.bdagscan.com'] },
  },
  blockExplorers: {
    default: { name: 'BDAGScan', url: 'https://awakening.bdagscan.com' },
  },
}
