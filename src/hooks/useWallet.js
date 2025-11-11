import { useAccount, useConnect, useDisconnect } from 'wagmi'

export function useWallet(){
  const { address, isConnected } = useAccount()
  const { connectors, connectAsync, status: connectStatus } = useConnect()
  const { disconnect } = useDisconnect()

  async function connectInjected(){
    try {
      const inj = connectors.find(c => c.id?.includes('injected'))
      if (!inj) throw new Error('Injected connector not available')
      await connectAsync({ connector: inj })
    } catch (e) {
      alert(`Failed to connect: ${e?.message || e}`)
    }
  }

  async function connectQr(){
    try {
      const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID
      if (!projectId) {
        alert('Set VITE_WALLETCONNECT_PROJECT_ID in your .env to enable WalletConnect')
        return
      }
      const wc = connectors.find(c => c.id?.includes('walletConnect'))
      if (!wc) throw new Error('WalletConnect connector not available')
      await connectAsync({ connector: wc })
    } catch (e) {
      alert(`WalletConnect failed: ${e?.message || e}`)
    }
  }

  function disconnectWallet(){
    disconnect()
  }

  return {
    address: address || '',
    isConnected,
    connectInjected,
    connectQr,
    disconnect: disconnectWallet,
    connectStatus,
  }
}
