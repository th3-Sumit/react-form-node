"use client";

import { createContext } from "react";

import type {
  FormContextValue,
} from "../renderer.types";

export const FormContext =
  createContext<FormContextValue | null>(
    null
  );