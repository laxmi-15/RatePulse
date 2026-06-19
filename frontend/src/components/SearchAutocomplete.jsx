import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { SuggestionSkeleton } from './LoadingSkeleton';

export default function SearchAutocomplete({
  placeholder = 'Search...',
  endpoint,
  queryParam = 'search',
  onSearchSubmit,
  searchVal,
  setSearchVal,
  displayField = 'name',
  secondaryDisplayField = 'email',
  extraParams = {},
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const dropdownRef = useRef(null);
  const debounceTimer = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle autocomplete search suggestions (debounced)
  const fetchSuggestions = async (query) => {
    if (!query.trim()) {
      setSuggestions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await api.get(endpoint, {
        params: {
          [queryParam]: query,
          page: 1,
          limit: 5,
          ...extraParams,
        },
      });

      let items = [];
      if (response.data.status === 'success') {
        const data = response.data.data;
        if (data.stores) items = data.stores;
        else if (data.users) items = data.users;
        else if (Array.isArray(data)) items = data;
      }
      setSuggestions(items.slice(0, 5));
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setSearchVal(val);
    setActiveIndex(-1);

    if (val.trim()) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
      setSuggestions([]);
    }

    // Debounce 300ms
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      fetchSuggestions(val);
    }, 300);
  };

  const handleSelect = (item) => {
    const displayVal = typeof displayField === 'function' ? displayField(item) : item[displayField];
    setSearchVal(displayVal);
    setIsOpen(false);
    setSuggestions([]);
    if (onSearchSubmit) {
      onSearchSubmit(displayVal);
    }
  };

  const handleKeyDown = (e) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < suggestions.length) {
        handleSelect(suggestions[activeIndex]);
      } else {
        setIsOpen(false);
        if (onSearchSubmit) {
          onSearchSubmit(searchVal);
        }
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsOpen(false);
    if (onSearchSubmit) {
      onSearchSubmit(searchVal);
    }
  };

  const clearSearch = () => {
    setSearchVal('');
    setIsOpen(false);
    setSuggestions([]);
    if (onSearchSubmit) {
      onSearchSubmit('');
    }
  };

  const highlightMatch = (text, query) => {
    if (!query || !text) return text;
    const escapedQuery = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    const parts = text.split(regex);

    return (
      <>
        {parts.map((part, i) =>
          regex.test(part) ? (
            <mark
              key={i}
              className="bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-semibold rounded px-0.5 border-b border-indigo-300 dark:border-indigo-800"
            >
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  return (
    <div ref={dropdownRef} className="relative w-full sm:max-w-md">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 dark:text-slate-500">
          <Search className="h-4.5 w-4.5" />
        </div>
        <input
          type="text"
          placeholder={placeholder}
          value={searchVal}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (searchVal.trim()) setIsOpen(true);
          }}
          className="block w-full rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 pl-11 pr-10 py-2.5 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all duration-200 text-sm"
        />
        {searchVal && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-lg"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        )}
      </form>

      {/* Autocomplete Suggestions Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900 shadow-2xl"
          >
            {loading ? (
              <SuggestionSkeleton />
            ) : suggestions.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 dark:text-slate-500 italic bg-white dark:bg-slate-900">
                No matching records found.
              </div>
            ) : (
              <ul className="p-1.5 space-y-0.5 max-h-60 overflow-y-auto bg-white dark:bg-slate-900">
                {suggestions.map((item, index) => {
                  const displayVal = typeof displayField === 'function' ? displayField(item) : item[displayField];
                  const secondaryVal = typeof secondaryDisplayField === 'function' ? secondaryDisplayField(item) : item[secondaryDisplayField];

                  return (
                    <li
                      key={item.id || index}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={`flex flex-col px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors duration-150 ${
                        index === activeIndex
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="text-sm font-semibold truncate">
                        {highlightMatch(displayVal, searchVal)}
                      </span>
                      {secondaryVal && (
                        <span className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">
                          {highlightMatch(secondaryVal, searchVal)}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
