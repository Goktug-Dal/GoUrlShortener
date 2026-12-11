import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Link as LinkIcon, LayoutDashboard, Info, Settings } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import About from './pages/About';

function Sidebar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100";

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen p-6 flex flex-col">
      <div className="flex items-center gap-2 mb-10 text-gray-900">
        <LinkIcon className="w-6 h-6 text-blue-600" />
        <span className="font-bold text-xl tracking-tight">TrimLink</span>
      </div>
      
      <nav className="flex flex-col gap-2">
        <Link to="/" className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${isActive('/')}`}>
          <LayoutDashboard className="w-5 h-5" /> Dashboard
        </Link>
        <Link to="/about" className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${isActive('/about')}`}>
          <Info className="w-5 h-5" /> About Us
        </Link>
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-gray-400 cursor-not-allowed mt-4 border-t border-gray-100 pt-6">
          <Settings className="w-5 h-5" /> Settings (WIP)
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar />
        <main className="flex-1 p-10 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}