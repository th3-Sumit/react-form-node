interface CheckboxProps {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

export const Checkbox = ({
  label,
  checked,
  disabled,
  onChange,
}: CheckboxProps) => {
  return (
    <label
      className="
        rfn:flex
        rfn:items-center
        rfn:justify-between
        rfn:gap-3
        rfn:cursor-pointer
      "
    >
      <span>{label}</span>

      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) =>
          onChange(event.target.checked)
        }
        className="
          rfn:size-4
          rfn:accent-editor-primary
          rfn:cursor-pointer
        "
      />
    </label>
  );
};