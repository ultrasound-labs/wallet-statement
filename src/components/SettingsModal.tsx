import { useState } from 'react';
import type { TokenInfo } from '../lib/types';

const CURRENCIES = [
  { code: 'usd', label: 'USD' },
  { code: 'eur', label: 'EUR' },
  { code: 'chf', label: 'CHF' },
  { code: 'gbp', label: 'GBP' },
  { code: 'jpy', label: 'JPY' },
  { code: 'cny', label: 'CNY' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  currency: string;
  onCurrencyChange: (v: string) => void;
  tokens: TokenInfo[];
  selectedTokens: Set<string>;
  onSelectionChange: (v: Set<string>) => void;
}

export default function SettingsModal({
  open,
  onClose,
  currency,
  onCurrencyChange,
  tokens,
  selectedTokens,
  onSelectionChange,
}: Props) {
  const [search, setSearch] = useState('');

  if (!open) return null;

  const filtered = search
    ? tokens.filter(
        (t) =>
          t.symbol.toLowerCase().includes(search.toLowerCase()) ||
          t.name.toLowerCase().includes(search.toLowerCase()),
      )
    : tokens;

  const allFilteredSelected =
    filtered.length > 0 &&
    filtered.every((t) => selectedTokens.has(t.address));

  function toggleAllFiltered() {
    const next = new Set(selectedTokens);
    if (allFilteredSelected) {
      for (const t of filtered) next.delete(t.address);
    } else {
      for (const t of filtered) next.add(t.address);
    }
    onSelectionChange(next);
  }

  function toggleToken(address: string) {
    const next = new Set(selectedTokens);
    if (next.has(address)) {
      next.delete(address);
    } else {
      next.add(address);
    }
    onSelectionChange(next);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Settings</h3>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div className="field">
            <label htmlFor="currency">Display Currency</label>
            <select
              id="currency"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>
              Wallet Tokens ({selectedTokens.size}/{tokens.length} selected)
            </label>
            <input
              type="text"
              placeholder="Search tokens..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ marginBottom: '0.5rem' }}
            />
            <div className="token-list">
              <label className="token-item select-all">
                <input
                  type="checkbox"
                  checked={allFilteredSelected}
                  onChange={toggleAllFiltered}
                />
                <span>
                  {allFilteredSelected ? 'Deselect' : 'Select'}{' '}
                  {search ? `${filtered.length} results` : 'All'}
                </span>
              </label>
              {filtered.map((token) => (
                <label key={token.address} className="token-item">
                  <input
                    type="checkbox"
                    checked={selectedTokens.has(token.address)}
                    onChange={() => toggleToken(token.address)}
                  />
                  <span>
                    <strong>{token.symbol}</strong> – {token.name}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
