export default function About() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">About Us</h1>
      <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm prose">
        <p className="text-gray-600 mb-4 leading-relaxed">
          GoUrlShortener is a high-performance URL management tool built to handle fast redirects and click tracking. 
        </p>
        <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3">Tech Stack</h2>
        <ul className="list-disc pl-5 text-gray-600 space-y-2">
          <li><strong>Backend:</strong> Go, Gin Framework, SQLite</li>
          <li><strong>Frontend:</strong> React, Vite, Tailwind CSS v4</li>
        </ul>
      </div>
    </div>
  );
}