import { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Link as LinkIcon, LayoutDashboard, Info, LogIn, UserPlus, LogOut } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import About from './pages/About';
import Login from './pages/Login';
import Register from './pages/Register';

function Sidebar({ user, onLogout }) {
  const location = useLocation();
  const isActive = (path) =>
    location.pathname === path ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100';

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-10 text-gray-900">
          <LinkIcon className="w-6 h-6 text-blue-600" />
          <span className="font-bold text-xl tracking-tight">TrimLink</span>
        </div>

        <nav className="flex flex-col gap-2">
          <Link
            to="/"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${isActive('/')}`}
          >
            <LayoutDashboard className="w-5 h-5" /> Dashboard
          </Link>
          <Link
            to="/about"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${isActive('/about')}`}
          >
            <Info className="w-5 h-5" /> About Us
          </Link>
        </nav>
      </div>

      <div className="border-t border-gray-200 pt-4">
        {user ? (
          <div className="space-y-3">
            <div className="px-3">
              <p className="text-sm font-semibold text-gray-900 truncate">{user.username}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-5 h-5" /> Sign Out
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Link
              to="/login"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${isActive('/login')}`}
            >
              <LogIn className="w-5 h-5" /> Sign In
            </Link>
            <Link
              to="/register"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${isActive('/register')}`}
            >
              <UserPlus className="w-5 h-5" /> Sign Up
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar user={user} onLogout={handleLogout} />
        <main className="flex-1 p-10 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard user={user} onLogout={handleLogout} />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login onAuth={setUser} />} />
            <Route path="/register" element={<Register onAuth={setUser} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}