import type { StatementData } from '../lib/types';
import { formatFiat, formatTimestamp } from '../lib/formatting';

interface Props {
  statement: StatementData;
}

export default function BalanceTable({ statement }: Props) {
  const cur = statement.currency.toUpperCase();

  return (
    <div className="balance-table">
      <div className="statement-header">
        <h2>Wallet Statement</h2>
        <p className="meta">
          <strong>{statement.accountLabel}</strong>
        </p>
        <p className="meta address">{statement.accountAddress}</p>
        <p className="meta">
          Date: {statement.date} (end of day UTC) &middot; Block #
          {statement.blockNumber}
        </p>
        <p className="meta">
          Block time: {formatTimestamp(statement.blockTimestamp)}
        </p>
      </div>

      <table>
        <thead>
          <tr>
            <th>Token</th>
            <th className="right">Balance</th>
            <th className="right">Price ({cur})</th>
            <th className="right">Value ({cur})</th>
          </tr>
        </thead>
        <tbody>
          {statement.balances.map((b) => (
            <tr key={b.token.address}>
              <td>
                <strong>{b.token.symbol}</strong>
                <span className="token-name"> {b.token.name}</span>
              </td>
              <td className="right mono">{b.formattedBalance}</td>
              <td className="right mono">
                {b.price !== null
                  ? formatFiat(b.price, statement.currency)
                  : 'N/A'}
              </td>
              <td className="right mono">
                {b.fiatValue !== null
                  ? formatFiat(b.fiatValue, statement.currency)
                  : '–'}
              </td>
            </tr>
          ))}
          {statement.vesuPositions.length > 0 && (
            <tr className="section-row">
              <td colSpan={4}>
                <strong>Vesu Lending Positions</strong>
              </td>
            </tr>
          )}
          {statement.vesuPositions.map((p) => (
            <tr key={p.asset.vTokenAddress}>
              <td>
                <strong>{p.asset.symbol}</strong>
                <span className="token-name"> Vesu · {p.poolName}</span>
              </td>
              <td className="right mono">{p.formattedBalance}</td>
              <td className="right mono">
                {p.price !== null
                  ? formatFiat(p.price, statement.currency)
                  : 'N/A'}
              </td>
              <td className="right mono">
                {p.fiatValue !== null
                  ? formatFiat(p.fiatValue, statement.currency)
                  : '–'}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="total-row">
            <td>
              <strong>Total</strong>
            </td>
            <td></td>
            <td></td>
            <td className="right mono">
              <strong>
                {formatFiat(statement.totalFiatValue, statement.currency)}
              </strong>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
