import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from '@react-pdf/renderer';
import type { StatementData } from '../lib/types';
import { formatFiat, formatTimestamp } from '../lib/formatting';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    marginBottom: 2,
  },
  meta: {
    fontSize: 9,
    color: '#555',
    marginBottom: 2,
  },
  address: {
    fontSize: 8,
    color: '#555',
    marginBottom: 2,
    fontFamily: 'Courier',
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginVertical: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1.5,
    borderBottomColor: '#000',
    paddingBottom: 4,
    marginBottom: 2,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ddd',
  },
  totalRow: {
    flexDirection: 'row',
    paddingTop: 8,
    marginTop: 2,
    borderTopWidth: 1.5,
    borderTopColor: '#000',
  },
  colToken: { width: '25%' },
  colBalance: { width: '25%', textAlign: 'right' },
  colPrice: { width: '25%', textAlign: 'right' },
  colValue: { width: '25%', textAlign: 'right' },
  sectionLabel: {
    paddingTop: 10,
    paddingBottom: 4,
    fontWeight: 'bold',
    fontSize: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#999',
    marginBottom: 2,
  },
  bold: { fontWeight: 'bold' },
  headerText: { fontWeight: 'bold', fontSize: 9 },
  mono: { fontFamily: 'Courier', fontSize: 9 },
  footer: {
    marginTop: 30,
    paddingTop: 10,
    borderTopWidth: 0.5,
    borderTopColor: '#ccc',
  },
  footerText: {
    fontSize: 7,
    color: '#999',
    marginBottom: 2,
  },
});

interface Props {
  data: StatementData;
}

export function StatementDocument({ data }: Props) {
  const cur = data.currency.toUpperCase();

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Wallet Statement</Text>
        <Text style={styles.label}>{data.accountLabel}</Text>
        <Text style={styles.address}>{data.accountAddress}</Text>
        <Text style={styles.meta}>
          Date: {data.date} (end of day UTC) | Block: #{data.blockNumber}
        </Text>
        <Text style={styles.meta}>
          Block time: {formatTimestamp(data.blockTimestamp)}
        </Text>
        <Text style={styles.meta}>Display currency: {cur}</Text>

        <View style={styles.divider} />

        <View style={styles.tableHeader}>
          <Text style={[styles.colToken, styles.headerText]}>Token</Text>
          <Text style={[styles.colBalance, styles.headerText]}>Balance</Text>
          <Text style={[styles.colPrice, styles.headerText]}>
            Price ({cur})
          </Text>
          <Text style={[styles.colValue, styles.headerText]}>
            Value ({cur})
          </Text>
        </View>

        {data.balances.map((b) => (
          <View style={styles.tableRow} key={b.token.address}>
            <Text style={styles.colToken}>
              {b.token.symbol} – {b.token.name}
            </Text>
            <Text style={[styles.colBalance, styles.mono]}>
              {b.formattedBalance}
            </Text>
            <Text style={[styles.colPrice, styles.mono]}>
              {b.price !== null
                ? formatFiat(b.price, data.currency)
                : 'N/A'}
            </Text>
            <Text style={[styles.colValue, styles.mono]}>
              {b.fiatValue !== null
                ? formatFiat(b.fiatValue, data.currency)
                : '–'}
            </Text>
          </View>
        ))}

        {data.vesuPositions.length > 0 && (
          <Text style={styles.sectionLabel}>Vesu Lending Positions</Text>
        )}
        {data.vesuPositions.map((p) => (
          <View style={styles.tableRow} key={p.asset.vTokenAddress}>
            <Text style={styles.colToken}>
              {p.asset.symbol} – Vesu · {p.poolName}
            </Text>
            <Text style={[styles.colBalance, styles.mono]}>
              {p.formattedBalance}
            </Text>
            <Text style={[styles.colPrice, styles.mono]}>
              {p.price !== null
                ? formatFiat(p.price, data.currency)
                : 'N/A'}
            </Text>
            <Text style={[styles.colValue, styles.mono]}>
              {p.fiatValue !== null
                ? formatFiat(p.fiatValue, data.currency)
                : '–'}
            </Text>
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={[styles.colToken, styles.bold]}>Total</Text>
          <Text style={styles.colBalance}></Text>
          <Text style={styles.colPrice}></Text>
          <Text style={[styles.colValue, styles.bold, styles.mono]}>
            {formatFiat(data.totalFiatValue, data.currency)}
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Generated: {new Date(data.generatedAt).toUTCString()}
          </Text>
          <Text style={styles.footerText}>
            Network: Starknet mainnet | Prices: CoinGecko historical data
          </Text>
          <Text style={styles.footerText}>
            This statement is generated for informational purposes and may be
            used as supporting documentation. Verify data independently.
          </Text>
        </View>
      </Page>
    </Document>
  );
}
