import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, getLinkId } from "../api";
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
  const [results, setResults] = useState([]);

  useEffect(() => {
    setResults([]);
    setError("");
  }, [isLoggedIn]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const trimmed = url.trim();
    if (!isValidUrl(trimmed)) {
      setError("Please enter a valid URL starting with http:// or https://");
      return;
    }
    setBusy(true);
    try {
      const link = await api.createLink(trimmed);
      setResults((prev) => [link, ...prev].slice(0, 15));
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
          placeholder="https://example.com/a-really-long-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={busy}
        />
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Shortening…" : "Shorten"}
        </button>
      </form>

      {error && <p className="form-error center">{error}</p>}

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
            {results.map((link, i) => (
              <LinkCard
                key={getLinkId(link) ?? i}
                link={link}
                onDelete={isLoggedIn ? remove : undefined}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}