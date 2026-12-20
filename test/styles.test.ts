import { describe, it, expect } from "vitest";

import { updateNodeStyle } from "../src/builder/properties/styles/updateNodeStyle";

describe("Node style updates", () => {
  it("creates a root style", () => {
    const result = updateNodeStyle({}, "root", "width", "100%");

    expect(result.root?.width).toBe("100%");
  });

  it("preserves existing root styles", () => {
    const result = updateNodeStyle(
      {
        root: {
          padding: 16,
          color: "#111827",
        },
      },
      "root",
      "width",
      "100%",
    );

    expect(result.root).toEqual({
      padding: 16,
      color: "#111827",
      width: "100%",
    });
  });

  it("creates a style slot", () => {
    const result = updateNodeStyle({}, "input", "borderRadius", 8);

    expect(result.slots?.input?.borderRadius).toBe(8);
  });

  it("preserves other style slots", () => {
    const result = updateNodeStyle(
      {
        slots: {
          label: {
            fontSize: 14,
          },
          input: {
            padding: 12,
          },
        },
      },
      "input",
      "borderRadius",
      8,
    );

    expect(result.slots?.label).toEqual({
      fontSize: 14,
    });

    expect(result.slots?.input).toEqual({
      padding: 12,
      borderRadius: 8,
    });
  });

  it("removes a style property", () => {
    const result = updateNodeStyle(
      {
        root: {
          padding: 16,
          width: "100%",
        },
      },
      "root",
      "padding",
      undefined,
    );

    expect(result.root).toEqual({
      width: "100%",
    });
  });

  it("preserves zero values", () => {
    const result = updateNodeStyle({}, "root", "opacity", 0);

    expect(result.root?.opacity).toBe(0);
  });

  it("does not mutate original styles", () => {
    const original = {
      root: {
        padding: 16,
      },
    };

    const result = updateNodeStyle(original, "root", "padding", 24);

    expect(original.root.padding).toBe(16);

    expect(result.root?.padding).toBe(24);
  });

  it("preserves interaction states", () => {
    const result = updateNodeStyle(
      {
        states: {
          hover: {
            opacity: 0.8,
          },
        },
      },
      "root",
      "padding",
      16,
    );

    expect(result.states?.hover?.opacity).toBe(0.8);
  });
});
