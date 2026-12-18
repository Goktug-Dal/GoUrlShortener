import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  API_BASE, api, getClicks, getLinkId, getShortCode, shortUrlFor,
} from "../api";
import { useAuth } from "../AuthContext";
import LinkCard from "../components/LinkCard";

function isValidUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export default function Home() {
  const { isLoggedIn } = useAuth();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [results, setResults] = useState([]);
  const [clickCounts, setClickCounts] = useState({});

  const codesKey = results.map(getShortCode).filter(Boolean).join(",");

  useEffect(() => {
    setResults([]);
    setClickCounts({});
    setError("");
    setNotice("");
  }, [isLoggedIn]);

  const refreshClicks = useCallback(async () => {
    if (!codesKey) return;
    try {
      const res = await fetch(
        `${API_BASE}/api/stats?codes=${encodeURIComponent(codesKey)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data && typeof data === "object") {
        setClickCounts((prev) => ({ ...prev, ...data }));
      }
    } catch {
      // Ignore transient network errors while polling
    }
  }, [codesKey]);

  useEffect(() => {
    if (!codesKey) return;
    const interval = setInterval(refreshClicks, 4000);
    const onFocus = () => {
      if (document.visibilityState === "visible") refreshClicks();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [codesKey, refreshClicks]);

  const handleOpen = (code) => {
    if (!code) return;
    setClickCounts((prev) => {
      if (typeof prev[code] === "number") {
        return { ...prev, [code]: prev[code] + 1 };
      }
      const match = results.find((item) => getShortCode(item) === code);
      const base = match ? getClicks(match) : 0;
      return { ...prev, [code]: base + 1 };
    });
    setTimeout(refreshClicks, 1000);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    const trimmed = url.trim();
    if (!isValidUrl(trimmed)) {
      setError("Please enter a valid URL starting with http:// or https://");
      return;
    }
    setBusy(true);
    try {
      let beforeList = [];
      if (isLoggedIn) {
        try {
          const before = await api.myLinks();
          beforeList = Array.isArray(before) ? before : [];
        } catch {
          beforeList = [];
        }
      }

      const link = await api.createLink(trimmed);
      const removedFromSession =
        results.length >= 15 ? results[results.length - 1] : null;
      setResults((prev) => [link, ...prev].slice(0, 15));

      if (isLoggedIn && beforeList.length > 0) {
        try {
          const after = await api.myLinks();
          const afterIds = new Set(
            (Array.isArray(after) ? after : []).map(getLinkId)
          );
          const dropped = beforeList.find((item) => {
            const id = getLinkId(item);
            return id != null && !afterIds.has(id);
          });
          if (dropped) {
            const droppedId = getLinkId(dropped);
            setResults((prev) =>
              prev.filter((item) => getLinkId(item) !== droppedId)
            );
            setNotice(
              `Account limit reached (15). ${shortUrlFor(getShortCode(dropped))} was deleted from My links.`
            );
          }
        } catch {
          // Link was already created; skip notice check if refresh fails
        }
      } else if (!isLoggedIn && removedFromSession) {
        const removedUrl = shortUrlFor(getShortCode(removedFromSession));
        setNotice(
          `15-link limit reached. Your oldest link ${removedUrl} was removed to make room for the new one.`
        );
      }

      setUrl("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this link? This can't be undone.")) return;
    try {
      await api.deleteLink(id);
      setResults((prev) => prev.filter((item) => getLinkId(item) !== id));
      setNotice("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <section className="hero">
        <h1 className="hero-title">Shorten any link. Share it anywhere.</h1>
        <p className="hero-sub">
          Paste a URL and get a short link with a QR code.{" "}
          {isLoggedIn
            ? "Your links stay live for 15 days."
            : "No account needed. Guest links last 48 hours."}
        </p>
      </section>

      <form className="card shorten-card" onSubmit={submit}>
        <input
          className="url-input"
          type="text"
          placeholder="Enter any link here"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={busy}
        />
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Shortening…" : "Shorten"}
        </button>
      </form>

      {error && <p className="form-error center">{error}</p>}

      {notice && (
        <div className="session-notice" role="status">
          <span>{notice}</span>
          <button
            type="button"
            className="session-notice-close"
            onClick={() => setNotice("")}
            aria-label="Dismiss notice"
          >
            ×
          </button>
        </div>
      )}

      {results.length > 0 && (
        <section style={{ marginTop: 24 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <span className="hint" style={{ margin: 0 }}>
              Session links ({results.length}/15). Clears on refresh.{" "}
              {isLoggedIn && (
                <Link to="/links" className="hint-link">
                  View all in My links
                </Link>
              )}
            </span>
          </div>

          <div className="link-list">
            {results.map((link, i) => {
              const code = getShortCode(link);
              return (
                <LinkCard
                  key={getLinkId(link) ?? code ?? i}
                  link={link}
                  clickCount={clickCounts[code]}
                  onOpen={handleOpen}
                  onDelete={isLoggedIn ? remove : undefined}
                />
              );
            })}
          </div>
        </section>
      )}

      <section className="features-section">
        <div className="features-intro">
          <h2>Simple and fast link shortening</h2>
          <p>
            ShortLink turns long URLs into compact links ready for chat, documents, slides, or social posts. Paste any HTTP or HTTPS link to generate a short URL and a downloadable QR code immediately.
          </p>
          <h2>Share and monitor clicks</h2>
          <p>
            Use guest mode for quick 48-hour links, or create a free account to keep links active for 15 days and manage them from one dashboard with live click counts.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-item">
            <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
            <h3>Instant shortening</h3>
            <p>Paste a URL and get a clean short link in one click without creating an account.</p>
          </div>

          <div className="feature-item">
            <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <path d="M14 14h3v3h-3zM20 14v3h-3M14 20h3M20 20h0" />
            </svg>
            <h3>Built-in QR codes</h3>
            <p>Every shortened link generates a ready-to-scan QR code you can download as a PNG.</p>
          </div>

          <div className="feature-item">
            <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 3v18h18" />
              <path d="m7 14 4-4 4 4 5-5" />
            </svg>
            <h3>Click tracking</h3>
            <p>Track how many times each link is opened directly from your My links dashboard.</p>
          </div>

          <div className="feature-item">
            <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <h3>Automatic expiration</h3>
            <p>Guest links expire after 48 hours and registered links stay active for 15 days.</p>
          </div>

          <div className="feature-item">
            <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <h3>Rate limited</h3>
            <p>Built-in per-IP and per-account limits keep the service responsive and prevent abuse.</p>
          </div>

          <div className="feature-item">
            <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="4" width="14" height="10" rx="1.5" />
              <path d="M6 18h6" />
              <rect x="16" y="9" width="6" height="11" rx="1" />
            </svg>
            <h3>Works everywhere</h3>
            <p>Responsive layout and direct redirects work across desktop, tablet, and mobile browsers.</p>
          </div>
        </div>
      </section>
    </>
  );
}