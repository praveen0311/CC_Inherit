import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { useWalletBalances } from '@/hooks/useWalletBalances';

export function WalletAssets({ onAssetsLoaded }) {
  const { assets, isLoading, isConnected, address } = useWalletBalances();

  // Notify parent of asset changes
  React.useEffect(() => {
    if (onAssetsLoaded) onAssetsLoaded(assets);
  }, [assets, onAssetsLoaded]);

  if (!isConnected) {
    return (
      <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid="wallet-not-connected">
        <CardContent className="p-6 text-center">
          <p className="text-[#5C5750]">Connect your wallet to view assets</p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl">
        <CardContent className="p-6 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#2D3B31]" />
          <span className="ml-2 text-[#5C5750]">Loading assets...</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid="wallet-assets">
      <CardHeader>
        <CardTitle className="text-xl font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
          Wallet Assets
        </CardTitle>
        <p className="text-sm text-[#5C5750]">Connected: {address?.slice(0, 6)}...{address?.slice(-4)}</p>
      </CardHeader>
      <CardContent>
        {assets.length === 0 ? (
          <p className="text-[#5C5750] text-center py-4">No assets found in this wallet</p>
        ) : (
          <div className="space-y-3">
            {assets.map((asset) => (
              <div
                key={`${asset.chain}-${asset.asset_type}-${asset.token_address || 'native'}`}
                className="p-4 bg-[#FDFCFB] rounded-xl border border-[#E5E0D8] flex items-center justify-between"
                data-testid={`wallet-asset-${asset.asset_type}`}
              >
                <div>
                  <Badge variant="outline" className="border-[#E5E0D8] mb-2">
                    {asset.chain}
                  </Badge>
                  <p className="font-mono font-bold text-[#1C1A17]">
                    {parseFloat(asset.amount).toFixed(4)} {asset.asset_type}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

