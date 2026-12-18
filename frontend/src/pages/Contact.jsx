import { useState } from "react";

const EMAIL = "goktugdal34@gmail.com";
const GITHUB_URL = "https://github.com/Goktug-Dal";
const LINKEDIN_URL = "https://www.linkedin.com/in/goktug-dal-48733832b/";
const LEETCODE_URL = "https://leetcode.com/u/GoktugDal/";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section className="card contact-card">
      <h1 className="card-title">Contact</h1>
      <p className="card-subtitle">
        Found a bug, have feedback, or want to get in touch? Reach out directly below.
      </p>

      <div className="about-list">
        <p className="about-item">
          <strong>Email:</strong>{" "}
          <a href={`mailto:${EMAIL}`} className="hint-link">
            {EMAIL}
          </a>
        </p>
        <p className="about-item">
          <strong>GitHub:</strong>{" "}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="hint-link"
          >
            github.com/Goktug-Dal
          </a>
        </p>
        <p className="about-item">
          <strong>LinkedIn:</strong>{" "}
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noreferrer"
            className="hint-link"
          >
            Göktuğ Dal
          </a>
        </p>
        <p className="about-item">
          <strong>LeetCode:</strong>{" "}
          <a
            href={LEETCODE_URL}
            target="_blank"
            rel="noreferrer"
            className="hint-link"
          >
            leetcode.com/u/GoktugDal
          </a>
        </p>
      </div>

      <div className="result-actions" style={{ marginTop: 16 }}>
        <a className="btn btn-primary btn-sm" href={`mailto:${EMAIL}`}>
          Send email
        </a>
        <button type="button" className="btn btn-ghost btn-sm" onClick={copyEmail}>
          {copied ? "Email copied" : "Copy email"}
        </button>
      </div>
    </section>
  );
}