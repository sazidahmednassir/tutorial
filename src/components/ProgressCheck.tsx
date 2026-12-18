interface ProgressCheckProps {
  label: string;
  checked: boolean;
  partial?: boolean;
  onToggle: () => void;
}

/** A separate control so marking a topic never follows its navigation link. */
export function ProgressCheck({ label, checked, partial = false, onToggle }: ProgressCheckProps) {
  const hint = checked ? 'টিক সরাও' : 'সম্পন্ন হিসেবে চিহ্নিত করো';
  return (
    <label className="progress-check" title={hint}>
      <input
        type="checkbox"
        aria-label={label.replaceAll('`', '')}
        checked={checked}
        ref={input => { if (input) input.indeterminate = partial && !checked; }}
        onChange={onToggle}
      />
      <span aria-hidden="true">{checked ? '✓' : partial ? '−' : ''}</span>
    </label>
  );
}
