import { useState, useEffect } from 'react';
import { useAccount, useBalance, useReadContracts, useChainId } from 'wagmi';
import { useAppKitAccount, useAppKitNetwork } from '@reown/appkit/react';
import { formatUnits } from 'viem';
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { CHAIN_TOKENS, ERC20_ABI, BTC_SATOSHIS_PER_BTC, getChainName, SPL_TOKEN_PROGRAM_ID, KNOWN_SPL_TOKENS } from '@/constants/chains';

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

  // Solana balance + SPL token fetcher
  useEffect(() => {
    if (!isConnected || chainType !== 'solana' || !address) return;

    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const rpcUrl = caipNetwork?.rpcUrls?.default?.http?.[0] || 'https://api.mainnet-beta.solana.com';
        const connection = new Connection(rpcUrl);
        const publicKey = new PublicKey(address);

        // Fetch native SOL balance
        const solBalance = await connection.getBalance(publicKey);
        const solFormatted = solBalance / LAMPORTS_PER_SOL;

        const solAssets = [];
        if (solFormatted > 0) {
          solAssets.push({ chain: 'Solana', asset_type: 'SOL', amount: solFormatted.toFixed(4), token_address: '' });
        }

        // Fetch SPL token accounts
        try {
          const tokenAccounts = await connection.getParsedTokenAccountsByOwner(
            publicKey,
            { programId: new PublicKey(SPL_TOKEN_PROGRAM_ID) }
          );

          for (const { account } of tokenAccounts.value) {
            const parsed = account.data.parsed.info;
            const mint = parsed.mint;
            const balance = parsed.tokenAmount;

            if (balance.uiAmount && balance.uiAmount > 0) {
              const knownToken = KNOWN_SPL_TOKENS[mint];
              solAssets.push({
                chain: 'Solana',
                asset_type: knownToken ? knownToken.symbol : `SPL-${mint.slice(0, 6)}`,
                amount: balance.uiAmount.toString(),
                token_address: mint,
              });
            }
          }
        } catch (splErr) {
          if (isDev) console.error('SPL token fetch error:', splErr);
        }

        if (!cancelled) setAssets(solAssets);
      } catch (err) {
        if (isDev) console.error('Solana balance error:', err);
        if (!cancelled) setAssets([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [isConnected, chainType, address, caipNetwork]);

  // Bitcoin balance fetcher via mempool.space API
  useEffect(() => {
    if (!isConnected || chainType !== 'bitcoin' || !address) return;

    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        // Fetch address stats (confirmed + unconfirmed)
        const res = await fetch(`https://mempool.space/api/address/${address}`);
        const data = await res.json();

        const confirmedBalance = (data.chain_stats?.funded_txo_sum - data.chain_stats?.spent_txo_sum) || 0;
        const unconfirmedBalance = (data.mempool_stats?.funded_txo_sum - data.mempool_stats?.spent_txo_sum) || 0;
        const totalSatoshis = confirmedBalance + unconfirmedBalance;
        const btcBalance = totalSatoshis / BTC_SATOSHIS_PER_BTC;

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
