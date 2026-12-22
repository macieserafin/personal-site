import { CERTIFICATE } from '@/content/certificate';
import styles from '@/features/windows/Window.module.css';

export function CertificateWindow() {
  return (
    <>
      <div className={styles.category}>~/certificates</div>
      <h3>{CERTIFICATE.title}</h3>
      <p>{CERTIFICATE.text}</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
      <img
        className={`${styles.fullImage} ${styles.certificate}`}
        src={CERTIFICATE.image}
        alt={`${CERTIFICATE.title} certificate`}
      />
      {/* stays inline: in a stylesheet the 12px would become rem and grow with the page */}
      <p style={{ font: '400 12px var(--mono)', color: 'var(--dim)' }}>
        {`Instructor: ${CERTIFICATE.instructor} · Cert ID: ${CERTIFICATE.id}`}
      </p>
      <div className="row">
        <a className="btn w" href={CERTIFICATE.pdf} target="_blank" rel="noopener">
          Open PDF ↗
        </a>
      </div>
    </>
  );
}
