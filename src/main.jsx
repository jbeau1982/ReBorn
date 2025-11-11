import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { WagmiConfig, createConfig, http } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { bdagTestnet } from './config/chain'
import { walletConnect, injected } from 'wagmi/connectors'

const queryClient = new QueryClient()
const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || ''
const config = createConfig({
  chains: [bdagTestnet],
  transports: {
    [bdagTestnet.id]: http(bdagTestnet.rpcUrls.default.http[0])
  },
  connectors: [
    injected({
      shimDisconnect: true,
    }),
    walletConnect({ projectId, showQrModal: true }),
  ],
})

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <WagmiConfig config={config}>
        <App />
      </WagmiConfig>
    </QueryClientProvider>
  </React.StrictMode>
)
