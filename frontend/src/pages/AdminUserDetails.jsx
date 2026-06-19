import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, User, Mail, MapPin, Calendar, Shield, Star, Store, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminUserDetails() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUserDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/admin/users/${id}`);
        if (res.data.status === 'success') {
          setProfile(res.data.data.user);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to retrieve user details.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading user profile details...</p>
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
        <Link to="/admin/users" className="inline-flex items-center space-x-2 text-sm text-slate-400 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-lg">
          <ArrowLeft className="h-4.5 w-4.5" />
          <span>Back to Users</span>
        </Link>
        <div className="flex items-center space-x-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      </motion.div>
    );
  }

  if (!profile) return null;

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/35';
      case 'STORE_OWNER':
        return 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-900/35';
      case 'USER':
      default:
        return 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/35';
    }
  };

  const getAvatarBgClass = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/40';
      case 'STORE_OWNER':
        return 'bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-900/40';
      case 'USER':
      default:
        return 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/40';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8 max-w-4xl text-left"
    >
      {/* Back button */}
      <div>
        <Link
          to="/admin/users"
          className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-lg"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
          <span>Back to Manage Users</span>
        </Link>
      </div>

      {/* Profile Overview Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start sm:items-center shadow-sm dark:shadow-2xl/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />
        <div className={`flex h-20 w-20 items-center justify-center rounded-2xl border text-2xl font-extrabold uppercase shrink-0 ${getAvatarBgClass(profile.role)}`}>
          {profile.name?.slice(0, 2) || 'UR'}
        </div>
        <div className="flex-1 space-y-2.5 z-10 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold text-slate-950 dark:text-white leading-tight truncate">{profile.name}</h1>
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider border ${getRoleBadgeClass(profile.role)}`}>
              {profile.role.replace('_', ' ')}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/60">
            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-indigo-500 shrink-0" />
              <span className="truncate">{profile.email}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-indigo-500 shrink-0" />
              <span>Joined {new Date(profile.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center space-x-2 sm:col-span-2">
              <MapPin className="h-4 w-4 text-indigo-500 shrink-0" />
              <span className="truncate">{profile.address}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Role details panels */}

      {/* Normal User: rating history */}
      {profile.role === 'USER' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Star className="h-5 w-5 text-yellow-500 fill-yellow-500/10 shrink-0" />
            <span>Ratings Submitted ({profile.ratings?.length || 0})</span>
          </h3>

          <div className="overflow-hidden border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900/30 shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm">
              <thead className="bg-slate-50/70 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px] sticky top-0 backdrop-blur z-20">
                <tr>
                  <th className="px-6 py-4">Store Details</th>
                  <th className="px-6 py-4">Physical Address</th>
                  <th className="px-6 py-4 text-center">Score</th>
                  <th className="px-6 py-4 text-right">Rated At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-300">
                {(!profile.ratings || profile.ratings.length === 0) ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 italic bg-white dark:bg-slate-900/10">
                      This user has not submitted any store ratings yet.
                    </td>
                  </tr>
                ) : (
                  profile.ratings.map((rate) => (
                    <tr key={rate.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors duration-150">
                      <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">
                        <div className="flex items-center space-x-3">
                          <div className="flex h-8.5 w-8.5 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-950/45 border border-purple-100 dark:border-purple-900/30 text-purple-600 dark:text-purple-400 text-xs font-extrabold uppercase shrink-0">
                            {rate.store?.name?.slice(0, 2) || 'ST'}
                          </div>
                          <span>{rate.store?.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 truncate max-w-xs">{rate.store?.address}</td>
                      <td className="px-6 py-4 text-center">
                        <div className="inline-flex items-center space-x-1 rounded bg-yellow-50 dark:bg-yellow-950/50 border border-yellow-100 dark:border-yellow-900/40 px-2.5 py-0.5 text-xs font-bold text-yellow-600 dark:text-yellow-400">
                          <span>{rate.rating}.0</span>
                          <Star className="h-3 w-3 fill-current shrink-0" />
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right text-slate-400 dark:text-slate-500 text-xs">
                        {new Date(rate.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Store Owner: owned store */}
      {profile.role === 'STORE_OWNER' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Store className="h-5 w-5 text-indigo-500 shrink-0" />
            <span>Assigned Store Details</span>
          </h3>

          {!profile.store ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-slate-400 dark:text-slate-500 italic shadow-sm">
              No store has been assigned to this owner yet. Add a store to link them.
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-2xl/10 grid grid-cols-1 md:grid-cols-2 gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />
              <div className="z-10">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-extrabold">Store Name</p>
                <p className="text-lg font-bold text-slate-800 dark:text-white mt-1">{profile.store.name}</p>
              </div>
              <div className="z-10">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-extrabold">Store Email</p>
                <p className="text-lg font-bold text-slate-800 dark:text-white mt-1">{profile.store.email}</p>
              </div>
              <div className="md:col-span-2 z-10">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-extrabold">Store Location</p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{profile.store.address}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
