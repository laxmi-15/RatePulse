import React, { useState, useEffect } from 'react';
import api from '../services/api';
import SearchAutocomplete from '../components/SearchAutocomplete';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { Star, AlertCircle, RefreshCw, X, Check, Heart, MapPin, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UserDashboard() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 6, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Rating Modal States
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [ratingVal, setRatingVal] = useState(0);
  const [hoverVal, setHoverVal] = useState(0);
  const [modalError, setModalError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // 1. Debounce Search Input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // 2. Fetch Stores (triggered on page or debounced search changes)
  const fetchStores = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/stores', {
        params: { search: debouncedSearch, page, limit }
      });
      if (res.data.status === 'success') {
        setStores(res.data.data.stores);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stores.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [page, debouncedSearch]);

  const openRatingModal = (store) => {
    setSelectedStore(store);
    setRatingVal(store.userRating || 0);
    setModalError('');
    setModalOpen(true);
  };

  const closeRatingModal = () => {
    setModalOpen(false);
    setSelectedStore(null);
    setRatingVal(0);
    setHoverVal(0);
  };

  const handleRatingSubmit = async () => {
    if (ratingVal < 1 || ratingVal > 5) {
      setModalError('Please select a rating score between 1 and 5.');
      return;
    }

    setModalLoading(true);
    setModalError('');
    try {
      const res = await api.post(`/ratings/stores/${selectedStore.id}`, { rating: ratingVal });
      if (res.data.status === 'success') {
        setToastMessage(`Your rating of ${ratingVal} stars has been saved.`);
        setTimeout(() => setToastMessage(''), 4000);

        closeRatingModal();
        fetchStores();
      }
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to submit rating.');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="space-y-8 relative text-left">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 rounded-2xl bg-indigo-600 border border-indigo-500 px-5 py-3.5 text-sm font-semibold text-white shadow-2xl"
          >
            <Check className="h-5 w-5 shrink-0 bg-indigo-500 rounded-full p-0.5" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Find & Rate Stores</span>
            <Sparkles className="h-6 w-6 text-indigo-500 animate-pulse-subtle" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Discover top-rated outlets and submit your personal feedback
          </p>
        </div>
        <button
          onClick={fetchStores}
          disabled={loading}
          className="flex items-center space-x-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm cursor-pointer transition-all duration-200 self-start sm:self-center shrink-0 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center space-x-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Autocomplete Search input */}
      <div className="flex flex-col sm:flex-row gap-4 items-center bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 rounded-2xl shadow-sm">
        <SearchAutocomplete
          placeholder="Search stores by name or address..."
          endpoint="/stores"
          searchVal={search}
          setSearchVal={setSearch}
          onSearchSubmit={(val) => {
            setSearch(val);
          }}
        />

        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 sm:ml-auto">
          Matches: <span className="text-slate-900 dark:text-white font-extrabold">{pagination.total}</span>
        </div>
      </div>

      {/* Stores Grid (Cards) */}
      {loading ? (
        <CardSkeleton count={limit} />
      ) : stores.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-sm">
          <p className="text-slate-500 dark:text-slate-400 font-bold mb-2">No stores found matching your search.</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">Try adjusting your spelling or searching by a broader address criteria.</p>
        </div>
      ) : (
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: { staggerChildren: 0.05 }
            }
          }}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {stores.map((store) => (
            <motion.div
              key={store.id}
              variants={{
                hidden: { opacity: 0, y: 15 },
                show: { opacity: 1, y: 0 }
              }}
              whileHover={{ y: -3, transition: { duration: 0.15 } }}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-2xl/10 flex flex-col justify-between hover:border-slate-350 dark:hover:border-slate-700/80 transition-all duration-300 relative overflow-hidden"
            >
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate">{store.name}</h3>
                <div className="flex items-start space-x-1.5 text-xs text-slate-400 dark:text-slate-500 mt-2 min-h-8">
                  <MapPin className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                  <span className="line-clamp-2 leading-snug">{store.address}</span>
                </div>

                {/* Overall rating badge */}
                <div className="mt-4 flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-950/60 rounded-xl px-3 py-2 w-fit border border-slate-100 dark:border-slate-800">
                  <Star className="h-4.5 w-4.5 text-yellow-500 fill-yellow-500 shrink-0" />
                  <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">{store.overallRating.toFixed(1)}</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">({store.ratingsCount} reviews)</span>
                </div>
              </div>

              {/* User personal rating and submission button */}
              <div className="border-t border-slate-100 dark:border-slate-800/60 mt-5 pt-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-extrabold">Your Rating</p>
                  {store.userRating ? (
                    <div className="flex items-center space-x-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            s <= store.userRating ? 'text-indigo-500 fill-indigo-500' : 'text-slate-200 dark:text-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 dark:text-slate-500 italic mt-1.5">Not rated yet</p>
                  )}
                </div>

                <button
                  onClick={() => openRatingModal(store)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold shadow-sm transition-all duration-200 active:scale-95 cursor-pointer focus:ring-2 focus:ring-indigo-500 focus:outline-none ${
                    store.userRating
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 border border-transparent'
                      : 'bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-md hover:shadow-indigo-500/15'
                  }`}
                >
                  {store.userRating ? 'Change Rating' : 'Rate Store'}
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination controls */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center space-x-2 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            Previous
          </button>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Page <span className="font-semibold text-slate-950 dark:text-white">{page}</span> of {pagination.pages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(p + 1, pagination.pages))}
            disabled={page === pagination.pages}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            Next
          </button>
        </div>
      )}

      {/* Interactive Rating Modal Overlay */}
      <AnimatePresence>
        {modalOpen && selectedStore && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeRatingModal}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl relative z-10"
            >
              {/* Close button */}
              <button
                onClick={closeRatingModal}
                className="absolute top-4 right-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <X className="h-5.5 w-5.5" />
              </button>

              <div className="text-center space-y-4 pt-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-500 mx-auto border border-amber-100 dark:border-amber-900/30">
                  <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                    {selectedStore.userRating ? 'Modify Store Rating' : 'Submit Store Rating'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                    How would you rate your experience at <span className="font-semibold text-indigo-600 dark:text-indigo-400">{selectedStore.name}</span>?
                  </p>
                </div>

                {modalError && (
                  <div className="flex items-center space-x-2 rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-600 dark:text-red-400 animate-pulse-subtle">
                    <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                    <span>{modalError}</span>
                  </div>
                )}

                {/* Star selector (1 to 5) */}
                <div className="flex items-center justify-center space-x-2 py-4">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <motion.button
                      key={s}
                      type="button"
                      onClick={() => setRatingVal(s)}
                      onMouseEnter={() => setHoverVal(s)}
                      onMouseLeave={() => setHoverVal(0)}
                      whileTap={{ scale: 0.9 }}
                      className="p-1 focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-xl"
                    >
                      <Star
                        className={`h-9 w-9 transition-colors duration-150 ${
                          s <= (hoverVal || ratingVal)
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-slate-200 dark:text-slate-800'
                        }`}
                      />
                    </motion.button>
                  ))}
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    onClick={closeRatingModal}
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRatingSubmit}
                    disabled={modalLoading || ratingVal === 0}
                    className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-98 transition-colors disabled:opacity-50 flex items-center justify-center space-x-1 cursor-pointer focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    {modalLoading ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <span>{selectedStore.userRating ? 'Update' : 'Submit'}</span>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
