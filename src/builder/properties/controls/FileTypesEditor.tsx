"use client";

import { Input } from "../../ui";

interface FileTypesEditorProps { value: string; disabled?: boolean; onChange: (value: string) => void; }

export const FileTypesEditor = ({ value, disabled, onChange }: FileTypesEditorProps) => <Input
  aria-label="Accepted file types" placeholder="image/png,.jpg" disabled={disabled} key={value}
  defaultValue={value} onBlur={(event) => { if (event.target.value !== value) onChange(event.target.value); }} />;
