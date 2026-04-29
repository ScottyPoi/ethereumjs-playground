export type Snippet = {
    group: string
    name: string
    code: string
  }
  
// src/lib/snippets.ts
export const snippets: Snippet[] = [
    {
      group: 'Utilities',
      name: 'Address from private key',
      code: `import { bytesToHex, hexToBytes, privateToAddress, privateToPublic } from '@ethereumjs/util'
  
const privateKey = hexToBytes('0x4c0883a69102937d6231471b5dbb6e538eba2ef159d69fd9b8ff3f6e1b5e0b0e')
  
console.log('Address:   ', bytesToHex(privateToAddress(privateKey)))
console.log('Public key:', bytesToHex(privateToPublic(privateKey)))
  `,
    },
    {
      group: 'Transactions',
      name: 'EIP-1559 tx',
      code: `import { FeeMarketEIP1559Transaction } from '@ethereumjs/tx'
import { Common, Chain, Hardfork } from '@ethereumjs/common'
import { hexToBytes, bytesToHex } from '@ethereumjs/util'
  
const common  = new Common({ chain: Chain.Mainnet, hardfork: Hardfork.London })
const privKey = hexToBytes('0x4c0883a69102937d6231471b5dbb6e538eba2ef159d69fd9b8ff3f6e1b5e0b0e')
  
const signed = FeeMarketEIP1559Transaction.fromTxData({
    chainId:              1n,
    nonce:                0n,
    maxPriorityFeePerGas: 2_000_000_000n,
    maxFeePerGas:         100_000_000_000n,
    gasLimit:             21_000n,
    to:    '0xd3CdA913deB6f4967b2Ef3aa68f5A843b8D0fb4',
    value: 500_000_000_000_000_000n,
}, { common }).sign(privKey)
  
console.log('From:', signed.getSenderAddress().toString())
console.log('Hash:', bytesToHex(signed.hash()))
  `,
    },
  ]