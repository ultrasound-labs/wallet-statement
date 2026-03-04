interface Props {
  address: string;
  onAddressChange: (v: string) => void;
  label: string;
  onLabelChange: (v: string) => void;
}

export default function AddressInput({
  address,
  onAddressChange,
  label,
  onLabelChange,
}: Props) {
  return (
    <div className="form-group">
      <div className="field">
        <label htmlFor="address">Starknet Account Address</label>
        <input
          id="address"
          type="text"
          value={address}
          onChange={(e) => onAddressChange(e.target.value)}
          placeholder="0x..."
          spellCheck={false}
        />
      </div>
      <div className="field">
        <label htmlFor="label">Account Label</label>
        <input
          id="label"
          type="text"
          value={label}
          onChange={(e) => onLabelChange(e.target.value)}
          placeholder="My Wallet"
        />
      </div>
    </div>
  );
}
