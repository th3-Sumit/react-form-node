# Installation

Install the published package and React peer dependencies. Version `0.1.0-beta.0` declares support for React 18 and 19.

```bash
npm install react-form-node react react-dom
```

## Stylesheet

Import the library stylesheet once in the host application. The package exports `react-form-node/styles.css`.

```tsx
import "react-form-node/styles.css";
```

The builder also imports its stylesheet internally, but the explicit application import covers standalone renderer usage. The library's Tailwind utilities use the `rfn:` prefix.

## Package entry points

| Import path | Contents |
| --- | --- |
| `react-form-node` | Main components, types, utilities, registry, and extensions |
| `react-form-node/core` | Core schema and engine APIs |
| `react-form-node/builder` | Builder component and editor APIs |
| `react-form-node/renderer` | Renderer component and runtime APIs |
| `react-form-node/headless/builder` | Headless builder hooks |
| `react-form-node/headless/renderer` | Headless renderer hooks |
| `react-form-node/styles.css` | Compiled library CSS |

The package ships ESM, CommonJS, and TypeScript declarations. See [React integration](/docs/getting-started/react) or [Next.js integration](/docs/getting-started/nextjs).
