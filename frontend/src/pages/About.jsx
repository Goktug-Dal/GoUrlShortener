export default function About() {
  return (
    <section className="card about-card">
      <h1 className="card-title">About ShortLink</h1>
      <p className="card-subtitle">
        A URL shortener with instant QR codes, click tracking, and automatic link expiration.
      </p>

      <div className="about-list">
        <p className="about-item">
          <strong>Guest links</strong> work right away without an account. Each IP can keep up to 15 active links, and every link expires after 48 hours.
        </p>
        <p className="about-item">
          <strong>Registered accounts</strong> keep up to 15 links active for 15 days each, with saved link management, live click counts, downloadable PNG QR codes, and owner-only deletion.
        </p>
      </div>

      <h2 className="about-heading">Tech stack</h2>
      <div className="about-list">
        <p className="about-item">
          <strong>Backend:</strong> Go with the Gin framework, JWT authentication, bcrypt password hashing, and per-IP and per-user rate limiting.
        </p>
        <p className="about-item">
          <strong>Database:</strong> PostgreSQL with indexed lookups for short codes, user dashboards, and guest IP limits.
        </p>
        <p className="about-item">
          <strong>Frontend and deployment:</strong> React, Vite, Docker, and Docker Compose.
        </p>
      </div>

      <h2 className="about-heading">Built by</h2>
      <p className="about-item">
        Built by <strong>Göktuğ Dal</strong>, Software Engineering student focusing on backend systems and DevOps.
      </p>
      <div className="result-actions" style={{ marginTop: 12 }}>
        <a
          className="btn btn-ghost btn-sm"
          href="https://github.com/Goktug-Dal"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
        <a
          className="btn btn-ghost btn-sm"
          href="https://www.linkedin.com/in/goktug-dal-48733832b/"
          target="_blank"
          rel="noreferrer"
        >
          LinkedIn
        </a>
        <a
          className="btn btn-ghost btn-sm"
          href="https://leetcode.com/u/GoktugDal/"
          target="_blank"
          rel="noreferrer"
        >
          LeetCode
        </a>
      </div>
    </section>
  );
}