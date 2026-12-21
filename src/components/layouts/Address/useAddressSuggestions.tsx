"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { AddressContextValue } from "./AddressContext";
import { loadPlaces, mapGoogleAddress } from "./addressMaps";
import type { GooglePrediction } from "./addressMaps";

export const useAddressSuggestions = (address: AddressContextValue | null) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [predictions, setPredictions] = useState<GooglePrediction[]>([]);
  const [active, setActive] = useState(-1);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const token = useRef<object | null>(null);
  const request = useRef(0);
  const listId = useId();
  const apiKey = address?.apiKey;
  const regions = address?.countryCodes.join(",") ?? "";

  useEffect(() => {
    if (!apiKey || !open || query.trim().length < 3) return;
    const current = ++request.current;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void loadPlaces(apiKey).then(async (library) => {
        if (!token.current) token.current = new library.AutocompleteSessionToken();
        const result = await library.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: query.trim(), sessionToken: token.current,
          ...(regions ? { includedRegionCodes: regions.split(",") } : {}),
        });
        if (!cancelled && current === request.current) {
          setPredictions(result.suggestions.flatMap((item) => item.placePrediction ? [item.placePrediction] : []));
          setLoading(false);
        }
      }).catch(() => {
        if (!cancelled && current === request.current) {
          setPredictions([]);
          setLoading(false);
          setMessage("Suggestions unavailable. Enter the address manually.");
        }
      });
    }, 300);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [apiKey, open, query, regions]);

  const select = async (prediction: GooglePrediction) => {
    if (!address) return;
    request.current++;
    setOpen(false);
    setPredictions([]);
    setMessage("");
    token.current = null;
    try {
      const place = prediction.toPlace();
      await place.fetchFields({ fields: ["addressComponents"] });
      const parts = mapGoogleAddress(place.addressComponents ?? []);
      address.onSelect({ ...parts, line1: parts.line1 || prediction.text.toString() });
      setQuery("");
    } catch {
      setMessage("Address details could not be loaded. Enter the address manually.");
    }
  };

  const onInput = (value: string) => {
    setQuery(value);
    setOpen(value.trim().length >= 3);
    setPredictions([]);
    setActive(-1);
    setMessage("");
    setLoading(value.trim().length >= 3);
    if (value.trim().length < 3) token.current = null;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open || predictions.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => (current + 1) % predictions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => current <= 0 ? predictions.length - 1 : current - 1);
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      void select(predictions[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const dropdown = address && (open || message) ? <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
    zIndex: 30, background: "#fff", border: "1px solid #d1d5db", borderRadius: 8,
    boxShadow: "0 10px 28px rgba(15, 23, 42, .14)", maxHeight: 260, overflowY: "auto", color: "#111827" }}>
    {open && predictions.length > 0 && <div id={listId} role="listbox" aria-label="Address suggestions">
      {predictions.map((prediction, index) => <div key={prediction.placeId} id={`${listId}-${index}`}
        role="option" aria-selected={active === index} onMouseDown={(event) => event.preventDefault()}
        onClick={() => void select(prediction)}
        style={{ padding: "9px 12px", cursor: "pointer", background: active === index ? "#ecfdf5" : "transparent",
          borderBottom: "1px solid #f1f5f9", fontSize: 14 }}>{prediction.text.toString()}</div>)}
    </div>}
    {open && loading && <div role="status" style={{ padding: "9px 12px", fontSize: 13 }}>Finding addresses…</div>}
    {message && <div role="status" style={{ padding: "9px 12px", fontSize: 13 }}>{message}</div>}
    {open && predictions.length > 0 && <div translate="no" style={{ padding: "5px 12px", textAlign: "right", fontSize: 11,
      color: "#5f6368" }}>Google Maps</div>}
  </div> : null;

  return { onInput, onKeyDown, onBlur: () => setOpen(false), onFocus: () => {
    if (query.trim().length >= 3) setOpen(true);
  }, dropdown, listId, expanded: Boolean(open && predictions.length), activeId: active >= 0 ? `${listId}-${active}` : undefined };
};
