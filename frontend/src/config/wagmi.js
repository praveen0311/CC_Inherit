import { createAppKit } from '@reown/appkit/react';
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import { mainnet, polygon, optimism, arbitrum, base, sepolia, solana, solanaTestnet, solanaDevnet, bitcoin, bitcoinTestnet } from '@reown/appkit/networks';
import { cookieStorage, createStorage } from 'wagmi';

const projectId = process.env.REACT_APP_WALLETCONNECT_PROJECT_ID;

if (!projectId && process.env.NODE_ENV === 'development') {
  throw new Error('REACT_APP_WALLETCONNECT_PROJECT_ID is required. Get one at https://cloud.reown.com');
}

// All supported networks
const evmNetworks = [mainnet, polygon, optimism, arbitrum, base, sepolia];
const allNetworks = [...evmNetworks, solana, solanaTestnet, solanaDevnet, bitcoin, bitcoinTestnet];

// Wagmi adapter as the primary adapter
export const wagmiAdapter = new WagmiAdapter({
  ssr: false,
  projectId,
  networks: evmNetworks,
  storage: createStorage({
    storage: cookieStorage,
  }),
});

// Application metadata — url MUST match domain registered in Reown dashboard
const metadata = {
  name: 'ChainLegacy',
  description: 'Cross-Chain Digital Inheritance Protocol',
  url: typeof window !== 'undefined' ? window.location.origin : 'https://chain-legacy.preview.emergentagent.com',
  icons: [],
};

// Create AppKit — use Wagmi adapter only to avoid multi-adapter conflict
// Solana & Bitcoin wallets still appear via WalletConnect protocol
export const appKit = createAppKit({
  adapters: [wagmiAdapter],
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
});



