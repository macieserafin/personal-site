import { ErdWindow } from './erd/ErdWindow';
import { SERWIO_SUMMARY } from '@/content/site';

/** Serwio: the data model behind a team-built service-order platform, shown as a live ERD. */
export function Serwio() {
  return (
    <section style={{ paddingTop: 'min(5.625rem, 7vh)', paddingBottom: 'min(3.75rem, 4.5vh)' }} id="serwio">
      {/* smaller than other headlines: one line on wide screens, so the diagram gets the height */}
      <h2 className="rv" style={{ maxWidth: 'none', fontSize: 'clamp(2rem, 1.9vw, 2.25rem)' }}>
        Serwio. <span className="soft">The data model behind a service-order platform.</span>
      </h2>
      <ErdWindow description={SERWIO_SUMMARY} />
    </section>
  );
}
