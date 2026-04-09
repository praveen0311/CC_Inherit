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
          <h3 className="font-medium text-[#1C1A17] mb-2">Supported Wallets</h3>
          <p className="text-sm text-[#5C5750] mb-4">
            Connect your wallet to automatically import assets into your inheritance vault
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* EVM Wallets */}
        <div>
          <p className="text-sm font-medium text-[#1C1A17] mb-2">
            EVM Chains (Ethereum, Polygon, Arbitrum, Optimism, Base)
          </p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="border-[#E5E0D8]">MetaMask</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Coinbase Wallet</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">WalletConnect</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Trust Wallet</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Rainbow</Badge>
          </div>
        </div>

        {/* Solana Wallets */}
        <div>
          <p className="text-sm font-medium text-[#1C1A17] mb-2">
            Solana Network
          </p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="border-[#E5E0D8]">Phantom</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Solflare</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Backpack</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Glow</Badge>
          </div>
        </div>

        {/* Bitcoin Wallets - Coming Soon */}
        <div>
          <p className="text-sm font-medium text-[#1C1A17] mb-2">
            Bitcoin Network <span className="text-xs text-[#5C5750]">(Coming Soon)</span>
          </p>
          <div className="flex flex-wrap gap-2 opacity-50">
            <Badge variant="outline" className="border-[#E5E0D8]">Xverse</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Leather</Badge>
            <Badge variant="outline" className="border-[#E5E0D8]">Phantom BTC</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}
