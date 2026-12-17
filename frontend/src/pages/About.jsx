export default function About() {
  return (
    <section className="card about-card">
      <h1 className="card-title">About SnapLink</h1>
      <p className="card-subtitle">
        A fast URL shortener with QR codes and click tracking, built with Go (Gin), PostgreSQL, Docker, and React.
      </p>

      <div className="about-list">
        <p className="about-item">
          <strong>Guest links</strong> work immediately with no account and expire after 48 hours.
        </p>
        <p className="about-item">
          <strong>Registered accounts</strong> keep up to 15 links active for 15 days each, with live click counts, downloadable QR codes, and owner-only deletion.
        </p>
      </div>
    </section>
  );
}