import React from 'react';
import { useAppKitNetwork, useAppKitAccount } from '@reown/appkit/react';
import { Badge } from '@/components/ui/badge';
import { Info } from 'lucide-react';

export function NetworkInfo() {
  const { caipNetwork } = useAppKitNetwork();
  const { isConnected, caipAddress } = useAppKitAccount();

  if (!isConnected || !caipAddress) return null;

  // Determine chain type from CAIP address
  const namespace = caipAddress.split(':')[0];
  let chainType = 'EVM';
  let chainColor = 'bg-[#4A6B82]';

  if (namespace === 'solana') {
    chainType = 'Solana';
    chainColor = 'bg-[#9945FF]';
  } else if (namespace === 'bip122') {
    chainType = 'Bitcoin';
    chainColor = 'bg-[#F7931A]';
  }

  return (
    <div className="flex items-center space-x-2" data-testid="network-info">
      <Badge className={`${chainColor} text-white`}>
        {chainType}
      </Badge>
      {caipNetwork?.name && (
        <span className="text-sm text-[#5C5750]">
          {caipNetwork.name}
        </span>
      )}
    </div>
  );
}

export function SupportedWalletsInfo() {
  return (
    <div className="bg-[#F4F1ED] border border-[#E5E0D8] rounded-xl p-6" data-testid="supported-wallets-info">
      <div className="flex items-start space-x-3 mb-4">
        <Info className="w-5 h-5 text-[#2D3B31] mt-0.5" />
        <div>
          <h3 className="font-medium text-[#1C1A17] mb-2">Supported Wallets & Networks</h3>
          <p className="text-sm text-[#5C5750] mb-4">
            Connect any wallet below to import assets into your inheritance vault. Switch networks using the network button in the navbar.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* EVM Wallets */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Badge className="bg-[#4A6B82] text-white text-xs">EVM</Badge>
            <p className="text-sm font-medium text-[#1C1A17]">
              Ethereum, Polygon, Arbitrum, Optimism, Base
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="border-[#E5E0D8]">MetaMask</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Coinbase Wallet</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">WalletConnect</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Trust Wallet</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Rainbow</Badge>
          </div>
          <p className="text-xs text-[#5C5750] mt-1">Detects: Native currency + ERC-20 tokens (USDT, USDC, DAI, WBTC)</p>
        </div>

        {/* Solana Wallets */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Badge className="bg-[#9945FF] text-white text-xs">Solana</Badge>
            <p className="text-sm font-medium text-[#1C1A17]">
              Solana Mainnet, Testnet, Devnet
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="border-[#E5E0D8]">Phantom</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Solflare</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Backpack</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Glow</Badge>
          </div>
          <p className="text-xs text-[#5C5750] mt-1">Detects: SOL + SPL tokens (USDC, USDT, mSOL, JUP, BONK, WETH)</p>
        </div>

        {/* Bitcoin Wallets */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Badge className="bg-[#F7931A] text-white text-xs">Bitcoin</Badge>
            <p className="text-sm font-medium text-[#1C1A17]">
              Bitcoin Mainnet, Testnet
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="border-[#E5E0D8]">Xverse</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Leather</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Phantom BTC</Badge>
          </div>
          <p className="text-xs text-[#5C5750] mt-1">Detects: BTC balance via mempool.space API</p>
        </div>
      </div>
    </div>
  );
}
