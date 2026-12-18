import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  shortUrlFor, getShortCode, getOriginal, getClicks, getExpiresAt, getLinkId,
} from "../api";

export default function LinkCard({ link, onDelete, clickCount, onOpen }) {
  const [showQr, setShowQr] = useState(true);
  const [copied, setCopied] = useState(false);
  const qrRef = useRef(null);

  const code = getShortCode(link);
  const target = shortUrlFor(code);
  const expires = getExpiresAt(link);
  const clicks = clickCount ?? getClicks(link);

  const copy = async () => {
    await navigator.clipboard.writeText(target);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const downloadQr = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const a = document.createElement("a");
    a.download = `qr-${code || "link"}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  return (
    <div className="card link-card">
      <div className="link-card-main">
        <a
          className="result-link"
          href={target}
          target="_blank"
          rel="noreferrer"
          onClick={() => onOpen?.(code)}
        >
          {target}
        </a>
        <p className="muted truncate" title={getOriginal(link)}>{getOriginal(link)}</p>
        <p>
          <span className="click-badge">
            {clicks} {clicks === 1 ? "click" : "clicks"}
          </span>
          {expires && (
            <span className="hint" style={{ marginLeft: 10 }}>
              expires {new Date(expires).toLocaleString()}
            </span>
          )}
        </p>
        <div className="result-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={copy}>
            {copied ? "Copied!" : "Copy"}
          </button>
          <a
            className="btn btn-ghost btn-sm"
            href={target}
            target="_blank"
            rel="noreferrer"
            onClick={() => onOpen?.(code)}
          >
            Open
          </a>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowQr((v) => !v)}>
            {showQr ? "Hide QR" : "QR code"}
          </button>
          {onDelete && (
            <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(getLinkId(link))}>
              Delete
            </button>
          )}
        </div>
      </div>
      {showQr && (
        <div
          className="link-card-qr"
          ref={qrRef}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}
        >
          <QRCodeCanvas value={target} size={110} />
          <button type="button" className="btn btn-ghost btn-sm" onClick={downloadQr}>
            Download QR
          </button>
        </div>
      )}
    </div>
  );
}