export function formatBalance(rawBalance: string, decimals: number): string {
  const raw = BigInt(rawBalance);
  if (raw === 0n) return '0';
  const divisor = BigInt(10 ** decimals);
  const integerPart = raw / divisor;
  const fractionalPart = raw % divisor;
  const fractionalStr = fractionalPart.toString().padStart(decimals, '0');
  const trimmed = fractionalStr.slice(0, 6).replace(/0+$/, '') || '0';
  if (trimmed === '0' && integerPart === 0n) return '0';
  return `${integerPart}.${trimmed}`;
}

export function formatFiat(value: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatAddress(address: string): string {
  if (address.length <= 14) return address;
  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

export function formatTimestamp(unix: number): string {
  return new Date(unix * 1000).toUTCString();
}
