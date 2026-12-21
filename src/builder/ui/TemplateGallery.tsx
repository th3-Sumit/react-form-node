"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  FileText,
  LayoutTemplate,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { FormTemplate } from "../../core/templates";
import {
  createBuiltinTemplates,
  instantiateTemplate,
} from "../../core/templates";
import { flattenNodes } from "../../core/engine";
import { serializeFormSchema } from "../../core/schema";
import { useBuilder } from "../hooks/useBuilder";
import { Button } from "./Button";
import { restrictedNodes } from "../config";

const EMPTY_TEMPLATES: FormTemplate[] = [];

export const TemplateGallery = ({
  templates = EMPTY_TEMPLATES,
  includeBuiltinTemplates = true,
}: {
  templates?: FormTemplate[];
  includeBuiltinTemplates?: boolean;
}) => {
  const { state, importSchema, config } = useBuilder();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const available = useMemo(
    () => [
      ...(includeBuiltinTemplates ? createBuiltinTemplates() : []),
      ...templates,
    ],
    [includeBuiltinTemplates, templates],
  );
  const categories = [
    ...new Set(
      available
        .map((item) => item.category)
        .filter((item): item is string => Boolean(item)),
    ),
  ];
  const filtered = available.filter(
    (item) =>
      (!category || item.category === category) &&
      `${item.name} ${item.description ?? ""} ${(item.tags ?? []).join(" ")}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );

  useEffect(() => {
    if (!open) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    searchRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setError("");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setError("");
  };
  const apply = (template: FormTemplate) => {
    if (
      state.schema.nodes.length &&
      !window.confirm(
        "Replace the current form with this template? You can undo this change.",
      )
    )
      return;
    try {
      const next = instantiateTemplate(template);
      const restricted = restrictedNodes(next, config);
      if (restricted.length)
        throw new Error(
          `Template uses unavailable component "${restricted[0].type}".`,
        );
      const message = importSchema(serializeFormSchema(next));
      if (message) setError(message);
      else close();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not apply template.",
      );
    }
  };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <LayoutTemplate size={16} /> Templates
      </Button>
      {open && (
        <div
          className="rfn-template-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div
            className="rfn-template-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onKeyDown={(event) => {
              if (event.key !== "Tab") return;
              const controls = [
                ...event.currentTarget.querySelectorAll<HTMLElement>(
                  "button:not(:disabled), input:not(:disabled)",
                ),
              ];
              const first = controls[0];
              const last = controls.at(-1);
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last?.focus();
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first?.focus();
              }
            }}
          >
            <div className="rfn-template-header">
              <div className="rfn-template-heading">
                <span className="rfn-template-heading-icon">
                  <LayoutTemplate size={23} strokeWidth={1.8} />
                </span>
                <div>
                  <div className="rfn-template-eyebrow">
                    <Sparkles size={13} /> READY TO CUSTOMIZE
                  </div>
                  <h2 id={titleId}>Start with a template</h2>
                  <p>Pick a starting point, then make every detail your own.</p>
                </div>
              </div>
              <button
                type="button"
                className="rfn-template-close"
                onClick={close}
                aria-label="Close templates"
              >
                <X size={20} />
              </button>
            </div>

            <div className="rfn-template-controls">
              <label className="rfn-template-search">
                <Search size={19} aria-hidden="true" />
                <input
                  ref={searchRef}
                  aria-label="Search templates"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name or purpose..."
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </label>
              <div
                className="rfn-template-categories"
                role="group"
                aria-label="Template categories"
              >
                <button
                  type="button"
                  data-active={!category}
                  onClick={() => setCategory("")}
                >
                  All templates
                </button>
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    data-active={category === item}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="rfn-template-error" role="alert">
                {error}
              </div>
            )}

            <div className="rfn-template-results">
              <div className="rfn-template-results-heading">
                <span>{category || "Explore templates"}</span>
                <span>
                  {filtered.length}{" "}
                  {filtered.length === 1 ? "template" : "templates"}
                </span>
              </div>
              {filtered.length ? (
                <div className="rfn-template-grid">
                  {filtered.map((template) => {
                    const nodes = flattenNodes(template.schema);
                    const fields = nodes.filter(
                      ({ node }) => node.category === "field",
                    ).length;
                    const steps = nodes.filter(
                      ({ node }) => node.type === "step",
                    ).length;
                    return (
                      <article key={template.id} className="rfn-template-card">
                        <div
                          className="rfn-template-preview"
                          aria-hidden="true"
                        >
                          <div className="rfn-template-preview-sheet">
                            <span className="rfn-template-preview-line rfn-template-preview-line-title" />
                            <span className="rfn-template-preview-line" />
                            <span className="rfn-template-preview-line rfn-template-preview-line-short" />
                          </div>
                          <span className="rfn-template-preview-icon">
                            <FileText size={21} strokeWidth={1.7} />
                          </span>
                        </div>
                        <div className="rfn-template-card-body">
                          <span className="rfn-template-category">
                            {template.category || "Form"}
                          </span>
                          <h3>{template.name}</h3>
                          <p>
                            {template.description ||
                              "A flexible starting point for your form."}
                          </p>
                          <div className="rfn-template-card-bottom">
                            <span className="rfn-template-meta">
                              {fields} {fields === 1 ? "field" : "fields"}
                              <span>·</span>
                              {steps} {steps === 1 ? "step" : "steps"}
                            </span>
                            <button
                              type="button"
                              className="rfn-template-use"
                              onClick={() => apply(template)}
                              aria-label={`Use ${template.name} template`}
                            >
                              Use template <ArrowRight size={16} />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rfn-template-empty">
                  <span>
                    <Search size={26} />
                  </span>
                  <h3>No templates found</h3>
                  <p>Try another search or choose a different category.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setCategory("");
                    }}
                  >
                    Show all templates
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
