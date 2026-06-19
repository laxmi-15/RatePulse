import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Star, Users, MapPin, Mail, AlertCircle, RefreshCw, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

// Count-up helper component
function AnimatedCounter({ value, decimals = 0 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseFloat(value);
    if (isNaN(end) || end === 0) {
      setCount(0);
      return;
    }
    const duration = 800; // 0.8s
    const steps = 30;
    const stepValue = end / steps;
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

  return <span>{count.toFixed(decimals)}</span>;
}

export default function OwnerDashboard() {
  const [stats, setStats] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch store statistics
      const statsRes = await api.get('/owner/stats');
      if (statsRes.data.status === 'success') {
        setStats(statsRes.data.data.stats);
      }

      // 2. Fetch reviewers
      const ratingsRes = await api.get('/owner/ratings');
      if (ratingsRes.data.status === 'success') {
        setRatings(ratingsRes.data.data.ratings);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to retrieve owner store details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading store dashboard details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-4 text-left"
      >
        <div className="flex items-center space-x-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
        <button
          onClick={fetchDashboardData}
          className="flex items-center space-x-2 rounded-xl bg-slate-800 border border-slate-700 px-4 py-2 text-sm font-medium hover:bg-slate-700 text-slate-350 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Try Again</span>
        </button>
      </motion.div>
    );
  }

  if (!stats) return null;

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
            {stats.storeName}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Store Owner rating statistics and reviewer logs history
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center space-x-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-350 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm cursor-pointer transition-all duration-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Rating Score Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 flex items-center justify-between shadow-sm dark:shadow-2xl/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-40 pointer-events-none" />
          <div className="space-y-2 z-10">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Average Rating</p>
            <div className="flex items-baseline space-x-2">
              <h3 className="text-3.5xl font-extrabold text-slate-900 dark:text-white">
                <AnimatedCounter value={stats.averageRating} decimals={2} />
              </h3>
              <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">/ 5.00</span>
            </div>
            <div className="flex items-center space-x-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`h-4 w-4 ${
                    s <= Math.round(stats.averageRating)
                      ? 'text-yellow-500 fill-yellow-500'
                      : 'text-slate-200 dark:text-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-100 dark:border-amber-900/40 text-amber-500 z-10">
            <Star className="h-5.5 w-5.5 fill-amber-500/10" />
          </div>
        </div>

        {/* Reviewers Count Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 flex items-center justify-between shadow-sm dark:shadow-2xl/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-blue-500/5 opacity-40 pointer-events-none" />
          <div className="space-y-1.5 z-10">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Total Ratings</p>
            <h3 className="text-3.5xl font-extrabold text-slate-900 dark:text-white">
              <AnimatedCounter value={stats.ratingsCount} />
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-none">Reviews submitted by registered users</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900/40 text-indigo-500 z-10">
            <Users className="h-5.5 w-5.5" />
          </div>
        </div>

        {/* Store Location Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-2xl/10 flex flex-col justify-between sm:col-span-2 lg:col-span-1 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-emerald-500/5 opacity-40 pointer-events-none" />
          <div className="space-y-2 text-sm z-10">
            <div className="flex items-start space-x-2 text-slate-600 dark:text-slate-400">
              <MapPin className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5" />
              <span className="line-clamp-2 leading-snug">{stats.address}</span>
            </div>
            <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-400 pt-1.5">
              <Mail className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
              <span className="truncate">{stats.email}</span>
            </div>
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500 mt-4 z-10">
            Contact administrator to revise store location
          </p>
        </div>
      </div>

      {/* Reviewers logs table */}
      <div className="space-y-4 pt-2">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <span>Reviewer Activity Logs</span>
          <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold px-2 py-0.5 rounded-full">
            {ratings.length} reviews
          </span>
        </h3>

        <div className="overflow-hidden border border-slate-200 dark:border-slate-800/80 rounded-2xl bg-white dark:bg-slate-900/30 shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800 text-left text-sm">
              <thead className="bg-slate-50/70 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px] sticky top-0 backdrop-blur z-20">
                <tr>
                  <th className="px-6 py-4">User Details</th>
                  <th className="px-6 py-4">Postal Address</th>
                  <th className="px-6 py-4 text-center">Submitted Rating</th>
                  <th className="px-6 py-4 text-right">Rated At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-300">
                {ratings.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 italic bg-white dark:bg-slate-900/10">
                      No reviews have been submitted for your store yet.
                    </td>
                  </tr>
                ) : (
                  ratings.map((rate) => (
                    <tr key={rate.ratingId} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors duration-150">
                      <td className="px-6 py-4.5">
                        <div className="flex items-center space-x-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase shrink-0">
                            {rate.user.name.slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate">{rate.user.name}</p>
                            <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">{rate.user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4.5 max-w-xs truncate">{rate.user.address}</td>
                      <td className="px-6 py-4.5 text-center">
                        <div className="inline-flex items-center space-x-1.5 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-100 dark:border-amber-900/40 px-3 py-1 text-xs font-extrabold text-amber-600 dark:text-amber-400">
                          <span>{rate.rating}.0</span>
                          <Star className="h-3.5 w-3.5 fill-current" />
                        </div>
                      </td>
                      <td className="px-6 py-4.5 text-right text-xs text-slate-500 dark:text-slate-500">
                        <div className="inline-flex items-center space-x-1">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{new Date(rate.ratedAt).toLocaleString()}</span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
