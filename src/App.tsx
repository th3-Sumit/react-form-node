import { useMemo, useRef, useState } from "react";

import { FormBuilder, FormRenderer, createBuiltinTemplates } from "./index";
import studentSchema from "./sampleSchema";
import showcaseSchema from "./componentShowcaseSchema";
import phase8DemoSchema, { demoValidators } from "./phase8DemoSchema";
import phase9DemoSchema from "./phase9DemoSchema";

import type {
  EditorThemeMode,
  DataSourceHandlers,
  FormRendererRef,
  FormValues,
} from "./index";

const demoDataSources: DataSourceHandlers = {
  demoInstitutes: () => [
    { id: "north", label: "North Institute", value: "north" },
    { id: "south", label: "South Institute", value: "south" },
  ],
  demoCourses: ({ params }) =>
    params.institute === "north"
      ? [
          { id: "math", label: "Mathematics", value: "math" },
          { id: "science", label: "Science", value: "science" },
        ]
      : params.institute === "south"
        ? [
            { id: "art", label: "Art", value: "art" },
            { id: "history", label: "History", value: "history" },
          ]
        : [],
  demoFacilities: ({ params }) =>
    params.type === "college"
      ? [
          { id: "lab", label: "Laboratory", value: "lab" },
          { id: "library", label: "Library", value: "library" },
        ]
      : [{ id: "library", label: "Library", value: "library" }],
};

const App = () => {
  const [mode, setMode] = useState<EditorThemeMode>("light");

  const [primary, setPrimary] = useState("#0d9488");

  const [radius, setRadius] = useState(6);
  const [view, setView] = useState<
    | "builder"
    | "student"
    | "showcase"
    | "validation"
    | "actions"
    | "student-admission"
    | "institute-onboarding"
    | "course-enrollment"
    | "invoice"
    | "advanced-layout"
  >("builder");
  const [submitted, setSubmitted] = useState<string>("");
  const rendererRef = useRef<FormRendererRef>(null);
  const [savedDraft, setSavedDraft] = useState<{
    values: FormValues;
    stepId?: string;
  } | null>(null);
  const [restoredDraft, setRestoredDraft] = useState<{
    values: FormValues;
    stepId?: string;
  } | null>(null);
  const [rendererVersion, setRendererVersion] = useState(0);
  const demoTemplates = useMemo(() => createBuiltinTemplates(), []);
  const demoSchema = demoTemplates.find(
    (template) => template.id === view,
  )?.schema;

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
        <label>
          View
          <select
            value={view}
            onChange={(event) => setView(event.target.value as typeof view)}
          >
            <option value="builder">Builder</option>
            <option value="student">Student registration renderer</option>
            <option value="showcase">Component showcase renderer</option>
            <option value="validation">Validation and conditions demo</option>
            <option value="actions">Actions demo</option>
            <option value="student-admission">Student admission wizard</option>
            <option value="institute-onboarding">
              Institute onboarding wizard
            </option>
            <option value="course-enrollment">Course enrollment</option>
            <option value="invoice">Invoice with line items</option>
            <option value="advanced-layout">Tabs and accordion</option>
          </select>
        </label>
        <button
          type="button"
          onClick={() =>
            setMode((current) => (current === "light" ? "dark" : "light"))
          }
        >
          Switch to {mode === "light" ? "Dark" : "Light"}
        </button>

        <label>
          Primary Color
          <input
            type="color"
            value={primary}
            onChange={(event) => setPrimary(event.target.value)}
          />
        </label>

        <label>
          Border Radius: {radius}px
          <input
            type="range"
            min={0}
            max={20}
            value={radius}
            onChange={(event) => setRadius(Number(event.target.value))}
          />
        </label>
      </div>

      {view === "builder" ? (
        <FormBuilder
          dataSourceCatalog={[
            { name: "demoInstitutes", label: "Demo institutes" },
            {
              name: "demoCourses",
              label: "Demo courses",
              params: ["institute"],
            },
            {
              name: "demoFacilities",
              label: "Demo facilities",
              params: ["type"],
            },
          ]}
          previewDataSources={demoDataSources}
          googleMapsApiKey={import.meta.env.PUBLIC_GOOGLE_MAPS_API_KEY}
          theme={{
            mode,

            colors: {
              primary,
              primaryForeground: "#ffffff",
            },

            borderRadius: `${radius}px`,
          }}
          onChange={(schema) => {
            console.log("Schema changed:", schema);
          }}
          onSave={(schema) => {
            const file = new Blob([JSON.stringify(schema, null, 2)], {
              type: "application/json",
            });
            const url = URL.createObjectURL(file);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${schema.name.trim().replace(/[^a-z0-9_-]+/gi, "-") || "form"}.json`;
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 0);
          }}
          onError={(error) => {
            console.error(error);
          }}
        />
      ) : (
        <>
          <p>
            {demoSchema
              ? `${demoSchema.name} demo`
              : view === "actions"
                ? "Choose a country to load cities, save a draft, or submit."
                : view === "showcase"
                  ? "Uploads here use an in-memory mock callback."
                  : view === "validation"
                    ? "Choose Business to reveal a required business name."
                    : "Student registration example"}
          </p>
          {view === "student-admission" && (
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <button
                type="button"
                onClick={() => {
                  const form = rendererRef.current;
                  if (!form) return;
                  setSavedDraft({
                    values: form.getValues(),
                    stepId: form.getStepState().activeStepId ?? undefined,
                  });
                }}
              >
                Save draft in this session
              </button>
              <button
                type="button"
                disabled={!savedDraft}
                onClick={() => {
                  setRestoredDraft(savedDraft);
                  setRendererVersion((value) => value + 1);
                }}
              >
                Restore draft
              </button>
            </div>
          )}
          <FormRenderer
            ref={rendererRef}
            key={`${view}:${rendererVersion}`}
            schema={
              demoSchema ??
              (view === "student"
                ? studentSchema
                : view === "validation"
                  ? phase8DemoSchema
                  : view === "actions"
                    ? phase9DemoSchema
                    : showcaseSchema)
            }
            defaultValues={
              view === "student-admission" ? restoredDraft?.values : undefined
            }
            defaultStepId={
              view === "student-admission" ? restoredDraft?.stepId : undefined
            }
            dataSources={demoDataSources}
            googleMapsApiKey={import.meta.env.PUBLIC_GOOGLE_MAPS_API_KEY}
            validators={demoValidators}
            actions={{
              loadCities: async ({
                getValue,
                setFieldOptions,
                clearValue,
                signal,
              }) => {
                await new Promise((resolve) => window.setTimeout(resolve, 250));
                if (signal.aborted) return;
                const country = getValue("country");
                setFieldOptions(
                  "city",
                  country === "US"
                    ? [
                        { id: "ny", label: "New York", value: "NY" },
                        { id: "sf", label: "San Francisco", value: "SF" },
                      ]
                    : country === "CA"
                      ? [
                          { id: "to", label: "Toronto", value: "TO" },
                          { id: "va", label: "Vancouver", value: "VA" },
                        ]
                      : [],
                );
                clearValue("city");
              },
              saveDraft: async ({ getValues, signal }) => {
                await new Promise((resolve) => window.setTimeout(resolve, 250));
                if (!signal.aborted)
                  setSubmitted(
                    `Draft: ${JSON.stringify(getValues(), null, 2)}`,
                  );
              },
            }}
            onUpload={async ({ files }) =>
              files.map((file) => ({
                id: crypto.randomUUID(),
                name: file.name,
                size: file.size,
                type: file.type,
              }))
            }
            onSubmit={(values) => setSubmitted(JSON.stringify(values, null, 2))}
          />
          {submitted && <pre>{submitted}</pre>}
        </>
      )}
    </div>
  );
};

export default App;
