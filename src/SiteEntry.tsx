import { lazy, Suspense } from "react";

const App = lazy(() => import("./App.tsx"));
const DocumentationApp = lazy(
  () => import("./documentation/DocumentationApp.tsx"),
);

export function SiteEntry() {
  const isDocumentation =
    window.location.pathname === "/docs" ||
    window.location.pathname.startsWith("/docs/");
  return (
    <Suspense
      fallback={
        <div style={{ padding: 24, fontFamily: "system-ui" }}>Loading…</div>
      }
    >
      {isDocumentation ? <DocumentationApp /> : <App />}
    </Suspense>
  );
}
