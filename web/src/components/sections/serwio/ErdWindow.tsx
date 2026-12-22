'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { OpenButton } from '@/components/ui/OpenButton';
import { SectionPlaceholder } from '@/components/ui/SectionPlaceholder';
import { WindowLights } from '@/components/ui/WindowLights';
import { WindowResize, useEmbeddedWindowSize } from '@/features/windows/WindowResize';
import { useMinimisedSections, useWindowActions } from '@/features/windows/WindowsProvider';
import { SERWIO_MMD } from '@/content/serwio-erd';
import { PROJECTS_BY_ID } from '@/content/projects';
import { buildDiagram, type TableBox } from '@/lib/erd/geometry';
import { GROUPS, groupOf, HEADER_HEIGHT, ROW_HEIGHT } from '@/lib/erd/groups';
import { parseERD, type ErdRel } from '@/lib/erd/parse';
import { useLive } from '@/components/os/LiveDataProvider';
import { LiveNumber } from '@/components/ui/LiveNumber';
import styles from './ErdWindow.module.css';

const TITLE = 'serwio · schema.erd';
/** The schema as a model and a laid-out diagram; the embedded copy is the fallback if the repo file is unusable. */
function diagramOf(source: string | undefined) {
  const parsed = source ? parseERD(source) : null;
  const model = parsed && parsed.tables.length > 0 ? parsed : parseERD(SERWIO_MMD);
  return { model, diagram: buildDiagram(model) };
}

/** "My part" - what Maciej built, each item tied to the tables it covers ('*' = whole schema). */
const MY_PART: { label: string; tables?: string[] | '*' }[] = [
  { label: 'Requirements specification & glossary', tables: '*' },
  { label: 'Data model (this ERD)', tables: '*' },
  { label: 'Authentication', tables: ['USER_ACCOUNT'] },
  { label: "Owners' locations and assets", tables: ['ASSET_OWNER', 'LOCATION', 'SERVICE_OBJECT'] },
  {
    label: 'Companies, branches and technicians',
    tables: ['SERVICE_COMPANY', 'SERVICE_BRANCH', 'TECHNICIAN', 'TECHNICIAN_BRANCH_HISTORY'],
  },
  { label: 'Weekly location availability', tables: ['LOCATION_AVAILABILITY'] },
  { label: 'Order creation', tables: ['SERVICE_ORDER'] },
  { label: "Integrating the team's work through pull requests" },
];

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.5;
const DRAG_THRESHOLD = 4;
const INTRO_GROUP_MS = 120;

type View = { k: number; x: number; y: number };
type Pin = { kind: 'group'; id: string } | { kind: 'part'; index: number } | null;
type LinkDraw = 'hidden' | 'armed' | 'drawing' | 'done';

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/**
 * The Serwio "schema.erd" window: project sidebar, the full interactive ERD (pan, zoom, highlight,
 * inspector, filters) and a status bar. On phones the canvas is a static preview with a full-screen mode.
 */
export function ErdWindow({ description }: { description: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const size = useEmbeddedWindowSize();
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  useLayoutEffect(() => {
    viewRef.current = view;
  }, [view]);

  const [hover, setHover] = useState<string[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [pin, setPin] = useState<Pin>(null);
  const [full, setFull] = useState(false);
  const minimisedSections = useMinimisedSections();
  const { minimiseSection } = useWindowActions();
  const minimised = minimisedSections.some((s) => s.name === 'erd');
  const [introGroups, setIntroGroups] = useState(0);
  const [linkDraw, setLinkDraw] = useState<LinkDraw>('hidden');
  const commits = useLive('serwio.commits').value;
  // the schema itself is read live from the Serwio repository
  const erdSource = useLive('serwio.erd').value;
  const { model, diagram } = useMemo(() => diagramOf(erdSource), [erdSource]);
  const allTables = useMemo(() => model.tables.map((t) => t.name), [model]);
  const tablesOf = useCallback(
    (item: (typeof MY_PART)[number]) => (item.tables === '*' ? allTables : (item.tables ?? [])),
    [allTables],
  );

  /* ---------- view: pan / zoom / fit ---------- */

  const zoomAt = useCallback((factor: number, cx: number, cy: number) => {
    const { k, x, y } = viewRef.current;
    const next = clamp(k * factor, MIN_ZOOM, MAX_ZOOM);
    const r = next / k;
    setView({ k: next, x: cx - (cx - x) * r, y: cy - (cy - y) * r });
  }, []);

  const fit = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return;
    const { x, y, w, h } = diagram.bounds;
    const k = clamp(Math.min((r.width - 56) / w, (r.height - 96) / h), MIN_ZOOM, MAX_ZOOM);
    setView({ k, x: (r.width - w * k) / 2 - x * k, y: (r.height - h * k) / 2 - y * k + 18 });
  }, [diagram.bounds]);

  const zoomCentre = (factor: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (r) zoomAt(factor, r.width / 2, r.height / 2);
  };

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    let debounce: ReturnType<typeof setTimeout> | undefined;
    const sizes = new ResizeObserver(() => {
      clearTimeout(debounce);
      debounce = setTimeout(fit, 150);
    });
    sizes.observe(svg);
    // plain wheel scrolls the page; only Ctrl/⌘ + wheel (and trackpad pinch) zooms
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0022), e.clientX - r.left, e.clientY - r.top);
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    fit();
    return () => {
      clearTimeout(debounce);
      sizes.disconnect();
      svg.removeEventListener('wheel', onWheel);
    };
  }, [fit, zoomAt]);

  /* ---------- pointer: drag to pan, pinch to zoom, click to select ---------- */

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{
    sx: number;
    sy: number;
    vx: number;
    vy: number;
    moved: boolean;
    table: string | null;
  } | null>(null);
  const pinch = useRef<{ distance: number; k: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const pointerDistance = () => {
    const [a, b] = [...pointers.current.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button > 0) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (pointers.current.size === 1) {
      const tableEl = (e.target as Element).closest('[data-table]');
      drag.current = {
        sx: e.clientX,
        sy: e.clientY,
        vx: viewRef.current.x,
        vy: viewRef.current.y,
        moved: false,
        table: tableEl?.getAttribute('data-table') ?? null,
      };
    } else if (pointers.current.size === 2) {
      pinch.current = { distance: pointerDistance(), k: viewRef.current.k };
      if (drag.current) drag.current.moved = true;
    }
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const r = e.currentTarget.getBoundingClientRect();
      if (a && b) {
        const target = (pinch.current.k * pointerDistance()) / pinch.current.distance;
        zoomAt(target / viewRef.current.k, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      }
      return;
    }
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      d.moved = true;
      setDragging(true);
      setHover(null);
    }
    if (d.moved) setView((v) => ({ ...v, x: d.vx + dx, y: d.vy + dy }));
  };

  const onPointerEnd = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    const d = drag.current;
    if (pointers.current.size === 0 && d) {
      if (!d.moved && e.type === 'pointerup') select(d.table);
      drag.current = null;
      setDragging(false);
    }
  };

  /* ---------- highlight / selection / pins ---------- */

  const pinnedTables = useMemo(() => {
    if (!pin) return null;
    if (pin.kind === 'group') return GROUPS.find((g) => g.id === pin.id)?.tables ?? null;
    const item = MY_PART[pin.index];
    return item?.tables ? tablesOf(item) : null;
  }, [pin, tablesOf]);

  function select(name: string | null) {
    setSelected(name);
  }

  const { litTables, litLinks } = useMemo(() => {
    const focus = hover ?? (selected ? [selected] : pinnedTables);
    if (!focus) return { litTables: null, litLinks: null };
    const core = new Set(focus);
    const tables = new Set(focus);
    const links = new Set<number>();
    diagram.links.forEach((l, i) => {
      if (core.has(l.rel.a) || core.has(l.rel.b)) {
        links.add(i);
        tables.add(l.rel.a);
        tables.add(l.rel.b);
      }
    });
    return { litTables: tables, litLinks: links };
  }, [hover, selected, pinnedTables, diagram.links]);
  const showLabels = litLinks !== null && litLinks.size <= 12;

  const tableState = (name: string) => (litTables ? (litTables.has(name) ? 'lit' : 'dim') : undefined);
  const linkState = (i: number) => (litLinks ? (litLinks.has(i) ? 'lit' : 'dim') : undefined);

  /* ---------- intro ---------- */

  useEffect(() => {
    const root = windowRef.current;
    if (!root) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timers.push(
        setTimeout(() => {
          setIntroGroups(GROUPS.length);
          setLinkDraw('done');
        }, 0),
      );
      return () => timers.forEach(clearTimeout);
    }
    const run = () => {
      GROUPS.forEach((_, i) => timers.push(setTimeout(() => setIntroGroups(i + 1), INTRO_GROUP_MS * i)));
      const linksAt = INTRO_GROUP_MS * GROUPS.length + 80;
      timers.push(setTimeout(() => setLinkDraw('armed'), linksAt));
      timers.push(setTimeout(() => setLinkDraw('drawing'), linksAt + 30));
      timers.push(setTimeout(() => setLinkDraw('done'), linksAt + 1000));
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        run();
      },
      { threshold: 0.25 },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  const groupIndex = useMemo(() => new Map(GROUPS.flatMap((g, i) => g.tables.map((t) => [t, i]))), []);

  /* ---------- full screen (phones) ---------- */

  useEffect(() => {
    requestAnimationFrame(fit);
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('[data-os-layer]'))
        setFull(false);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [full, fit]);

  const closeFull = () => {
    setFull(false);
    setSelected(null);
  };

  const selectedTable = selected ? diagram.tables.find((t) => t.name === selected) : undefined;

  const minimise = () => {
    closeFull();
    minimiseSection({ name: 'erd', title: TITLE });
  };

  return (
    <>
      {minimised && <SectionPlaceholder name="erd" title={TITLE} />}
      <div
        className={`win ${styles.window}`}
        ref={windowRef}
        data-testid="erd-window"
        data-full={full}
        data-section-full={full || undefined}
        data-resized={size.resized || undefined}
        data-selected={selected ?? undefined}
        hidden={minimised}
        style={size.style}
      >
        <div className={`tb ${styles.titlebar}`}>
          {full && (
            <button className="compact-close" type="button" onClick={closeFull}>
              ‹ Back
            </button>
          )}
          <WindowLights
            onClose={full ? closeFull : minimise}
            onMinimise={minimise}
            onFull={() => (full ? closeFull() : setFull(true))}
          />
          <span>{TITLE}</span>
        </div>

        <aside className={styles.side}>
          <div className={styles.heading}>project</div>
          <p>{description}</p>
          <div className={styles.heading}>
            my part <small>hover ↓</small>
          </div>
          <ul className={styles.part}>
            {MY_PART.map((item, index) => {
              if (!item.tables) {
                return (
                  <li key={item.label} className={styles.noTables}>
                    {item.label}
                  </li>
                );
              }
              const tables = tablesOf(item);
              const pressed = pin?.kind === 'part' && pin.index === index;
              const color = item.tables === '*' ? undefined : groupOf(tables[0]!).color;
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    aria-pressed={pressed}
                    style={color ? ({ '--gc': color } as CSSProperties) : undefined}
                    onPointerEnter={() => setHover(tables)}
                    onPointerLeave={() => setHover(null)}
                    onClick={() => {
                      setPin(pressed ? null : { kind: 'part', index });
                      setSelected(null);
                    }}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className={styles.links}>
            <a className="btn" href={PROJECTS_BY_ID.serwio.github} target="_blank" rel="noopener">
              GitHub ↗
            </a>
            <OpenButton window="serwio">Details →</OpenButton>
          </div>
        </aside>

        <div className={styles.canvas}>
          <svg
            ref={svgRef}
            className={styles.svg}
            data-testid="erd-svg"
            data-dragging={dragging}
            data-labels={showLabels}
            data-intro={introGroups < GROUPS.length || linkDraw !== 'done' ? 'running' : 'done'}
            role="img"
            aria-label="Serwio database schema"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onPointerOver={(e) => {
              if (drag.current?.moved) return;
              const name = (e.target as Element).closest('[data-table]')?.getAttribute('data-table');
              if (name) setHover([name]);
            }}
            onPointerOut={(e) => {
              if (drag.current?.moved) return;
              const from = (e.target as Element).closest('[data-table]');
              if (from && !(e.relatedTarget instanceof Node && from.contains(e.relatedTarget)))
                setHover(null);
            }}
          >
            <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
              <g>
                {diagram.links.map((link, i) => (
                  <path
                    key={i}
                    className={styles.link}
                    d={link.d}
                    pathLength={1}
                    data-link={`${link.rel.a}-${link.rel.b}`}
                    data-state={linkState(i)}
                    data-draw={linkDraw}
                  />
                ))}
              </g>
              <g>
                {diagram.tables.map((t) => (
                  <ErdTable
                    key={t.name}
                    table={t}
                    state={tableState(t.name)}
                    selected={t.name === selected}
                    shown={introGroups > (groupIndex.get(t.name) ?? 0)}
                  />
                ))}
              </g>
              <g>
                {diagram.links.map((link, i) => (
                  <text
                    key={i}
                    className={styles.linkLabel}
                    x={link.label.x}
                    y={link.label.y}
                    textAnchor="middle"
                    data-state={linkState(i)}
                  >
                    {link.rel.label}
                  </text>
                ))}
              </g>
            </g>
          </svg>

          <div className={styles.tools}>
            <div className={styles.chips}>
              <button type="button" aria-pressed={pin === null} onClick={() => setPin(null)}>
                all
              </button>
              {GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={pin?.kind === 'group' && pin.id === g.id}
                  style={{ '--gc': g.color } as CSSProperties}
                  onClick={() => {
                    setPin({ kind: 'group', id: g.id });
                    setSelected(null);
                  }}
                >
                  <i />
                  {g.label.toLowerCase()}
                </button>
              ))}
            </div>
            <div className={styles.zoomButtons}>
              <button type="button" aria-label="zoom out" onClick={() => zoomCentre(0.8)}>
                −
              </button>
              <button type="button" aria-label="zoom in" onClick={() => zoomCentre(1.25)}>
                +
              </button>
              <button type="button" onClick={fit}>
                fit
              </button>
            </div>
          </div>
          <div className={styles.hint}>drag to pan · ctrl + scroll to zoom · click a table</div>
          <button type="button" className={`btn ${styles.fullButton}`} onClick={() => setFull(true)}>
            Explore schema ↗
          </button>
        </div>

        <aside className={styles.inspector} data-testid="erd-inspector" aria-live="polite">
          <div>
            {selectedTable && (
              <Inspector table={selectedTable} rels={model.rels} onClose={() => select(null)} onGo={select} />
            )}
          </div>
        </aside>

        <div className={styles.status} data-testid="erd-status">
          <span>
            PostgreSQL · {model.tables.length} tables · {model.rels.length} relations
          </span>
          <span id="erd-commits" hidden={!commits}>
            {commits && (
              <>
                · <LiveNumber as="span" value={commits.mine} />/<LiveNumber as="span" value={commits.total} />{' '}
                commits by me
              </>
            )}
          </span>
          <span className={styles.zoom} data-testid="erd-zoom">
            {Math.round(view.k * 100)}%
          </span>
        </div>
        {!full && !minimised && <WindowResize windowRef={windowRef} onResize={size.setSize} embedded />}
      </div>
    </>
  );
}

function ErdTable({
  table,
  state,
  selected,
  shown,
}: {
  table: TableBox;
  state: 'lit' | 'dim' | undefined;
  selected: boolean;
  shown: boolean;
}) {
  const { x, y, w, h } = table;
  const group = groupOf(table.name);
  return (
    <g
      className={styles.table}
      data-table={table.name}
      data-state={state}
      data-selected={selected || undefined}
      data-shown={shown}
      style={{ '--gc': group.color } as CSSProperties}
    >
      <rect className={styles.tableBg} x={x} y={y} width={w} height={h} rx={8} />
      <rect className={styles.tableStripe} x={x + 10} y={y} width={w - 20} height={2} rx={1} />
      <text className={styles.tableName} x={x + 12} y={y + 18}>
        {table.name.toLowerCase()}
      </text>
      <path className={styles.tableRule} d={`M${x} ${y + HEADER_HEIGHT}h${w}`} />
      {table.cols.map((c, i) => {
        const rowY = y + HEADER_HEIGHT + ROW_HEIGHT * i + 14;
        return (
          <g key={c.name}>
            {c.keys.length > 0 && (
              <text className={styles.colKeys} x={x + 12} y={rowY - 1}>
                {c.keys.join(' ')}
              </text>
            )}
            <text x={x + 52} y={rowY}>
              {c.name}
            </text>
            <text className={styles.colType} x={x + w - 12} y={rowY} textAnchor="end">
              {c.type}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Inspector({
  table,
  rels,
  onClose,
  onGo,
}: {
  table: TableBox;
  rels: ErdRel[];
  onClose: () => void;
  onGo: (name: string) => void;
}) {
  const group = groupOf(table.name);
  const relations = rels.filter((r) => r.a === table.name || r.b === table.name);
  return (
    <>
      <button type="button" className={styles.close} aria-label="close" onClick={onClose}>
        ×
      </button>
      <div className={styles.inspectorName}>{table.name.toLowerCase()}</div>
      <div className={styles.inspectorGroup} style={{ '--gc': group.color } as CSSProperties}>
        <i />
        {group.label}
      </div>
      <div className={styles.heading}>columns · {table.cols.length}</div>
      {table.cols.map((c) => (
        <div key={c.name} className={styles.col} data-col>
          <em>{c.keys.join(' ')}</em>
          <span>{c.name}</span>
          <span>{c.type}</span>
        </div>
      ))}
      <div className={styles.heading}>relations · {relations.length}</div>
      {relations.map((r, i) => {
        const other = r.a === table.name ? r.b : r.a;
        return (
          <button key={i} type="button" className={styles.relation} onClick={() => onGo(other)}>
            <span>{r.label}</span>
            <b>→ {other.toLowerCase()}</b>
          </button>
        );
      })}
    </>
  );
}
