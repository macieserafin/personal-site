'use client';

import { useMemo, useRef, type CSSProperties } from 'react';
import { SectionPlaceholder } from '@/features/windows/SectionPlaceholder';
import { WindowLights } from '@/components/ui/WindowLights';
import { WindowResize, useEmbeddedWindowSize } from '@/features/windows/WindowResize';
import { useSectionWindow } from '@/features/windows/useSectionWindow';
import { SERWIO_MMD } from '@/content/serwio-erd';
import { buildDiagram } from '@/lib/erd/geometry';
import { GROUPS } from '@/lib/erd/groups';
import { parseERD } from '@/lib/erd/parse';
import { useLive } from '@/features/live-data/LiveDataProvider';
import { LiveNumber } from '@/features/live-data/LiveNumber';
import { ErdDiagram } from './ErdDiagram';
import { ErdInspector } from './ErdInspector';
import { ErdSidebar } from './ErdSidebar';
import { useErdGestures } from './useErdGestures';
import { useErdHighlight } from './useErdHighlight';
import { useErdIntro } from './useErdIntro';
import { useErdViewport } from './useErdViewport';
import styles from './ErdWindow.module.css';

const TITLE = 'serwio · schema.erd';
/** The schema as a model and a laid-out diagram; the embedded copy is the fallback if the repo file is unusable. */
function diagramOf(source: string | undefined) {
  const parsed = source ? parseERD(source) : null;
  const model = parsed && parsed.tables.length > 0 ? parsed : parseERD(SERWIO_MMD);
  return { model, diagram: buildDiagram(model) };
}

/**
 * The Serwio "schema.erd" window: project sidebar, the full interactive ERD (pan, zoom, highlight,
 * inspector, filters) and a status bar. On phones the canvas is a static preview with a full-screen mode.
 */
export function ErdWindow({ description }: { description: string }) {
  const windowRef = useRef<HTMLDivElement>(null);
  const size = useEmbeddedWindowSize();
  const { minimised, full, setFull, minimise: minimiseToDock } = useSectionWindow('erd', TITLE);
  const commits = useLive('serwio.commits').value;
  // the schema itself is read live from the Serwio repository
  const erdSource = useLive('serwio.erd').value;
  const { model, diagram } = useMemo(() => diagramOf(erdSource), [erdSource]);
  const allTables = useMemo(() => model.tables.map((t) => t.name), [model]);

  const { svgRef, view, viewRef, setView, zoomAt, zoomCentre, fit } = useErdViewport(diagram.bounds, full);
  const { setHover, selected, setSelected, pin, setPin, pinAndDeselect, litTables, litLinks, showLabels } =
    useErdHighlight(diagram.links, allTables);
  const { dragging, handlers } = useErdGestures({ viewRef, setView, zoomAt }, setHover, setSelected);
  const { introGroups, linkDraw } = useErdIntro(windowRef);

  // leaving by a button or minimising also drops the selection; Escape (see useSectionWindow) keeps it
  const closeFull = () => {
    setFull(false);
    setSelected(null);
  };

  const selectedTable = selected ? diagram.tables.find((t) => t.name === selected) : undefined;

  const minimise = () => {
    setSelected(null);
    minimiseToDock();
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

        <ErdSidebar
          description={description}
          allTables={allTables}
          pin={pin}
          onHover={setHover}
          onPin={pinAndDeselect}
        />

        <div className={styles.canvas}>
          <ErdDiagram
            svgRef={svgRef}
            diagram={diagram}
            view={view}
            handlers={handlers}
            dragging={dragging}
            showLabels={showLabels}
            litTables={litTables}
            litLinks={litLinks}
            selected={selected}
            introGroups={introGroups}
            linkDraw={linkDraw}
          />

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
                  onClick={() => pinAndDeselect({ kind: 'group', id: g.id })}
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

        <ErdInspector table={selectedTable} rels={model.rels} onSelect={setSelected} />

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
