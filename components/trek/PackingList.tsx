"use client";

import { useEffect, useState } from "react";
import type { PackGroup } from "@/data/packing";
import { useUnits } from "@/lib/units";
import Icon from "@/components/Icon";

/** Tick-as-you-pack list, saved in the browser. Groups fold up on phones. */
export default function PackingList({ trekId, slug, groups, provided }: { trekId: string; slug: string; groups: PackGroup[]; provided: string[] }) {
  const { text, units } = useUnits();
  const key = `pp-pack-${trekId}`;
  const [done, setDone] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<Set<string>>(new Set(groups.map((g) => g.title)));
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) setDone(new Set(saved));
    } catch {
      /* ignore */
    }
    // On phones, start with only the first group open.
    if (window.matchMedia("(max-width: 640px)").matches) setOpen(new Set([groups[0]?.title]));
  }, [key, groups]);

  const save = (next: Set<string>) => {
    setDone(next);
    try {
      window.localStorage.setItem(key, JSON.stringify([...next]));
    } catch {
      /* ignore */
    }
  };
  const toggleItem = (id: string) => {
    const next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    save(next);
  };
  const toggleGroup = (t: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });

  return (
    <div className="pk">
      {provided.length > 0 && (
        <p className="pk-provided">
          <Icon name="duffel" size="1.25rem" />
          <span>
            <strong>Free to borrow from us:</strong> a {provided.map((p) => p.replace(/\s*\(.*\)$/, "").toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}.
          </span>
        </p>
      )}

      <div className="pk-bar">
        <span className="pk-progress" aria-live="polite">{done.size} of {total} packed</span>
        <span className="pk-meter" aria-hidden="true"><span style={{ width: `${(done.size / total) * 100}%` }} /></span>
        {done.size > 0 && (
          <button type="button" className="pk-clear" onClick={() => save(new Set())}>Clear</button>
        )}
        <a className="pk-download" href={`/treks/${slug}/packing-list?units=${units}`} download>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Download PDF
        </a>
      </div>

      <div className="pk-groups">
        {groups.map((g) => {
          const isOpen = open.has(g.title);
          const count = g.items.filter((i) => done.has(i.id)).length;
          const gid = `pk-${g.title.replace(/\W+/g, "-").toLowerCase()}`;
          return (
            <section className={`pk-group${isOpen ? " open" : ""}`} key={g.title}>
              <h3>
                <button type="button" aria-expanded={isOpen} aria-controls={gid} onClick={() => toggleGroup(g.title)}>
                  <span>{g.title}</span>
                  <span className="pk-count">{count}/{g.items.length}</span>
                  <span className="pk-chev" aria-hidden="true" />
                </button>
              </h3>
              {g.note && (
                <p className="pk-note" hidden={!isOpen}>
                  {g.note} <a href="#upgrades">Add it as an upgrade</a>
                </p>
              )}
              <ul id={gid} hidden={!isOpen}>
                {g.items.map((i) => (
                  <li key={i.id}>
                    <label className={done.has(i.id) ? "is-done" : ""}>
                      <input type="checkbox" checked={done.has(i.id)} onChange={() => toggleItem(i.id)} />
                      <span>{text(i.text)}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
