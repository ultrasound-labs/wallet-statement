import type { TokenInfo } from '../lib/types';

interface Props {
  tokens: TokenInfo[];
  selectedTokens: Set<string>;
  onSelectionChange: (v: Set<string>) => void;
}

export default function TokenSelector({
  tokens,
  selectedTokens,
  onSelectionChange,
}: Props) {
  const allSelected = tokens.length > 0 && tokens.every((t) => selectedTokens.has(t.address));

  function toggleAll() {
    if (allSelected) {
      onSelectionChange(new Set());
    } else {
      onSelectionChange(new Set(tokens.map((t) => t.address)));
    }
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
    <div className="form-group">
      <label>Tokens</label>
      <div className="token-list">
        <label className="token-item select-all">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
          />
          <span>{allSelected ? 'Deselect All' : 'Select All'}</span>
        </label>
        {tokens.map((token) => (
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
  );
}
