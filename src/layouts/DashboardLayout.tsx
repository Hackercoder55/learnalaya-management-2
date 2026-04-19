import { useState } from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  CalendarCheck, 
  BookOpen, 
  CreditCard, 
  Bell, 
  LogOut,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const DashboardLayout = () => {
  const { user, role, isLoading, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const getNavItems = () => {
    const baseItems = [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Attendance', path: '/attendance', icon: CalendarCheck },
      { name: 'Homework & Exams', path: '/homework', icon: BookOpen },
    ];

    if (role === 'management') {
      return [
        ...baseItems,
        { name: 'Students', path: '/students', icon: Users },
        { name: 'Teachers', path: '/teachers', icon: GraduationCap },
        { name: 'Classes', path: '/classes', icon: BookOpen },
        { name: 'Fees & Finance', path: '/fees', icon: CreditCard },
        { name: 'Announcements', path: '/announcements', icon: Bell },
      ];
    }

    if (role === 'teacher') {
      return [
        ...baseItems,
        { name: 'My Classes', path: '/classes', icon: BookOpen },
        { name: 'Announcements', path: '/announcements', icon: Bell },
      ];
    }

    if (role === 'parent') {
      return [
        { name: 'My Children', path: '/parent-dashboard', icon: LayoutDashboard },
        { name: 'Announcements', path: '/announcements', icon: Bell },
      ];
    }

    return baseItems;
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-200 font-sans flex">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 transform transition-transform duration-200 ease-in-out flex flex-col
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-neutral-200 dark:border-neutral-800">
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-fuchsia-400">
            Learnalya
          </span>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X className="w-5 h-5 text-neutral-400 dark:text-neutral-400" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`
                  flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group
                  ${isActive 
                    ? 'bg-violet-500/10 text-violet-400' 
                    : 'text-neutral-400 dark:text-neutral-400 hover:bg-neutral-100 dark:bg-neutral-100/50 dark:bg-neutral-800/50 hover:text-neutral-200'}
                `}
              >
                <Icon className={`mr-3 w-5 h-5 transition-colors ${isActive ? 'text-violet-400' : 'text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-600 dark:text-neutral-300'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800">
          <div className="mb-4 px-3">
            <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">{user.email}</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 capitalize">{role || 'No Role'}</p>
          </div>
          <button
            onClick={signOut}
            className="flex w-full items-center px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="mr-3 w-5 h-5 opacity-80" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="h-16 bg-white dark:bg-neutral-900/50 backdrop-blur-sm border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-md text-neutral-400 dark:text-neutral-400 hover:text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-violet-500"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex-1 flex justify-end items-center gap-4">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-full text-neutral-400 dark:text-neutral-400 hover:text-neutral-900 dark:text-white hover:bg-neutral-100 dark:bg-neutral-800 transition-colors"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
