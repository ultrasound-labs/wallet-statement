interface Props {
  date: string;
  onDateChange: (v: string) => void;
  blockNumber: number | null;
  onBlockNumberChange: (v: number | null) => void;
  useManualBlock: boolean;
  onToggleManualBlock: (v: boolean) => void;
}

export default function DateBlockPicker({
  date,
  onDateChange,
  blockNumber,
  onBlockNumberChange,
  useManualBlock,
  onToggleManualBlock,
}: Props) {
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="form-group">
      <div className="toggle-row">
        <button
          type="button"
          className={!useManualBlock ? 'toggle-active' : 'toggle-inactive'}
          onClick={() => onToggleManualBlock(false)}
        >
          Select Date
        </button>
        <button
          type="button"
          className={useManualBlock ? 'toggle-active' : 'toggle-inactive'}
          onClick={() => onToggleManualBlock(true)}
        >
          Enter Block
        </button>
      </div>

      {!useManualBlock ? (
        <div className="field">
          <label htmlFor="date">Statement Date (end of day UTC)</label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            max={today}
          />
        </div>
      ) : (
        <div className="field">
          <label htmlFor="block">Block Number</label>
          <input
            id="block"
            type="number"
            value={blockNumber ?? ''}
            onChange={(e) =>
              onBlockNumberChange(
                e.target.value ? parseInt(e.target.value, 10) : null,
              )
            }
            placeholder="e.g. 500000"
            min={0}
          />
        </div>
      )}
    </div>
  );
}
