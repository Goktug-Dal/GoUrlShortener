import { useCallback, useEffect, useState } from "react";
import { api, getLinkId } from "../api";
import LinkCard from "../components/LinkCard";

export default function Dashboard() {
  const [links, setLinks] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.myLinks()
      .then((data) => setLinks(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    const onFocus = () => {
      if (document.visibilityState === "visible") load();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [load]);

  const remove = async (id) => {
    if (!window.confirm("Delete this link? This can't be undone.")) return;
    try {
      await api.deleteLink(id);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 12,
          margin: "16px 0 18px",
        }}
      >
        <h1 className="page-title" style={{ margin: 0 }}>My links</h1>
        {links !== null && (
          <span className="hint">{links.length}/15 links created</span>
        )}
      </div>
      {error && <p className="form-error">{error}</p>}
      {links === null ? (
        <p className="muted">Loading…</p>
      ) : links.length === 0 ? (
        <div className="empty">
          <p>No links yet.</p>
          <p><a href="/">Shorten your first one →</a></p>
        </div>
      ) : (
        <div className="link-list">
          {links.map((l, i) => (
            <LinkCard
              key={getLinkId(l) ?? i}
              link={l}
              onDelete={remove}
              onOpen={() => setTimeout(load, 800)}
            />
          ))}
        </div>
      )}
    </>
  );
}