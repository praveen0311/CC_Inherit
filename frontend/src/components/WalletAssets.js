import React, { useState, useEffect } from 'react';
import { useAccount, useBalance, useReadContracts, useChainId } from 'wagmi';
import { useAppKitAccount, useAppKitNetwork } from '@reown/appkit/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { formatUnits } from 'viem';
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';

// Common ERC-20 tokens by chain
const CHAIN_TOKENS = {
  1: [ // Ethereum Mainnet
    { address: '0xdac17f958d2ee523a2206206994597c13d831ec7', symbol: 'USDT', decimals: 6 },
    { address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', symbol: 'USDC', decimals: 6 },
    { address: '0x6b175474e89094c44da98b954eedeac495271d0f', symbol: 'DAI', decimals: 18 },
    { address: '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599', symbol: 'WBTC', decimals: 8 },
  ],
  137: [ // Polygon
    { address: '0xc2132d05d31c914a87c6611c10748aeb04b58e8f', symbol: 'USDT', decimals: 6 },
    { address: '0x2791bca1f2de4661ed88a30c99a7a9449aa84174', symbol: 'USDC', decimals: 6 },
    { address: '0x8f3cf7ad23cd3cadbd9735aff958023239c6a063', symbol: 'DAI', decimals: 18 },
  ],
  11155111: [ // Sepolia
    { address: '0x7169d38820dfd117c3fa1f22a697dba58d90ba06', symbol: 'USDT', decimals: 6 },
  ],
};

const ERC20_ABI = [
  {
    type: 'function',
    name: 'balanceOf',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ type: 'uint256' }],
  },
];

export function WalletAssets({ onAssetsLoaded }) {
  const { address: evmAddress } = useAccount();
  const { address, isConnected, caipAddress } = useAppKitAccount();
  const { caipNetwork } = useAppKitNetwork();
  const chainId = useChainId();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);

  // Determine chain type from CAIP network
  // CAIP format: namespace:reference (e.g., eip155:1, solana:mainnet, bip122:000000...)
  const getChainType = () => {
    if (!caipAddress) return 'evm';
    const namespace = caipAddress.split(':')[0];
    if (namespace === 'solana') return 'solana';
    if (namespace === 'bip122') return 'bitcoin';
    return 'evm';
  };

  const chainType = getChainType();

  // Fetch EVM native currency balance
  const { data: nativeBalance, isLoading: nativeLoading } = useBalance({
    address: evmAddress,
    query: {
      enabled: isConnected && chainType === 'evm' && !!evmAddress,
    },
  });

  // Get tokens for current chain
  const tokens = CHAIN_TOKENS[chainId] || [];

  // Fetch ERC-20 token balances
  const { data: tokenBalances, isLoading: tokensLoading } = useReadContracts({
    contracts: tokens.map(token => ({
      address: token.address,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [evmAddress],
      chainId: chainId,
    })),
    query: {
      enabled: isConnected && chainType === 'evm' && tokens.length > 0 && !!evmAddress,
    },
  });

  // Fetch Solana balance
  useEffect(() => {
    async function fetchSolanaBalance() {
      if (!isConnected || chainType !== 'solana' || !address) {
        return;
      }
      
      setLoading(true);
      try {
        // Get RPC URL from network or use default
        const rpcUrl = caipNetwork?.rpcUrls?.default?.http?.[0] || 'https://api.mainnet-beta.solana.com';
        const connection = new Connection(rpcUrl);
        const publicKey = new PublicKey(address);
        const balance = await connection.getBalance(publicKey);
        const solBalance = balance / LAMPORTS_PER_SOL;
        
        const solAssets = solBalance > 0 ? [{
          chain: 'Solana',
          asset_type: 'SOL',
          amount: solBalance.toFixed(4),
          token_address: '',
        }] : [];
        
        setAssets(solAssets);
        if (onAssetsLoaded) onAssetsLoaded(solAssets);
      } catch (error) {
        console.error('Error fetching Solana balance:', error);
        setAssets([]);
        if (onAssetsLoaded) onAssetsLoaded([]);
      } finally {
        setLoading(false);
      }
    }

    if (chainType === 'solana') {
      fetchSolanaBalance();
    }
  }, [isConnected, chainType, address, caipNetwork, onAssetsLoaded]);

  // Fetch Bitcoin balance
  useEffect(() => {
    async function fetchBitcoinBalance() {
      if (!isConnected || chainType !== 'bitcoin' || !address) return;
      
      setLoading(true);
      try {
        const response = await fetch(`https://mempool.space/api/address/${address}/utxo`);
        const utxos = await response.json();
        const totalSatoshis = utxos.reduce((sum, utxo) => sum + utxo.value, 0);
        const btcBalance = totalSatoshis / 100000000;
        
        if (btcBalance > 0) {
          const btcAssets = [{
            chain: 'Bitcoin',
            asset_type: 'BTC',
            amount: btcBalance.toString(),
            token_address: '',
          }];
          setAssets(btcAssets);
          if (onAssetsLoaded) onAssetsLoaded(btcAssets);
        }
      } catch (error) {
        console.error('Error fetching Bitcoin balance:', error);
      } finally {
        setLoading(false);
      }
    }

    if (chainType === 'bitcoin') {
      fetchBitcoinBalance();
    }
  }, [isConnected, chainType, address, onAssetsLoaded]);

  // Process EVM assets
  useEffect(() => {
    if (!isConnected || chainType !== 'evm') {
      if (chainType === 'evm') {
        setAssets([]);
        if (onAssetsLoaded) onAssetsLoaded([]);
      }
      return;
    }

    if (!nativeBalance) return;

    const assetList = [];

    // Add native currency if balance > 0
    if (nativeBalance && parseFloat(nativeBalance.formatted) > 0) {
      assetList.push({
        chain: getChainName(chainId),
        asset_type: nativeBalance.symbol,
        amount: nativeBalance.formatted,
        token_address: '',
      });
    }

    // Add ERC-20 tokens with non-zero balances
    if (tokenBalances && !tokensLoading) {
      tokenBalances.forEach((result, index) => {
        if (result.status === 'success' && result.result) {
          const token = tokens[index];
          const balance = result.result;
          const formatted = formatUnits(balance, token.decimals);
          
          if (parseFloat(formatted) > 0) {
            assetList.push({
              chain: getChainName(chainId),
              asset_type: token.symbol,
              amount: formatted,
              token_address: token.address,
            });
          }
        }
      });
    }

    setAssets(assetList);
    if (onAssetsLoaded) onAssetsLoaded(assetList);
  }, [nativeBalance, tokenBalances, isConnected, chainId, chainType, tokens, tokensLoading, onAssetsLoaded]);

  const getChainName = (id) => {
    const names = {
      1: 'Ethereum',
      137: 'Polygon',
      10: 'Optimism',
      42161: 'Arbitrum',
      8453: 'Base',
      11155111: 'Sepolia',
    };
    return names[id] || 'Unknown';
  };

  if (!isConnected) {
    return (
      <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid="wallet-not-connected">
        <CardContent className="p-6 text-center">
          <p className="text-[#5C5750]">Connect your wallet to view assets</p>
        </CardContent>
      </Card>
    );
  }

  if (loading || nativeLoading || tokensLoading) {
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
            {assets.map((asset, index) => (
              <div
                key={index}
                className="p-4 bg-[#FDFCFB] rounded-xl border border-[#E5E0D8] flex items-center justify-between"
                data-testid={`asset-item-${index}`}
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
