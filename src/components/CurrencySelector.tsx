const CURRENCIES = [
  { code: 'usd', label: 'USD – US Dollar' },
  { code: 'eur', label: 'EUR – Euro' },
  { code: 'chf', label: 'CHF – Swiss Franc' },
  { code: 'gbp', label: 'GBP – British Pound' },
  { code: 'jpy', label: 'JPY – Japanese Yen' },
  { code: 'cny', label: 'CNY – Chinese Yuan' },
];

interface Props {
  currency: string;
  onCurrencyChange: (v: string) => void;
}

export default function CurrencySelector({
  currency,
  onCurrencyChange,
}: Props) {
  return (
    <div className="form-group">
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
    </div>
  );
}
