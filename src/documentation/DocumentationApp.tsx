import { isValidElement, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  BrowserRouter,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import type { Element, Root } from "hast";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import {
  docsGroups,
  docsPages,
  findDocsPage,
  loadPageMarkdown,
} from "./docsData";
import type { DocsPage } from "./docsData";
import packageInfo from "../../package.json";
import "./documentation.css";

function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}
function headingsFrom(markdown: string) {
  const seen = new Map<string, number>();
  return markdown
    .split("\n")
    .filter((line) => /^#{2,3} /.test(line))
    .map((line) => {
      const title = line.replace(/^#{2,3} /, "").replace(/[`*_]/g, "");
      const base = slug(title);
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return {
        title,
        level: line.startsWith("###") ? 3 : 2,
        id: count ? `${base}-${count}` : base,
      };
    });
}

function headingIds() {
  return (tree: Root) => {
    const seen = new Map<string, number>();
    const getText = (element: Element): string =>
      element.children
        .map((child) =>
          child.type === "text"
            ? child.value
            : child.type === "element"
              ? getText(child)
              : "",
        )
        .join("");
    const walk = (nodes: Root["children"]) => {
      for (const node of nodes) {
        if (node.type !== "element") continue;
        if (node.tagName === "h2" || node.tagName === "h3") {
          const base = slug(getText(node));
          const count = seen.get(base) ?? 0;
          seen.set(base, count + 1);
          node.properties.id = count ? `${base}-${count}` : base;
        }
        walk(node.children);
      }
    };
    walk(tree.children);
  };
}

function plainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (isValidElement<{ children?: ReactNode }>(node))
    return plainText(node.props.children);
  return "";
}

function CodeBlock({
  children,
  language,
}: {
  children: ReactNode;
  language: string;
}) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    const value = plainText(children).replace(/\n$/, "");
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copiedByFallback = document.execCommand("copy");
      textarea.remove();
      if (!copiedByFallback) return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }
  return (
    <div className="dfc-code">
      <div className="dfc-code-bar">
        <span>{language || "text"}</span>
        <button
          type="button"
          onClick={() => void copy()}
          aria-label="Copy code"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code className={language ? `language-${language}` : undefined}>
          {children}
        </code>
      </pre>
    </div>
  );
}

function MarkdownContent({ markdown }: { markdown: string }) {
  return (
    <div className="dfc-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight, headingIds]}
        components={{
          h2: ({ id, children }) => {
            const title = plainText(children);
            return (
              <h2 id={id}>
                {children}
                <a href={`#${id}`} aria-label={`Link to ${title}`}>
                  #
                </a>
              </h2>
            );
          },
          h3: ({ id, children }) => {
            const title = plainText(children);
            return (
              <h3 id={id}>
                {children}
                <a href={`#${id}`} aria-label={`Link to ${title}`}>
                  #
                </a>
              </h3>
            );
          },
          a: ({ href, children }) =>
            href?.startsWith("http") ? (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
                <ExternalLink size={12} />
              </a>
            ) : (
              <a href={href}>{children}</a>
            ),
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children }) => {
            const language =
              /language-([\w-]+)/.exec(className ?? "")?.[1] ?? "";
            return className ? (
              <CodeBlock language={language}>{children}</CodeBlock>
            ) : (
              <code>{children}</code>
            );
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}

function SearchDialog({ close }: { close: () => void }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [content, setContent] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    inputRef.current?.focus();
    return () => previous?.focus();
  }, []);
  const contentSearch = query.trim().length >= 3;
  useEffect(() => {
    if (!contentSearch) return;
    let canceled = false;
    void Promise.all(
      docsPages
        .filter((page) => page.source)
        .map(
          async (page) => [page.path, await loadPageMarkdown(page)] as const,
        ),
    ).then((pairs) => {
      if (!canceled) setContent(Object.fromEntries(pairs));
    });
    return () => {
      canceled = true;
    };
  }, [contentSearch]);
  const results = useMemo(() => {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return docsPages.slice(0, 7);
    return docsPages
      .filter((page) =>
        words.every((word) =>
          `${page.title} ${page.description} ${page.keywords ?? ""} ${content[page.path] ?? ""}`
            .toLowerCase()
            .includes(word),
        ),
      )
      .slice(0, 12);
  }, [query, content]);
  function choose(path: string) {
    navigate(path);
    close();
  }
  return (
    <div
      className="dfc-search-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search documentation"
        className="dfc-search-dialog"
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const focusable = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>("input, button"),
          );
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <div className="dfc-search-input">
          <Search size={19} />
          <input
            ref={inputRef}
            value={query}
            placeholder="Search documentation..."
            onChange={(event) => {
              setQuery(event.target.value);
              setIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") close();
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setIndex((value) => Math.min(value + 1, results.length - 1));
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setIndex((value) => Math.max(value - 1, 0));
              }
              if (event.key === "Enter" && results[index])
                choose(results[index].path);
            }}
          />
          <button type="button" onClick={close} aria-label="Close search">
            <X size={17} />
          </button>
        </div>
        <div className="dfc-search-results">
          {results.length ? (
            results.map((result, resultIndex) => (
              <button
                type="button"
                key={result.path}
                className={resultIndex === index ? "selected" : ""}
                onMouseEnter={() => setIndex(resultIndex)}
                onClick={() => choose(result.path)}
              >
                <strong>{result.title}</strong>
                <span>{result.description}</span>
              </button>
            ))
          ) : (
            <p>No matching pages. Try another term.</p>
          )}
        </div>
        <div className="dfc-search-help">
          ↑ ↓ to move · Enter to open · Esc to close
        </div>
      </div>
    </div>
  );
}

function Sidebar({ path, close }: { path: string; close?: () => void }) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  return (
    <nav className="dfc-sidebar-nav" aria-label="Documentation navigation">
      {docsGroups.map((group) => {
        const active = group.pages.some((page) => page.path === path);
        const isCollapsed =
          collapsed[group.title] ?? (!active && group.title === "Components");
        return (
          <section key={group.title}>
            <button
              type="button"
              className="dfc-group-toggle"
              aria-expanded={!isCollapsed}
              onClick={() =>
                setCollapsed((old) => ({ ...old, [group.title]: !isCollapsed }))
              }
            >
              {group.title}
              <ChevronDown
                size={14}
                className={isCollapsed ? "collapsed" : ""}
              />
            </button>
            {!isCollapsed && (
              <div className="dfc-group-pages">
                {group.pages.map((page) => (
                  <Link
                    key={page.path}
                    to={page.path}
                    onClick={close}
                    aria-current={page.path === path ? "page" : undefined}
                  >
                    {page.title}
                  </Link>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </nav>
  );
}

function PageBody({ page, markdown }: { page: DocsPage; markdown: string }) {
  const headings = useMemo(() => headingsFrom(markdown), [markdown]);
  const [activeHeading, setActiveHeading] = useState("");
  useEffect(() => {
    if (!headings.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActiveHeading(entry.target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" },
    );
    headings.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [headings]);
  const position = docsPages.findIndex((item) => item.path === page.path);
  return (
    <div className="dfc-content-grid">
      <main id="docs-content" className="dfc-article">
        <div className="dfc-breadcrumbs">
          <Link to="/docs">Docs</Link>
          <ChevronRight size={13} />
          <span>{page.title}</span>
        </div>
        <MarkdownContent markdown={markdown} />
        <div className="dfc-pagination">
          {position > 0 && (
            <Link to={docsPages[position - 1].path}>
              <ChevronLeft size={16} />
              <span>
                <small>Previous</small>
                {docsPages[position - 1].title}
              </span>
            </Link>
          )}
          {position < docsPages.length - 1 && (
            <Link to={docsPages[position + 1].path}>
              <span>
                <small>Next</small>
                {docsPages[position + 1].title}
              </span>
              <ChevronRight size={16} />
            </Link>
          )}
        </div>
      </main>
      <aside className="dfc-toc" aria-label="On this page">
        <h2>On this page</h2>
        {headings.map((heading) => (
          <a
            key={heading.id}
            href={`#${heading.id}`}
            className={`${heading.level === 3 ? "nested" : ""} ${activeHeading === heading.id ? "active" : ""}`}
          >
            {heading.title}
          </a>
        ))}
      </aside>
    </div>
  );
}

function DocsShell() {
  const location = useLocation();
  const page = findDocsPage(location.pathname);
  const [loaded, setLoaded] = useState<{
    path: string;
    markdown: string;
  } | null>(null);
  const [error, setError] = useState<{ path: string; message: string } | null>(
    null,
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    localStorage.getItem("dfc-docs-theme") === "dark" ? "dark" : "light",
  );
  useEffect(() => {
    document.title = page
      ? `${page.title} — React Form Node Docs`
      : "Documentation not found — React Form Node";
  }, [page]);
  useEffect(() => {
    localStorage.setItem("dfc-docs-theme", theme);
  }, [theme]);
  useEffect(() => {
    if (!page) return;
    let canceled = false;
    void loadPageMarkdown(page)
      .then((result) => {
        if (!canceled) {
          setLoaded({ path: page.path, markdown: result });
          setError(null);
        }
      })
      .catch((cause) => {
        if (!canceled) setError({ path: page.path, message: String(cause) });
      });
    return () => {
      canceled = true;
    };
  }, [page]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
  return (
    <div className="dfc-docs" data-theme={theme}>
      <a className="dfc-skip" href="#docs-content">
        Skip to content
      </a>
      <header className="dfc-header">
        <button
          className="dfc-mobile-menu"
          type="button"
          aria-label="Open documentation navigation"
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={20} />
        </button>
        <Link className="dfc-brand" to="/docs">
          <span className="dfc-brand-icon">
            <BookOpen size={20} />
          </span>
          <span>
            React Form Node <em>Docs</em>
          </span>
        </Link>
        <nav className="dfc-header-links" aria-label="Primary">
          <Link to="/docs">Documentation</Link>
          <a href="/">Playground</a>
        </nav>
        <div className="dfc-header-actions">
          <button
            className="dfc-search-trigger"
            type="button"
            aria-label="Search documentation"
            onClick={() => setSearchOpen(true)}
          >
            <Search size={16} />
            <span>Search docs</span>
            <kbd>⌘ K</kbd>
          </button>
          <span className="dfc-version">v{packageInfo.version}</span>
          <button
            className="dfc-icon-button"
            type="button"
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <a
            className="dfc-icon-button dfc-external"
            href="https://www.npmjs.com/package/react-form-node"
            target="_blank"
            rel="noreferrer"
            aria-label="NPM package"
          >
            npm
          </a>
          <a
            className="dfc-icon-button dfc-external"
            href="https://github.com/th3-Sumit/react-form-node"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub repository"
          >
            GitHub
          </a>
        </div>
      </header>
      <div className="dfc-body">
        <aside className="dfc-sidebar">
          <Sidebar path={location.pathname} />
        </aside>
        {page ? (
          error?.path === page.path ? (
            <main id="docs-content" className="dfc-status" role="alert">
              Could not load this page: {error.message}
            </main>
          ) : loaded?.path !== page.path ? (
            <main id="docs-content" className="dfc-status">
              Loading documentation…
            </main>
          ) : (
            <PageBody key={page.path} page={page} markdown={loaded.markdown} />
          )
        ) : (
          <main id="docs-content" className="dfc-status">
            <h1>Page not found</h1>
            <p>There is no documentation page at this address.</p>
            <Link to="/docs">Go to documentation</Link>
          </main>
        )}
      </div>
      {mobileOpen && (
        <div
          className="dfc-mobile-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setMobileOpen(false);
          }}
        >
          <aside
            className="dfc-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Documentation navigation"
          >
            <div className="dfc-drawer-title">
              Browse docs
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
              >
                <X size={18} />
              </button>
            </div>
            <Sidebar
              path={location.pathname}
              close={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}
      {searchOpen && <SearchDialog close={() => setSearchOpen(false)} />}
    </div>
  );
}

export default function DocumentationApp() {
  return (
    <BrowserRouter>
      <DocsShell />
    </BrowserRouter>
  );
}
