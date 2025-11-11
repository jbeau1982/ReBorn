// Stubs for contract interactions; replace with real ABIs and RPC when ready
export function useContracts(){
  const core = {
    mint: async () => {},
    feed: async () => {},
    evolve: async () => {},
    updateState: async () => {},
  }
  const protocol = { merge: async () => {} }
  const accessories = { attachAccessory: async () => {} }
  const marketplace = { list: async () => {}, buy: async () => {} }
  return { core, protocol, accessories, marketplace }
}
