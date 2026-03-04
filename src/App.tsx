import { useEffect, useState } from 'react';
import { useStatement } from './hooks/useStatement';
import AddressInput from './components/AddressInput';
import DateBlockPicker from './components/DateBlockPicker';
import SettingsModal from './components/SettingsModal';
import ProgressStepper from './components/ProgressStepper';
import BalanceTable from './components/BalanceTable';
import StatementPreview from './components/StatementPreview';
import './App.css';

function App() {
  const s = useStatement();
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    s.loadTokens();
  }, []);

  const canGenerate =
    s.accountAddress &&
    ((!s.useManualBlock && s.date) || (s.useManualBlock && s.blockNumber)) &&
    s.selectedTokens.size > 0;

  return (
    <div className="app">
      <header>
        <div className="header-row">
          <div>
            <h1>WalletPal</h1>
            <p className="subtitle">
              Historical balance statements for Starknet accounts
            </p>
          </div>
          <button
            className="btn btn-settings"
            onClick={() => setSettingsOpen(true)}
          >
            Settings
          </button>
        </div>
      </header>

      <main>
        <section className="form-section">
          <AddressInput
            address={s.accountAddress}
            onAddressChange={s.setAccountAddress}
            label={s.accountLabel}
            onLabelChange={s.setAccountLabel}
          />

          <DateBlockPicker
            date={s.date}
            onDateChange={s.setDate}
            blockNumber={s.blockNumber}
            onBlockNumberChange={s.setBlockNumber}
            useManualBlock={s.useManualBlock}
            onToggleManualBlock={s.setUseManualBlock}
          />

          <div className="form-meta">
            {s.currency.toUpperCase()} &middot;{' '}
            {s.selectedTokens.size}/{s.tokens.length} tokens
          </div>

          <button
            className="btn btn-primary"
            onClick={s.generateStatement}
            disabled={s.loading || !canGenerate}
          >
            Generate Statement
          </button>

          {s.loading && s.steps.length > 0 && (
            <ProgressStepper steps={s.steps} />
          )}

          {s.error && <div className="error-message">{s.error}</div>}
        </section>

        {s.statement && (
          <section className="results-section">
            <BalanceTable statement={s.statement} />
            <StatementPreview statement={s.statement} />
          </section>
        )}
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        currency={s.currency}
        onCurrencyChange={s.setCurrency}
        tokens={s.tokens}
        selectedTokens={s.selectedTokens}
        onSelectionChange={s.setSelectedTokens}
      />
    </div>
  );
}

export default App;
