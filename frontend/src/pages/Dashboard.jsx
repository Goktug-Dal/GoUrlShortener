import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { Globe, Clock, Copy, Check, QrCode, X, Download, AlertCircle, Trash2 } from 'lucide-react';

export default function Dashboard({ user, onLogout }) {
  const [url, setUrl] = useState('');
  const [links, setLinks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [qrLink, setQrLink] = useState(null);
  const qrWrapperRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!user || !token) {
      setLinks([]);
      return;
    }

    fetch('http://localhost:8080/api/links', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          onLogout();
          return [];
        }
        return res.ok ? res.json() : [];
      })
      .then((data) => setLinks(data || []))
      .catch(() => {});
  }, [user, onLogout]);

  const handleShorten = async (e) => {
    e.preventDefault();
    if (!url) return;

    setIsLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch('http://localhost:8080/api/create', {
        method: 'POST',
        headers,
        body: JSON.stringify({ original_link: url }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to shorten link');
      }

      setLinks((prev) => {
        const updated = [data, ...prev];
        return user ? updated.slice(0, 15) : updated;
      });
      setUrl('');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    setDeletingId(id);
    setError('');

    try {
      const response = await fetch(`http://localhost:8080/api/links/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        onLogout();
        return;
      }

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete link');
      }

      setLinks((prev) => prev.filter((link) => link.id !== id));
      if (qrLink?.id === id) {
        setQrLink(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const copyToClipboard = (link) => {
    navigator.clipboard.writeText(`http://localhost:8080/${link.short_link}`);
    setCopiedId(link.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const downloadQR = () => {
    const canvas = qrWrapperRef.current?.querySelector('canvas');
    if (!canvas) return;

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `qr-${qrLink.short_link}.png`;
    a.click();
  };

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Dashboard</h1>
          <p className="text-gray-500">
            {user
              ? `Signed in as ${user.username} — your last 15 links & QR codes are saved for 15 days.`
              : 'Guest mode — links expire in 48 hours. Sign up to save your last 15 links & QR codes.'}
          </p>
        </div>
        {!user && (
          <Link
            to="/register"
            className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition-colors shrink-0"
          >
            Sign Up Free
          </Link>
        )}
      </div>

      {/* Main Card */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-8">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-blue-500" />
          Create New Short Link
        </h2>

        <form onSubmit={handleShorten} className="flex gap-3">
          <input
            type="url"
            required
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="https://example.com/your-long-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors"
          >
            {isLoading ? 'Shortening...' : 'Shorten'}
          </button>
        </form>

        {error && (
          <div className="mt-3 text-red-600 text-sm flex items-center gap-1">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50 font-medium text-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            {user ? 'Saved Links (Last 15)' : 'Session Links'}
          </div>
          <span className="text-xs text-gray-500">{links.length} link(s)</span>
        </div>

        {links.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No links generated yet. Paste a URL above to get started!
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {links.map((link) => (
              <div
                key={link.id}
                className="p-4 flex items-center justify-between gap-4 hover:bg-gray-50 transition-colors"
              >
                <div className="overflow-hidden">
                  <a
                    href={`http://localhost:8080/${link.short_link}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 font-medium hover:underline block truncate"
                  >
                    http://localhost:8080/{link.short_link}
                  </a>
                  <span className="text-sm text-gray-500 block truncate">
                    {link.original_link}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2.5 py-1 rounded-full">
                    {link.click_count} clicks
                  </span>

                  <button
                    onClick={() => setQrLink(link)}
                    className="p-2 text-gray-500 hover:text-blue-600 bg-white border border-gray-200 shadow-sm hover:border-blue-200 hover:bg-blue-50 rounded-md transition-all"
                    title="Show QR Code"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => copyToClipboard(link)}
                    className="p-2 text-gray-500 hover:text-blue-600 bg-white border border-gray-200 shadow-sm hover:border-blue-200 hover:bg-blue-50 rounded-md transition-all"
                    title="Copy to clipboard"
                  >
                    {copiedId === link.id ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>

                  {user && (
                    <button
                      onClick={() => handleDelete(link.id)}
                      disabled={deletingId === link.id}
                      className="p-2 text-gray-500 hover:text-red-600 disabled:opacity-50 bg-white border border-gray-200 shadow-sm hover:border-red-200 hover:bg-red-50 rounded-md transition-all"
                      title="Delete link"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      {qrLink && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setQrLink(null)}
        >
          <div
            className="bg-white p-6 rounded-xl shadow-xl flex flex-col items-center gap-4 relative max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setQrLink(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-semibold text-lg text-gray-900">QR Code</h3>

            <div ref={qrWrapperRef} className="p-4 bg-white border border-gray-200 rounded-lg">
              <QRCodeCanvas
                value={`http://localhost:8080/${qrLink.short_link}`}
                size={200}
                includeMargin={true}
              />
            </div>

            <p className="text-sm text-gray-600 font-medium break-all text-center">
              http://localhost:8080/{qrLink.short_link}
            </p>

            <button
              onClick={downloadQR}
              className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download PNG
            </button>
          </div>
        </div>
      )}
    </div>
  );
}