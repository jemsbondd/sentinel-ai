"use client";

import { useState } from "react";
import { inventoryCopy, status, type Network } from "./inventory";
import type { Locale } from "./messages";

export function TopologyGraph({ locale, graph }: { locale: Locale; graph: Network }) {
  const t = inventoryCopy[locale];
  const [selectedId, setSelected] = useState<string | null>(null);
  const selected = graph.nodes.find((node) => node.id === selectedId);
  const neighbors = graph.links.flatMap(({ source, target }) =>
    source === selectedId ? [target] : target === selectedId ? [source] : [],
  );
  const levels = new Map<string, number>();
  for (const { id } of graph.nodes) levels.set(id, 0);
  for (let step = 1; step < graph.nodes.length; step += 1) {
    for (const { source, target } of graph.links) {
      levels.set(target, Math.min(graph.nodes.length - 1, (levels.get(source) ?? 0) + 1));
    }
  }
  const rows = Array.from(new Set(levels.values())).sort((left, right) => left - right);
  return (
    <div className="topology-grid">
      <section className="panel topology-graph" aria-label={t.topology}>
        {rows.map((level) => (
          <div className="topology-level" key={level}>
            {graph.nodes.filter((node) => levels.get(node.id) === level).map((node) => (
              <button key={node.id} className="topology-node" type="button"
                onClick={() => setSelected(node.id)} aria-pressed={selectedId === node.id}>
                <strong>{node.name}</strong>
                <span>{t.kinds[node.kind]}</span>
                <span className={`device-status ${status(node.reachable)}`}>{t[status(node.reachable)]}</span>
              </button>
            ))}
          </div>
        ))}
      </section>
      <section className="panel topology-detail" aria-live="polite">
        {selected ? <>
          <h2>{selected.name}</h2>
          <p><code>{selected.address}</code></p>
          <h3>{t.links}</h3>
          {neighbors.length ? <ul>
            {graph.nodes.filter(({ id }) => neighbors.includes(id)).map((node) => (
              <li key={node.id}><button className="neighbor" type="button" onClick={() => setSelected(node.id)}>{node.name}</button></li>
            ))}
          </ul> : <p>{t.empty}</p>}
        </> : <p>{t.select}</p>}
      </section>
    </div>
  );
}
