import { useState, useCallback } from 'react';
import {
  fetchBlockByDate,
  fetchBlockInfo,
  fetchBalances,
  fetchPrices,
  fetchTokens,
  fetchVesuPositions,
} from '../lib/api';
import { formatBalance } from '../lib/formatting';
import type { TokenInfo, TokenBalance, VesuPosition, StatementData } from '../lib/types';
import type { Step } from '../components/ProgressStepper';

const STEP_LABELS = [
  'Resolving block',
  'Fetching wallet balances',
  'Fetching Vesu positions',
  'Fetching historical prices',
  'Building statement',
];

function makeSteps(activeIndex: number): Step[] {
  return STEP_LABELS.map((label, i) => ({
    label,
    status: i < activeIndex ? 'done' : i === activeIndex ? 'active' : 'pending',
  }));
}

export function useStatement() {
  const [accountAddress, setAccountAddress] = useState('');
  const [accountLabel, setAccountLabel] = useState('');
  const [date, setDate] = useState('');
  const [blockNumber, setBlockNumber] = useState<number | null>(null);
  const [useManualBlock, setUseManualBlock] = useState(false);
  const [currency, setCurrency] = useState('usd');
  const [tokens, setTokens] = useState<TokenInfo[]>([]);
  const [selectedTokens, setSelectedTokens] = useState<Set<string>>(new Set());

  const [statement, setStatement] = useState<StatementData | null>(null);
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadTokens = useCallback(async () => {
    const t = await fetchTokens();
    setTokens(t);
    // Auto-select top tokens by default
    const defaultSymbols = new Set(['ETH', 'STRK', 'USDC', 'USDC.e', 'USDT', 'DAI', 'WBTC']);
    const defaults = t.filter((tk) => defaultSymbols.has(tk.symbol));
    setSelectedTokens(new Set(defaults.map((tk) => tk.address)));
  }, []);

  const generateStatement = useCallback(async () => {
    setLoading(true);
    setError(null);
    setStatement(null);
    setSteps(makeSteps(0));

    try {
      let resolvedBlock: number;
      let blockTimestamp: number;
      let resolvedDate = date;

      // Step 0: Resolve block
      if (!useManualBlock) {
        if (!date) throw new Error('Please select a date');
        const blockData = await fetchBlockByDate(date);
        resolvedBlock = blockData.blockNumber;
        blockTimestamp = blockData.timestamp;
      } else {
        if (!blockNumber) throw new Error('Please enter a block number');
        const blockData = await fetchBlockInfo(blockNumber);
        resolvedBlock = blockData.blockNumber;
        blockTimestamp = blockData.timestamp;
        resolvedDate = new Date(blockTimestamp * 1000)
          .toISOString()
          .split('T')[0];
      }

      // Step 1: Fetch wallet balances
      setSteps(makeSteps(1));
      const activeTokens = tokens.filter((t) => selectedTokens.has(t.address));
      if (activeTokens.length === 0)
        throw new Error('Please select at least one token');

      const rawBalances = await fetchBalances(
        accountAddress,
        resolvedBlock,
        activeTokens.map((t) => t.address),
      );

      // Step 2: Fetch Vesu positions
      setSteps(makeSteps(2));
      const rawVesuPositions = await fetchVesuPositions(
        accountAddress,
        resolvedBlock,
      );

      // Step 3: Fetch historical prices
      setSteps(makeSteps(3));
      // Collect coingecko IDs from both wallet tokens and Vesu underlying assets
      const coingeckoIds = new Set(activeTokens.map((t) => t.coingeckoId));
      for (const pos of rawVesuPositions) {
        const underlying = tokens.find(
          (t) => t.address.toLowerCase() === pos.asset.address.toLowerCase(),
        );
        if (underlying) coingeckoIds.add(underlying.coingeckoId);
      }
      const prices = await fetchPrices(
        resolvedDate,
        currency,
        [...coingeckoIds],
      );

      // Step 4: Build statement
      setSteps(makeSteps(4));

      const balances: TokenBalance[] = activeTokens.map((token) => {
        const raw = rawBalances[token.address] || '0';
        const formatted = formatBalance(raw, token.decimals);
        const price = prices[token.coingeckoId] ?? null;
        const numericBalance = parseFloat(formatted);
        const fiatValue =
          price !== null && numericBalance > 0 ? numericBalance * price : null;
        return {
          token,
          rawBalance: raw,
          formattedBalance: formatted,
          fiatValue,
          price,
        };
      });

      const vesuPositions: VesuPosition[] = rawVesuPositions.map((pos) => {
        // Use underlying asset balance (converted from vToken shares) with asset decimals
        const formatted = formatBalance(pos.underlyingBalance, pos.asset.decimals);
        const underlyingToken = tokens.find(
          (t) => t.address.toLowerCase() === pos.asset.address.toLowerCase(),
        );
        const price = underlyingToken
          ? prices[underlyingToken.coingeckoId] ?? null
          : null;
        const numericBalance = parseFloat(formatted);
        const fiatValue =
          price !== null && numericBalance > 0 ? numericBalance * price : null;
        return {
          ...pos,
          formattedBalance: formatted,
          fiatValue,
          price,
        };
      });

      const filteredBalances = balances.filter(
        (b) => b.fiatValue !== null && b.fiatValue >= 0.01,
      );
      const filteredVesu = vesuPositions.filter(
        (p) => p.fiatValue !== null && p.fiatValue >= 0.01,
      );

      const totalFiatValue =
        filteredBalances.reduce((sum, b) => sum + (b.fiatValue ?? 0), 0) +
        filteredVesu.reduce((sum, p) => sum + (p.fiatValue ?? 0), 0);

      setStatement({
        accountAddress,
        accountLabel: accountLabel || 'My Wallet',
        date: resolvedDate,
        blockNumber: resolvedBlock,
        blockTimestamp,
        currency,
        balances: filteredBalances,
        vesuPositions: filteredVesu,
        totalFiatValue,
        generatedAt: new Date().toISOString(),
      });

      setSteps(makeSteps(5)); // all done
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [
    accountAddress,
    accountLabel,
    date,
    blockNumber,
    useManualBlock,
    currency,
    tokens,
    selectedTokens,
  ]);

  return {
    accountAddress,
    setAccountAddress,
    accountLabel,
    setAccountLabel,
    date,
    setDate,
    blockNumber,
    setBlockNumber,
    useManualBlock,
    setUseManualBlock,
    currency,
    setCurrency,
    tokens,
    selectedTokens,
    setSelectedTokens,
    loadTokens,
    generateStatement,
    statement,
    loading,
    steps,
    error,
  };
}
