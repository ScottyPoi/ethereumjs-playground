import { useState } from "react";
import type { Snippet } from "../lib/snippets";

interface Props {
  snippets: Snippet[];
  onSelect: (snippet: Snippet) => void;
}

export function Sidebar({ snippets, onSelect }: Props) {
  const [active, setActive] = useState(snippets[0]?.name ?? null);

  // Group snippets by their group field
  const groups = snippets.reduce<Record<string, Snippet[]>>((acc, s) => {
    if (!acc[s.group]) acc[s.group] = [];
    acc[s.group].push(s);
    return acc;
  }, {});

  function handleSelect(snippet: Snippet) {
    setActive(snippet.name);
    onSelect(snippet);
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-logo">⬡</span>
        <span className="sidebar-title">ethereumjs</span>
      </div>

      <nav className="sidebar-nav">
        {Object.entries(groups).map(([group, items]) => (
          <div key={group} className="sidebar-group">
            <div className="sidebar-group-label">{group}</div>
            {items.map((snippet) => (
              <button
                key={snippet.name}
                className={`sidebar-item ${active === snippet.name ? "sidebar-item--active" : ""}`}
                onClick={() => handleSelect(snippet)}
                title={snippet.name}
              >
                {snippet.name}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <a
          href="https://github.com/ethereumjs/ethereumjs-monorepo"
          target="_blank"
          rel="noreferrer"
          className="sidebar-link"
        >
          GitHub ↗
        </a>
        <a
          href="https://ethereumjs.readthedocs.io/"
          target="_blank"
          rel="noreferrer"
          className="sidebar-link"
        >
          Docs ↗
        </a>
      </div>
    </aside>
  );
}
