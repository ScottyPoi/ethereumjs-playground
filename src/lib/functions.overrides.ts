import type { ParamKind } from './functions'

// The shape of a partial override — every field is optional
export type FnOverride = {
  description?: string
  returns?: string
  group?: string              // which group label to file it under in the UI
  hidden?: boolean            // set true to exclude noisy internal functions
  params?: {
    [paramName: string]: {
      kind?: ParamKind        // overrides the auto-inferred kind
      description?: string
      exampleValue?: string   // overrides the default placeholder
    }
  }
  insertOverride?: string     // replaces the entire generated insertion snippet
}

// Key format: "@package/name::functionName"
export const overrides: Record<string, FnOverride> = {

//   // ── @ethereumjs/util ──────────────────────────────────────────────

//   '@ethereumjs/util::keccak256': {
//     description: 'Computes the Keccak-256 hash of a byte array. This is the hash function used throughout Ethereum — for addresses, transaction hashes, event signatures, and more.',
//     group: 'Hashing',
//     params: {
//       msg: { kind: 'bytes', exampleValue: `utf8ToBytes('Hello, Ethereum!')` },
//     },
//     insertOverride: `import { keccak256, utf8ToBytes, bytesToHex } from '@ethereumjs/util'

// console.log(bytesToHex(keccak256(utf8ToBytes('Hello, Ethereum!'))))`,
//   },

//   '@ethereumjs/util::privateToAddress': {
//     description: 'Derives the 20-byte Ethereum address from a 32-byte secp256k1 private key by taking the Keccak-256 hash of the public key.',
//     group: 'Address',
//     params: {
//       privateKey: { kind: 'privateKey' },
//     },
//     insertOverride: `import { privateToAddress, hexToBytes, bytesToHex } from '@ethereumjs/util'

// const privateKey = hexToBytes('0x4c0883a69102937d6231471b5dbb6e538eba2ef159d69fd9b8ff3f6e1b5e0b0e')
// console.log(bytesToHex(privateToAddress(privateKey)))`,
//   },

//   '@ethereumjs/util::privateToPublic': {
//     description: 'Derives the 64-byte uncompressed secp256k1 public key from a private key.',
//     group: 'Address',
//     params: { privateKey: { kind: 'privateKey' } },
//   },

//   '@ethereumjs/util::isValidAddress': {
//     description: 'Returns true if the string is a valid Ethereum address (with or without EIP-55 checksum).',
//     group: 'Address',
//     params: { hexAddress: { kind: 'address' } },
//   },

//   '@ethereumjs/util::toChecksumAddress': {
//     description: 'Encodes an Ethereum address with EIP-55 mixed-case checksum.',
//     group: 'Address',
//     params: { hexAddress: { kind: 'address' } },
//   },

//   '@ethereumjs/util::hexToBytes': {
//     description: 'Decodes a 0x-prefixed hex string into a Uint8Array.',
//     group: 'Encoding',
//     params: { hex: { kind: 'hex' } },
//   },

//   '@ethereumjs/util::bytesToHex': {
//     description: 'Encodes a Uint8Array into a 0x-prefixed lowercase hex string.',
//     group: 'Encoding',
//     params: { bytes: { kind: 'bytes' } },
//   },

//   '@ethereumjs/util::utf8ToBytes': {
//     description: 'Encodes a UTF-8 string into a Uint8Array using TextEncoder.',
//     group: 'Encoding',
//     params: { utf8: { kind: 'string' } },
//   },

//   '@ethereumjs/util::bytesToUtf8': {
//     description: 'Decodes a Uint8Array into a UTF-8 string using TextDecoder.',
//     group: 'Encoding',
//     params: { bytes: { kind: 'bytes' } },
//   },

//   '@ethereumjs/util::bigIntToBytes': {
//     description: 'Encodes a BigInt as a minimal big-endian Uint8Array.',
//     group: 'Encoding',
//     params: { value: { kind: 'bigint' } },
//   },

//   '@ethereumjs/util::bytesToBigInt': {
//     description: 'Decodes a big-endian Uint8Array into a BigInt.',
//     group: 'Encoding',
//     params: { bytes: { kind: 'bytes' } },
//   },

//   '@ethereumjs/util::formatEther': {
//     description: 'Formats a wei amount (bigint) as a human-readable ether string.',
//     group: 'Units',
//     params: { wei: { kind: 'bigint', exampleValue: '1_500_000_000_000_000_000n' } },
//     insertOverride: `import { formatEther } from '@ethereumjs/util'

// console.log(formatEther(1_500_000_000_000_000_000n))`,
//   },

//   '@ethereumjs/util::parseEther': {
//     description: 'Parses a decimal ether string into a wei bigint.',
//     group: 'Units',
//     params: { ether: { kind: 'string', exampleValue: `'1.5'` } },
//     insertOverride: `import { parseEther } from '@ethereumjs/util'

// console.log(parseEther('1.5'))`,
//   },

//   // ── @ethereumjs/rlp ───────────────────────────────────────────────

//   '@ethereumjs/rlp::encode': {
//     description: 'RLP-encodes a string, Uint8Array, number, or nested array of those types.',
//     group: 'RLP',
//     insertOverride: `import { encode } from '@ethereumjs/rlp'
// import { bytesToHex } from '@ethereumjs/util'

// console.log(bytesToHex(encode(['hello', 'world', [1, 2, 3]])))`,
//   },

//   '@ethereumjs/rlp::decode': {
//     description: 'Decodes an RLP-encoded Uint8Array back into its original nested structure.',
//     group: 'RLP',
//     params: { input: { kind: 'bytes' } },
//   },

//   // ── Hide internal / low-level functions you don't want surfaced ───

//   '@ethereumjs/util::assertIsArray':    { hidden: true },
//   '@ethereumjs/util::assertIsBuffer':   { hidden: true },
//   '@ethereumjs/util::assertIsHexString':{ hidden: true },
//   '@ethereumjs/util::validateNoLeadingZeroes': { hidden: true },
}