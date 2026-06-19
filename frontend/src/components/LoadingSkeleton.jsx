import React from 'react';

// Stats Card Skeletons
export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 flex items-center justify-between shadow-sm animate-pulse-subtle"
        >
          <div className="space-y-3 flex-1">
            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="h-8 w-16 bg-slate-300 dark:bg-slate-700 rounded-md" />
          </div>
          <div className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}

// Table Skeleton
export function TableSkeleton({ cols = 5, rows = 5 }) {
  return (
    <div className="overflow-hidden border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900/30 animate-pulse-subtle">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900/80">
            <tr>
              {Array.from({ length: cols }).map((_, i) => (
                <th key={i} className="px-6 py-4">
                  <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {Array.from({ length: rows }).map((_, r) => (
              <tr key={r}>
                {Array.from({ length: cols }).map((_, c) => (
                  <td key={c} className="px-6 py-4.5">
                    <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Store Cards Grid Skeleton
export function CardSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-52 animate-pulse-subtle space-y-4"
        >
          <div>
            <div className="h-6 w-2/3 bg-slate-300 dark:bg-slate-800 rounded-md" />
            <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded-md mt-2" />
            <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded-md mt-1" />
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            <div className="h-8 w-20 bg-slate-300 dark:bg-slate-700 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Autocomplete Suggestions List Skeleton
export function SuggestionSkeleton() {
  return (
    <div className="p-2 space-y-1 bg-white dark:bg-slate-900 animate-pulse-subtle">
      {[1, 2, 3].map((n) => (
        <div key={n} className="flex items-center space-x-3 p-2.5 rounded-xl">
          <div className="h-5 w-5 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 bg-slate-300 dark:bg-slate-800 rounded" />
            <div className="h-3 w-1/2 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
