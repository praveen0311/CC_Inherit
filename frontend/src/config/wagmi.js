import { createAppKit } from '@reown/appkit/react';
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import { SolanaAdapter } from '@reown/appkit-adapter-solana';
import { mainnet, polygon, optimism, arbitrum, base, sepolia, solana, solanaTestnet, solanaDevnet } from '@reown/appkit/networks';
import { cookieStorage, createStorage } from 'wagmi';

const projectId = process.env.REACT_APP_WALLETCONNECT_PROJECT_ID || 'demo-project-id';

if ((!projectId || projectId === 'demo-project-id') && process.env.NODE_ENV === 'development') {
  console.warn('Using demo Project ID. Get your own at https://cloud.reown.com');
}

// EVM networks
const evmNetworks = [mainnet, polygon, optimism, arbitrum, base, sepolia];

// Solana networks
const solanaNetworks = [solana, solanaTestnet, solanaDevnet];

// All networks combined
const allNetworks = [...evmNetworks, ...solanaNetworks];

// Create Wagmi adapter for EVM chains
export const wagmiAdapter = new WagmiAdapter({
  ssr: false,
  projectId,
  networks: evmNetworks,
  storage: createStorage({
    storage: cookieStorage,
  }),
});

// Create Solana adapter for AppKit
export const solanaAdapter = new SolanaAdapter();

// Application metadata
const metadata = {
  name: 'ChainLegacy',
  description: 'Cross-Chain Digital Inheritance Protocol',
  url: 'https://chain-legacy.preview.emergentagent.com',
  icons: ['https://chain-legacy.preview.emergentagent.com/logo.png'],
};

// Create AppKit modal instance with EVM and Solana support
export const appKit = createAppKit({
  adapters: [wagmiAdapter, solanaAdapter],
  networks: allNetworks,
  projectId,
  metadata,
  features: {
    analytics: false,
    email: false,
    socials: false,
  },
  themeMode: 'light',
  themeVariables: {
    '--w3m-accent': '#2D3B31',
    '--w3m-border-radius-master': '8px',
  },
  enableCoinbase: true,
  enableInjected: true,
  enableWalletConnect: true,
});



