import { createContext } from "react";
import type { AddressPart } from "./addressMaps";

export interface AddressContextValue {
  apiKey: string;
  countryCodes: string[];
  onSelect: (address: Partial<Record<AddressPart, string>>) => void;
}

export const AddressContext = createContext<AddressContextValue | null>(null);
