import { useState } from 'react';
import { Globe, Clock, Copy, AlertCircle } from 'lucide-react';

export default function Dashboard() {
  const [url, setUrl] = useState('');
  const [links, setLinks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleShorten = async (e) => {
    e.preventDefault();
    if (!url) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:8080/api/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ original_link: url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to shorten link');
      }

      // Add the new link to the top of the history list
      setLinks([data, ...links]);
      setUrl(''); // Clear the input field
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (shortCode) => {
    navigator.clipboard.writeText(`http://localhost:8080/${shortCode}`);
  };

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
      <p className="text-gray-500 mb-8">Generate and track your short links.</p>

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
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50 font-medium text-gray-700 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Recent Links
        </div>
        
        {links.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No links generated yet. Paste a URL above to get started!
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {links.map((link) => (
              <div key={link.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="overflow-hidden pr-4">
                  <a 
                    href={`http://localhost:8080/${link.short_link}`}
                    target="_blank"
                    rel="noopener noreferrer" 
                    className="text-blue-600 font-medium hover:underline block truncate"
                  >
                    http://localhost:8080/{link.short_link}
                  </a>
                  <span className="text-sm text-gray-500 block truncate">{link.original_link}</span>
                </div>
                <button 
                  onClick={() => copyToClipboard(link.short_link)}
                  className="p-2 text-gray-400 hover:text-blue-600 bg-white border border-gray-200 shadow-sm hover:border-blue-200 hover:bg-blue-50 rounded-md transition-all shrink-0"
                  title="Copy to clipboard"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}