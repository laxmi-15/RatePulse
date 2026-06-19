import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import {
  LayoutDashboard,
  Store,
  Users,
  UserPlus,
  PlusSquare,
  Lock,
  LogOut,
  Star,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SidebarLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem('sidebar-collapsed') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', isCollapsed);
  }, [isCollapsed]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getLinks = () => {
    switch (user?.role) {
      case 'ADMIN':
        return [
          { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
          { name: 'Manage Stores', path: '/admin/stores', icon: Store },
          { name: 'Manage Users', path: '/admin/users', icon: Users },
          { name: 'Add Store', path: '/admin/add-store', icon: PlusSquare },
          { name: 'Add User', path: '/admin/add-user', icon: UserPlus },
        ];
      case 'STORE_OWNER':
        return [
          { name: 'Store Dashboard', path: '/owner/dashboard', icon: LayoutDashboard },
          { name: 'Change Password', path: '/owner/change-password', icon: Lock },
        ];
      case 'USER':
      default:
        return [
          { name: 'All Stores', path: '/dashboard', icon: Store },
          { name: 'Change Password', path: '/change-password', icon: Lock },
        ];
    }
  };

  const links = getLinks();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: isCollapsed ? 76 : 256 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="hidden md:flex md:flex-col border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900 shrink-0 relative"
      >
        {/* Brand logo */}
        <div className={`flex h-16 items-center border-b border-slate-200 dark:border-slate-800/80 px-4 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          <Link to="/" className="flex items-center space-x-2.5 font-extrabold text-base tracking-tight text-indigo-600 dark:text-indigo-400">
            <Star className="h-6 w-6 text-yellow-500 fill-yellow-500 shrink-0" />
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-bold text-lg text-slate-800 dark:text-white"
              >
                RatePulse
              </motion.span>
            )}
          </Link>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 space-y-1.5 px-3 py-6 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                title={isCollapsed ? link.name : undefined}
                className={`flex items-center rounded-xl py-3 px-3 text-sm font-medium transition-all group duration-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-r-2 border-indigo-600 dark:border-indigo-400 font-semibold shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 transition-transform ${isCollapsed ? 'mx-auto' : 'mr-3'} ${isActive ? 'scale-105' : 'group-hover:scale-105'}`} />
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="truncate"
                  >
                    {link.name}
                  </motion.span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Collapse Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3.5 top-18 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 shadow-md cursor-pointer transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>

        {/* User Card & Logout */}
        <div className="border-t border-slate-200 dark:border-slate-800/80 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-3'}`}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-bold uppercase shadow-sm">
              {user?.name?.slice(0, 2) || 'UR'}
            </div>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 overflow-hidden"
              >
                <h4 className="truncate text-sm font-bold text-slate-700 dark:text-slate-200 leading-snug">{user?.name}</h4>
                <p className="truncate text-[10px] uppercase font-bold tracking-wider text-slate-400 mt-0.5">
                  {user?.role?.replace('_', ' ')}
                </p>
              </motion.div>
            )}
          </div>

          {!isCollapsed && (
            <div className="flex justify-between items-center gap-2 pt-1">
              <ThemeToggle />
              <button
                onClick={handleLogout}
                className="flex flex-1 items-center justify-center space-x-2 rounded-xl border border-red-200/50 dark:border-red-950/40 bg-red-50/50 dark:bg-red-950/20 py-2.5 px-3 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-100/50 dark:hover:bg-red-950/45 transition-colors cursor-pointer focus:ring-2 focus:ring-red-500 focus:outline-none"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
          {isCollapsed && (
            <div className="flex flex-col gap-2 items-center">
              <ThemeToggle />
              <button
                onClick={handleLogout}
                title="Logout"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-200/40 dark:border-red-950/40 bg-red-50/50 dark:bg-red-950/20 text-red-500 hover:bg-red-100/60 dark:hover:bg-red-950/40 transition-colors focus:ring-2 focus:ring-red-500 focus:outline-none"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            </div>
          )}
        </div>
      </motion.aside>

      {/* Mobile Drawer Navigation (Hidden on desktop) */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            {/* Dark blur overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative flex w-64 flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800"
            >
              <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200 dark:border-slate-800/80">
                <Link to="/" className="flex items-center space-x-2 font-extrabold text-base text-indigo-600 dark:text-indigo-400">
                  <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                  <span className="text-slate-800 dark:text-white">RatePulse</span>
                </Link>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 space-y-1 px-3 py-6 overflow-y-auto">
                {links.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.path;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center space-x-3 rounded-xl py-3 px-3 text-sm font-medium transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none ${
                        isActive
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      <span>{link.name}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="border-t border-slate-200 dark:border-slate-800/80 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex items-center space-x-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold uppercase">
                    {user?.name?.slice(0, 2) || 'UR'}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <h4 className="truncate text-sm font-bold text-slate-700 dark:text-slate-200">{user?.name}</h4>
                    <p className="truncate text-[10px] uppercase font-bold tracking-wider text-slate-400 mt-0.5">
                      {user?.role?.replace('_', ' ')}
                    </p>
                  </div>
                </div>
                <div className="flex justify-between items-center gap-2 pt-1">
                  <ThemeToggle />
                  <button
                    onClick={handleLogout}
                    className="flex flex-1 items-center justify-center space-x-2 rounded-xl border border-red-200/50 dark:border-red-950/40 bg-red-50/50 dark:bg-red-950/20 py-2.5 px-3 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-100/50 dark:hover:bg-red-950/45 transition-colors focus:ring-2 focus:ring-red-500 focus:outline-none"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main View Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile Header Bar */}
        <header className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800/85 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md px-5 md:hidden shrink-0">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            <Menu className="h-5.5 w-5.5" />
          </button>
          <div className="flex items-center space-x-2 font-extrabold text-base text-indigo-600 dark:text-indigo-400">
            <Star className="h-5.5 w-5.5 text-yellow-500 fill-yellow-500" />
            <span className="text-slate-800 dark:text-white">RatePulse</span>
          </div>
          <div className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-center text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">
            {user?.name?.slice(0, 2) || 'UR'}
          </div>
        </header>

        {/* Nested Content Route Wrapper with Page Transition animation */}
        <main className="flex-1 overflow-y-auto px-4 py-8 md:px-8 lg:px-10 bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
