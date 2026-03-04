# WalletPal

Generate historical balance statements for Starknet accounts, exportable as PDF for tax documentation.

## Features

- Enter any Starknet account address with a custom label
- Select a past date (end of day UTC) or enter a block number directly
- Choose display currency (USD, EUR, CHF, GBP, JPY, CNY) with historical rates
- Toggle tokens: ETH, STRK, USDC, USDT, DAI, WBTC
- Export as A4 PDF with balances, prices, values, and data source metadata

## Setup

```bash
npm install
```

Optionally add a [CoinGecko demo API key](https://www.coingecko.com/en/api) for better rate limits (30 req/min vs ~10 without):

```bash
cp .env.example .env
# edit .env and add your key
```

## Development

```bash
npm run dev
```

This starts both the Vite frontend (http://localhost:5173) and the Express API server (http://localhost:3001) concurrently. The frontend proxies `/api` requests to the backend.

## How it works

1. **Date → Block**: Binary search over Starknet blocks to find the last block before end-of-day UTC
2. **Balances**: Calls `balanceOf` on each token contract at the resolved block via Starknet RPC
3. **Prices**: Fetches historical prices from CoinGecko for the selected date and currency
4. **PDF**: Generates an A4 statement in-browser using `@react-pdf/renderer`

## Tech stack

- React + Vite + TypeScript (frontend)
- Express + tsx (backend)
- starknet.js v6 via free Nethermind RPC endpoint
- CoinGecko API for historical prices
- @react-pdf/renderer for PDF generation
