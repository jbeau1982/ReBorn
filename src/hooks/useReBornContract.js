import { useMemo } from 'react'
import { useAccount, useWriteContract, useReadContract } from 'wagmi'

export function useReBornContract(){
  const { address } = useAccount()
  const { writeContractAsync } = useWriteContract()

  const contract = useMemo(()=>({
    address: import.meta.env.VITE_REBORN_CORE_ADDRESS,
    abi: JSON.parse(import.meta.env.VITE_REBORN_CORE_ABI || '[]'),
  }), [])

  async function mint(to){
    if (!contract.address) throw new Error('Contract not configured')
    return await writeContractAsync({
      address: contract.address,
      abi: contract.abi,
      functionName: 'mint',
      args: [to || address],
    })
  }

  async function evolve(tokenId){
    if (!contract.address) throw new Error('Contract not configured')
    return await writeContractAsync({
      address: contract.address,
      abi: contract.abi,
      functionName: 'evolve',
      args: [tokenId],
    })
  }

  async function buy(tokenId, value){
    if (!contract.address) throw new Error('Contract not configured')
    return await writeContractAsync({
      address: contract.address,
      abi: contract.abi,
      functionName: 'buy',
      args: [tokenId],
      value,
    })
  }

  async function sell(tokenId, price){
    if (!contract.address) throw new Error('Contract not configured')
    return await writeContractAsync({
      address: contract.address,
      abi: contract.abi,
      functionName: 'sell',
      args: [tokenId, price],
    })
  }

  async function merge(tokenA, tokenB){
    if (!contract.address) throw new Error('Contract not configured')
    return await writeContractAsync({
      address: contract.address,
      abi: contract.abi,
      functionName: 'merge',
      args: [tokenA, tokenB],
    })
  }

  async function updateEnergy(tokenId, energy){
    if (!contract.address) throw new Error('Contract not configured')
    return await writeContractAsync({
      address: contract.address,
      abi: contract.abi,
      functionName: 'updateEnergy',
      args: [tokenId, energy],
    })
  }

  async function transfer(to, tokenId){
    if (!contract.address) throw new Error('Contract not configured')
    return await writeContractAsync({
      address: contract.address,
      abi: contract.abi,
      functionName: 'transferFrom',
      args: [address, to, tokenId],
    })
  }

  async function updateBackground(tokenId, backgroundId){
    if (!contract.address) throw new Error('Contract not configured')
    return await writeContractAsync({
      address: contract.address,
      abi: contract.abi,
      functionName: 'updateBackground',
      args: [tokenId, backgroundId],
    })
  }

  async function mergeBackground(tokenA, tokenB){
    if (!contract.address) throw new Error('Contract not configured')
    return await writeContractAsync({
      address: contract.address,
      abi: contract.abi,
      functionName: 'mergeBackground',
      args: [tokenA, tokenB],
    })
  }

  return { contract, mint, evolve, merge, mergeBackground, updateEnergy, updateBackground, transfer, buy, sell }
}
