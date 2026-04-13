import { useState, useEffect, useCallback } from 'react';
import { useAccount, useBalance, useReadContracts, useChainId } from 'wagmi';
import { useAppKitAccount, useAppKitNetwork } from '@reown/appkit/react';
import { formatUnits } from 'viem';
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { CHAIN_TOKENS, ERC20_ABI, BTC_SATOSHIS_PER_BTC, getChainName } from '@/constants/chains';

const isDev = process.env.NODE_ENV === 'development';

function getChainType(caipAddress) {
  if (!caipAddress) return 'evm';
  const namespace = caipAddress.split(':')[0];
  if (namespace === 'solana') return 'solana';
  if (namespace === 'bip122') return 'bitcoin';
  return 'evm';
}

export function useWalletBalances() {
  const { address: evmAddress } = useAccount();
  const { address, isConnected, caipAddress } = useAppKitAccount();
  const { caipNetwork } = useAppKitNetwork();
  const chainId = useChainId();

  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);

  const chainType = getChainType(caipAddress);
  const tokens = CHAIN_TOKENS[chainId] || [];

  // EVM native currency balance
  const { data: nativeBalance, isLoading: nativeLoading } = useBalance({
    address: evmAddress,
    query: { enabled: isConnected && chainType === 'evm' && !!evmAddress },
  });

  // EVM ERC-20 token balances
  const { data: tokenBalances, isLoading: tokensLoading } = useReadContracts({
    contracts: tokens.map(token => ({
      address: token.address,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [evmAddress],
      chainId,
    })),
    query: { enabled: isConnected && chainType === 'evm' && tokens.length > 0 && !!evmAddress },
  });

  // Solana balance fetcher
  useEffect(() => {
    if (!isConnected || chainType !== 'solana' || !address) return;

    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const rpcUrl = caipNetwork?.rpcUrls?.default?.http?.[0] || 'https://api.mainnet-beta.solana.com';
        const connection = new Connection(rpcUrl);
        const balance = await connection.getBalance(new PublicKey(address));
        const solBalance = balance / LAMPORTS_PER_SOL;

        if (!cancelled) {
          setAssets(solBalance > 0
            ? [{ chain: 'Solana', asset_type: 'SOL', amount: solBalance.toFixed(4), token_address: '' }]
            : []
          );
        }
      } catch (err) {
        if (isDev) console.error('Solana balance error:', err);
        if (!cancelled) setAssets([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [isConnected, chainType, address, caipNetwork]);

  // Bitcoin balance fetcher
  useEffect(() => {
    if (!isConnected || chainType !== 'bitcoin' || !address) return;

    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const res = await fetch(`https://mempool.space/api/address/${address}/utxo`);
        const utxos = await res.json();
        const btcBalance = utxos.reduce((sum, u) => sum + u.value, 0) / BTC_SATOSHIS_PER_BTC;

        if (!cancelled) {
          setAssets(btcBalance > 0
            ? [{ chain: 'Bitcoin', asset_type: 'BTC', amount: btcBalance.toFixed(8), token_address: '' }]
            : []
          );
        }
      } catch (err) {
        if (isDev) console.error('Bitcoin balance error:', err);
        if (!cancelled) setAssets([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [isConnected, chainType, address]);

  // EVM asset processor
  useEffect(() => {
    if (!isConnected || chainType !== 'evm' || !nativeBalance) {
      if (chainType === 'evm') setAssets([]);
      return;
    }

    const assetList = [];

    if (parseFloat(nativeBalance.formatted) > 0) {
      assetList.push({
        chain: getChainName(chainId),
        asset_type: nativeBalance.symbol,
        amount: nativeBalance.formatted,
        token_address: '',
      });
    }

    if (tokenBalances && !tokensLoading) {
      tokenBalances.forEach((result, i) => {
        if (result.status === 'success' && result.result) {
          const token = tokens[i];
          const formatted = formatUnits(result.result, token.decimals);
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
  }, [nativeBalance, tokenBalances, isConnected, chainId, chainType, tokensLoading, tokens]);

  return {
    assets,
    isLoading: loading || nativeLoading || tokensLoading,
    isConnected,
    address,
    chainType,
  };
}
