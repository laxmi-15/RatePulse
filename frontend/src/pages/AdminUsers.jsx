import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import SearchAutocomplete from '../components/SearchAutocomplete';
import { TableSkeleton } from '../components/LoadingSkeleton';
import { ChevronDown, ChevronUp, AlertCircle, Eye, Shield, X, ArrowUpDown } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 1. Debounce Search Input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // 2. Fetch Users
  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/users', {
        params: { search: debouncedSearch, page, limit, sortBy, sortOrder }
      });
      if (res.data.status === 'success') {
        setUsers(res.data.data.users);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, sortBy, sortOrder, debouncedSearch]);

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const renderSortIcon = (field) => {
    if (sortBy !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 ml-1.5 opacity-40 text-slate-400 group-hover:opacity-100 transition-opacity" />;
    }
    return sortOrder === 'asc' ? (
      <ChevronUp className="h-4 w-4 ml-1.5 text-indigo-500 font-bold" />
    ) : (
      <ChevronDown className="h-4 w-4 ml-1.5 text-indigo-500 font-bold" />
    );
  };

  const clearFilter = () => {
    setSearch('');
  };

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
      className="space-y-6 text-left"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
          Manage Users
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          View, search, sort, and inspect registered user profile records and active system roles
        </p>
      </div>

      {error && (
        <div className="flex items-center space-x-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Toolbar / Search */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <SearchAutocomplete
          placeholder="Search users by name, email, role, or address..."
          endpoint="/admin/users"
          searchVal={search}
          setSearchVal={setSearch}
          onSearchSubmit={(val) => {
            setSearch(val);
          }}
        />

        {/* Filter chips / info */}
        <div className="flex items-center space-x-3 text-sm shrink-0 sm:ml-auto">
          {debouncedSearch && (
            <button
              onClick={clearFilter}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 rounded-xl text-xs font-bold transition-all hover:bg-indigo-100/50 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <span>Query: "{debouncedSearch}"</span>
              <X className="h-3 w-3 shrink-0" />
            </button>
          )}
          <span className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-wider">
            Total Results: <span className="text-slate-800 dark:text-slate-200 font-extrabold">{pagination.total}</span>
          </span>
        </div>
      </div>

      {/* Users responsive table */}
      {loading ? (
        <TableSkeleton cols={5} rows={limit} />
      ) : (
        <div className="overflow-hidden border border-slate-200 dark:border-slate-800/80 rounded-2xl bg-white dark:bg-slate-900/30 shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm">
              <thead className="bg-slate-50/70 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px] sticky top-0 backdrop-blur z-20">
                <tr>
                  <th
                    onClick={() => toggleSort('name')}
                    className="px-6 py-4 cursor-pointer hover:bg-slate-100/30 dark:hover:bg-slate-800/50 transition-colors group select-none"
                  >
                    <div className="flex items-center">
                      <span>Name</span>
                      {renderSortIcon('name')}
                    </div>
                  </th>
                  <th
                    onClick={() => toggleSort('email')}
                    className="px-6 py-4 cursor-pointer hover:bg-slate-100/30 dark:hover:bg-slate-800/50 transition-colors group select-none"
                  >
                    <div className="flex items-center">
                      <span>Email</span>
                      {renderSortIcon('email')}
                    </div>
                  </th>
                  <th
                    onClick={() => toggleSort('address')}
                    className="px-6 py-4 cursor-pointer hover:bg-slate-100/30 dark:hover:bg-slate-800/50 transition-colors group select-none"
                  >
                    <div className="flex items-center">
                      <span>Address</span>
                      {renderSortIcon('address')}
                    </div>
                  </th>
                  <th
                    onClick={() => toggleSort('role')}
                    className="px-6 py-4 cursor-pointer hover:bg-slate-100/30 dark:hover:bg-slate-800/50 transition-colors group select-none"
                  >
                    <div className="flex items-center">
                      <span>Role</span>
                      {renderSortIcon('role')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-300">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 italic bg-white dark:bg-slate-900/10">
                      No users found matching query criteria.
                    </td>
                  </tr>
                ) : (
                  users.map((usr) => (
                    <tr key={usr.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors duration-150">
                      <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">
                        <div className="flex items-center space-x-3">
                          <div className={`flex h-8.5 w-8.5 items-center justify-center rounded-xl border text-xs font-extrabold uppercase shrink-0 ${getAvatarBgClass(usr.role)}`}>
                            {usr.name.slice(0, 2)}
                          </div>
                          <span className="truncate">{usr.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">{usr.email}</td>
                      <td className="px-6 py-4 max-w-xs truncate">{usr.address}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide border ${getRoleBadgeClass(
                            usr.role
                          )}`}
                        >
                          {usr.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/admin/users/${usr.id}`}
                          className="inline-flex items-center space-x-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30 rounded-lg px-2.5 py-1.5 hover:shadow-sm"
                        >
                          <Eye className="h-3.5 w-3.5 shrink-0" />
                          <span>Inspect</span>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination bar */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 px-6 py-4 bg-slate-50/50 dark:bg-slate-900/20">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                Previous
              </button>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                Page <span className="font-semibold text-slate-950 dark:text-white">{page}</span> of {pagination.pages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, pagination.pages))}
                disabled={page === pagination.pages}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
