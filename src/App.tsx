import { useState } from "react";

import {
  FormBuilder,
  createSchema,
} from "./index";

import type {
  EditorThemeMode,
} from "./index";

const initialSchema = createSchema({
  name: "Student Registration",
});

const App = () => {
  const [mode, setMode] =
    useState<EditorThemeMode>("light");

  const [primary, setPrimary] =
    useState("#0d9488");

  const [radius, setRadius] =
    useState(6);

  return (
    <div
      style={{
        padding: 20,
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 20,
          marginBottom: 20,
        }}
      >
        <button
          type="button"
          onClick={() =>
            setMode((current) =>
              current === "light"
                ? "dark"
                : "light"
            )
          }
        >
          Switch to {
            mode === "light"
              ? "Dark"
              : "Light"
          }
        </button>

        <label>
          Primary Color

          <input
            type="color"
            value={primary}
            onChange={(event) =>
              setPrimary(
                event.target.value
              )
            }
          />
        </label>

        <label>
          Border Radius: {radius}px

          <input
            type="range"
            min={0}
            max={20}
            value={radius}
            onChange={(event) =>
              setRadius(
                Number(event.target.value)
              )
            }
          />
        </label>
      </div>

      <FormBuilder
        initialSchema={initialSchema}
        theme={{
          mode,

          colors: {
            primary,
            primaryForeground: "#ffffff",
          },

          borderRadius: `${radius}px`,
        }}
        onChange={(schema) => {
          console.log(
            "Schema changed:",
            schema
          );
        }}
        onSave={(schema) => {
          console.log(
            "Saved schema:",
            schema
          );
        }}
        onError={(error) => {
          console.error(error);
        }}
      />
    </div>
  );
};

export default App;