"use client";

import { curatedIcons } from "../../../components/shared/contentUtils";
import { Select } from "../../ui";

interface IconPickerProps { value: string; disabled?: boolean; onChange: (value: string) => void; }

export const IconPicker = ({ value, disabled, onChange }: IconPickerProps) => <Select
  aria-label="Icon" value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
  {Object.keys(curatedIcons).map((name) => <option key={name} value={name}>{name}</option>)}
</Select>;
