import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Home, Building2, Users, Briefcase, BarChart3, Settings, LogOut } from 'lucide-react';
import { useAuthStore } from '../stores/auth';
import { authApi } from '../api/auth';

const navItems = [
  { path: '/', label: 'ダッシュボード', icon: Home },
  { path: '/properties', label: '物件管理', icon: Building2 },
  { path: '/customers', label: '顧客管理', icon: Users },
  { path: '/deals', label: '案件管理', icon: Briefcase },
  { path: '/reports', label: 'レポート', icon: BarChart3 },
];

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, refreshToken, logout, isAdmin } = useAuthStore();

  const handleLogout = async () => {
    if (refreshToken) {
      try {
        await authApi.logout(refreshToken);
      } catch {
        // Ignore logout errors
      }
    }
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-stone-100">
      <aside className="w-64 bg-gradient-to-b from-stone-800 to-stone-900 shadow-xl relative">
        {/* ロゴ・ヘッダー */}
        <div className="p-5 border-b border-stone-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center">
              <Building2 className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-wide">
                住まいの窓口
              </h1>
              <p className="text-xs text-stone-400">
                Property Management
              </p>
            </div>
          </div>
        </div>
        <nav className="p-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive
                        ? 'bg-amber-500 text-white shadow-lg'
                        : 'text-stone-300 hover:bg-stone-700 hover:text-white'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                </li>
              );
            })}
            {isAdmin() && (
              <li>
                <Link
                  to="/settings"
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    location.pathname === '/settings'
                      ? 'bg-amber-500 text-white shadow-lg'
                      : 'text-stone-300 hover:bg-stone-700 hover:text-white'
                  }`}
                >
                  <Settings size={20} />
                  <span className="font-medium">設定</span>
                </Link>
              </li>
            )}
          </ul>
        </nav>
        <div className="absolute bottom-0 left-0 w-64 p-4 border-t border-stone-700 bg-stone-900/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white">{user?.name}</p>
              <p className="text-xs text-stone-400">{user?.role === 'ADMIN' ? '管理者' : '営業担当'}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-stone-400 hover:text-white hover:bg-stone-700 rounded-lg transition-colors"
              title="ログアウト"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
