import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
  Users,
  Store,
  Star,
  AlertCircle,
  RefreshCw,
  PlusSquare,
  UserPlus,
  ArrowRight,
  TrendingUp,
  User
} from 'lucide-react';
import { motion } from 'framer-motion';

// Count-up helper component
function AnimatedCounter({ value }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value, 10);
    if (isNaN(end) || end === 0) {
      setCount(0);
      return;
    }
    const duration = 800; // 0.8s
    const steps = 30;
    const stepValue = Math.ceil(end / steps);
    const intervalTime = Math.floor(duration / steps);

    const timer = setInterval(() => {
      start += stepValue;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [value]);

  return <span>{count}</span>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);
  const [recentDataLoading, setRecentDataLoading] = useState(true);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentStores, setRecentStores] = useState([]);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/dashboard');
      if (res.data.status === 'success') {
        setStats(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActivity = async () => {
    setRecentDataLoading(true);
    try {
      // Get 3 newest stores
      const storesRes = await api.get('/admin/stores', {
        params: { limit: 3, sortBy: 'createdAt', sortOrder: 'desc' }
      });
      if (storesRes.data.status === 'success') {
        setRecentStores(storesRes.data.data.stores);
      }

      // Get 3 newest users
      const usersRes = await api.get('/admin/users', {
        params: { limit: 3, sortBy: 'createdAt', sortOrder: 'desc' }
      });
      if (usersRes.data.status === 'success') {
        setRecentUsers(usersRes.data.data.users);
      }
    } catch (err) {
      console.error('Failed to load recent activity details', err);
    } finally {
      setRecentDataLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchRecentActivity();
  }, []);

  const handleRefreshAll = () => {
    fetchStats();
    fetchRecentActivity();
  };

  const cards = [
    {
      name: 'Total Active Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/45 border-blue-100 dark:border-blue-900/30',
      gradient: 'from-blue-500/5 to-indigo-500/5'
    },
    {
      name: 'Registered Stores',
      value: stats.totalStores,
      icon: Store,
      color: 'text-purple-500 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/45 border-purple-100 dark:border-purple-900/30',
      gradient: 'from-purple-500/5 to-pink-500/5'
    },
    {
      name: 'Total Reviews Submitted',
      value: stats.totalRatings,
      icon: Star,
      color: 'text-amber-500 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/45 border-amber-100 dark:border-amber-900/30',
      gradient: 'from-amber-500/5 to-orange-500/5'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8 text-left"
    >
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            System Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time overview of stores, registrations, and reviews
          </p>
        </div>
        <button
          onClick={handleRefreshAll}
          disabled={loading}
          className="flex items-center space-x-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm cursor-pointer transition-all duration-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh stats</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center space-x-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Counters Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.name}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              whileHover={{ y: -3, transition: { duration: 0.15 } }}
              className={`relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 flex items-center justify-between shadow-sm dark:shadow-2xl/10`}
            >
              {/* Background soft gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-40 pointer-events-none`} />

              <div className="space-y-1.5 z-10">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{card.name}</p>
                {loading ? (
                  <div className="h-9 w-16 animate-pulse bg-slate-100 dark:bg-slate-800 rounded-lg mt-1" />
                ) : (
                  <h3 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                    <AnimatedCounter value={card.value} />
                  </h3>
                )}
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl border z-10 shrink-0 ${card.color}`}>
                <Icon className="h-5.5 w-5.5" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Dashboard Analytics Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Activity Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-2xl/10">
            <div className="flex items-center justify-between mb-5 border-b border-slate-100 dark:border-slate-800/60 pb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-500" />
                <span>Recent Activity</span>
              </h2>
              <span className="text-xs font-semibold text-slate-400 bg-slate-50 dark:bg-slate-900 py-1 px-2.5 rounded-full">
                Live updates
              </span>
            </div>

            {recentDataLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-12 bg-slate-50 dark:bg-slate-900 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* New Stores */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-500">New Stores</h3>
                  {recentStores.length === 0 ? (
                    <p className="text-sm text-slate-400 italic">No stores registered yet.</p>
                  ) : (
                    <ul className="space-y-3">
                      {recentStores.map((store) => (
                        <li key={store.id} className="flex items-center space-x-3 p-3 rounded-xl hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 border border-transparent hover:border-indigo-100 dark:hover:border-indigo-700/40 hover:-translate-y-0.5 transition-all duration-200">
                          <div className="h-9 w-9 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400 font-bold uppercase text-xs shrink-0">
                            {store.name.slice(0, 2)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{store.name}</p>
                            <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">{store.email}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* New Users */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-500">New Users</h3>
                  {recentUsers.length === 0 ? (
                    <p className="text-sm text-slate-400 italic">No users registered yet.</p>
                  ) : (
                    <ul className="space-y-3">
                      {recentUsers.map((item) => (
                        <li key={item.id} className="flex items-center space-x-3 p-3 rounded-xl hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 border border-transparent hover:border-indigo-100 dark:hover:border-indigo-700/40 hover:-translate-y-0.5 transition-all duration-200">
                          <div className="h-9 w-9 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold uppercase text-xs shrink-0">
                            {item.name.slice(0, 2)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{item.name}</p>
                            <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                              {item.role.replace('_', ' ')}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-2xl/10 h-full flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
                Quick Shortcuts
              </h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 leading-normal mb-5">
                Perform administrative controls instantly from your active shell.
              </p>

              <div className="grid grid-cols-1 gap-3">
                <Link
                  to="/admin/add-store"
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-indigo-200 dark:hover:border-indigo-900/40 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200 group focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900/40 text-indigo-600 dark:text-indigo-400">
                      <PlusSquare className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-sm font-bold">Register Store</span>
                  </div>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-200" />
                </Link>

                <Link
                  to="/admin/add-user"
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-indigo-200 dark:hover:border-indigo-900/40 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200 group focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900/40 text-indigo-600 dark:text-indigo-400">
                      <UserPlus className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-sm font-bold">Register User</span>
                  </div>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-200" />
                </Link>

                <Link
                  to="/admin/stores"
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-indigo-200 dark:hover:border-indigo-900/40 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200 group focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900/40 text-indigo-600 dark:text-indigo-400">
                      <Store className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-sm font-bold">Manage Stores</span>
                  </div>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-200" />
                </Link>

                <Link
                  to="/admin/users"
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-indigo-200 dark:hover:border-indigo-900/40 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200 group focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900/40 text-indigo-600 dark:text-indigo-400">
                      <Users className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-sm font-bold">Manage Users</span>
                  </div>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-200" />
                </Link>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/60 text-[11px] text-slate-400 dark:text-slate-500 leading-normal flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
              <span>Logged in as: <strong className="text-slate-600">ADMIN</strong></span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
