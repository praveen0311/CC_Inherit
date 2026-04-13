// Chain ID constants
export const CHAIN_IDS = {
  ETHEREUM: 1,
  POLYGON: 137,
  OPTIMISM: 10,
  ARBITRUM: 42161,
  BASE: 8453,
  SEPOLIA: 11155111,
};

// Bitcoin conversion
export const BTC_SATOSHIS_PER_BTC = 100_000_000;

// Proof of Life
export const PROOF_OF_LIFE_PERIOD_DAYS = 30;
export const PROOF_OF_LIFE_WARNING_DAYS = 7;

// Chain name mapping
export const CHAIN_NAMES = {
  [CHAIN_IDS.ETHEREUM]: 'Ethereum',
  [CHAIN_IDS.POLYGON]: 'Polygon',
  [CHAIN_IDS.OPTIMISM]: 'Optimism',
  [CHAIN_IDS.ARBITRUM]: 'Arbitrum',
  [CHAIN_IDS.BASE]: 'Base',
  [CHAIN_IDS.SEPOLIA]: 'Sepolia',
};

export const getChainName = (id) => CHAIN_NAMES[id] || 'Unknown';

// Common ERC-20 tokens by chain
export const CHAIN_TOKENS = {
  [CHAIN_IDS.ETHEREUM]: [
    { address: '0xdac17f958d2ee523a2206206994597c13d831ec7', symbol: 'USDT', decimals: 6 },
    { address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', symbol: 'USDC', decimals: 6 },
    { address: '0x6b175474e89094c44da98b954eedeac495271d0f', symbol: 'DAI', decimals: 18 },
    { address: '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599', symbol: 'WBTC', decimals: 8 },
  ],
  [CHAIN_IDS.POLYGON]: [
    { address: '0xc2132d05d31c914a87c6611c10748aeb04b58e8f', symbol: 'USDT', decimals: 6 },
    { address: '0x2791bca1f2de4661ed88a30c99a7a9449aa84174', symbol: 'USDC', decimals: 6 },
    { address: '0x8f3cf7ad23cd3cadbd9735aff958023239c6a063', symbol: 'DAI', decimals: 18 },
  ],
  [CHAIN_IDS.SEPOLIA]: [
    { address: '0x7169d38820dfd117c3fa1f22a697dba58d90ba06', symbol: 'USDT', decimals: 6 },
  ],
};

export const ERC20_ABI = [
  {
    type: 'function',
    name: 'balanceOf',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ type: 'uint256' }],
  },
];
