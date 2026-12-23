import { describe, expect, it } from "vitest";
import { builtInTemplates, docsPages, findDocsPage, loadPageMarkdown, registryDefinitions } from "../src/documentation/docsData";

describe("documentation catalog", () => {
  it("keeps routes unique and documents every registered component", () => {
    expect(new Set(docsPages.map((page) => page.path)).size).toBe(docsPages.length);
    expect(docsPages.filter((page) => page.component)).toHaveLength(registryDefinitions.length);
    expect(registryDefinitions).toHaveLength(50);
    expect(docsPages.filter((page) => page.template)).toHaveLength(builtInTemplates.length);
    expect(builtInTemplates).toHaveLength(11);
    expect(docsPages.find((page) => page.path === "/docs/components/text")?.component?.type).toBe("text");
    expect(findDocsPage("/docs/installation/")?.title).toBe("Installation");
  });

  it("loads Markdown for every visible page", async () => {
    const results = await Promise.all(docsPages.map(loadPageMarkdown));
    expect(results.every((markdown) => markdown.startsWith("# "))).toBe(true);
    expect(results.every((markdown) => markdown.trim().length > 80)).toBe(true);
  });
});
