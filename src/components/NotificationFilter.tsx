import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X, Calendar } from 'lucide-react';

interface NotificationFilterProps {
  filterStatus: string[];
  filterType: string[];
  filterPriority: string[];
  filterCreatedDateFrom: string;
  filterCreatedDateTo: string;
  filterExpiryDateFrom: string;
  filterExpiryDateTo: string;
  toggleFilterStatus: (status: string) => void;
  toggleFilterType: (type: string) => void;
  toggleFilterPriority: (priority: string) => void;
  setFilterCreatedDateFrom: (date: string) => void;
  setFilterCreatedDateTo: (date: string) => void;
  setFilterExpiryDateFrom: (date: string) => void;
  setFilterExpiryDateTo: (date: string) => void;
  clearAllFilters: () => void;
  onClose: () => void;
}

export function NotificationFilter({
  filterStatus,
  filterType,
  filterPriority,
  filterCreatedDateFrom,
  filterCreatedDateTo,
  filterExpiryDateFrom,
  filterExpiryDateTo,
  toggleFilterStatus,
  toggleFilterType,
  toggleFilterPriority,
  setFilterCreatedDateFrom,
  setFilterCreatedDateTo,
  setFilterExpiryDateFrom,
  setFilterExpiryDateTo,
  clearAllFilters,
  onClose
}: NotificationFilterProps) {
  const hasActiveFilters = 
    filterStatus.length > 0 || 
    filterType.length > 0 || 
    filterPriority.length > 0 ||
    filterCreatedDateFrom !== '' ||
    filterCreatedDateTo !== '' ||
    filterExpiryDateFrom !== '' ||
    filterExpiryDateTo !== '';

  const activeFilterCount = 
    filterStatus.length + 
    filterType.length + 
    filterPriority.length +
    (filterCreatedDateFrom ? 1 : 0) +
    (filterCreatedDateTo ? 1 : 0) +
    (filterExpiryDateFrom ? 1 : 0) +
    (filterExpiryDateTo ? 1 : 0);

  return (
    <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg shadow-xl border border-slate-200 z-50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
        <h3 className="text-sm font-semibold text-slate-900">Filter Notifications</h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-slate-200 rounded transition-colors"
        >
          <X className="h-4 w-4 text-slate-600" />
        </button>
      </div>

      {/* Filter Content */}
      <div className="p-4 space-y-4 max-h-[500px] overflow-y-auto">
        {/* Status Filter */}
        <div>
          <h4 className="text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">Status</h4>
          <div className="space-y-2">
            {[
              { value: 'active', label: 'Active', color: 'text-green-600' },
              { value: 'paused', label: 'Paused', color: 'text-yellow-600' },
              { value: 'expired', label: 'Expired', color: 'text-slate-600' }
            ].map((status) => (
              <label
                key={status.value}
                className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-2 rounded transition-colors"
              >
                <input
                  type="checkbox"
                  checked={filterStatus.includes(status.value)}
                  onChange={() => toggleFilterStatus(status.value)}
                  className="w-4 h-4 text-cyan-600 border-slate-300 rounded focus:ring-2 focus:ring-cyan-500"
                />
                <span className={`text-sm font-medium ${status.color}`}>{status.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Type Filter */}
        <div className="border-t border-slate-200 pt-4">
          <h4 className="text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">Type</h4>
          <div className="space-y-2">
            {[
              { value: 'info', label: 'Info', icon: <Info className="h-4 w-4 text-blue-600" /> },
              { value: 'success', label: 'Success', icon: <CheckCircle className="h-4 w-4 text-green-600" /> },
              { value: 'warning', label: 'Warning', icon: <AlertCircle className="h-4 w-4 text-yellow-600" /> },
              { value: 'error', label: 'Error', icon: <XCircle className="h-4 w-4 text-red-600" /> }
            ].map((type) => (
              <label
                key={type.value}
                className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-2 rounded transition-colors"
              >
                <input
                  type="checkbox"
                  checked={filterType.includes(type.value)}
                  onChange={() => toggleFilterType(type.value)}
                  className="w-4 h-4 text-cyan-600 border-slate-300 rounded focus:ring-2 focus:ring-cyan-500"
                />
                {type.icon}
                <span className="text-sm text-slate-700">{type.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Priority Filter */}
        <div className="border-t border-slate-200 pt-4">
          <h4 className="text-xs font-medium text-slate-700 uppercase tracking-wider mb-2">Priority</h4>
          <div className="space-y-2">
            {[
              { value: 'high', label: 'High', color: 'text-red-600 font-medium' },
              { value: 'normal', label: 'Normal', color: 'text-slate-700' },
              { value: 'low', label: 'Low', color: 'text-slate-500' }
            ].map((priority) => (
              <label
                key={priority.value}
                className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-2 rounded transition-colors"
              >
                <input
                  type="checkbox"
                  checked={filterPriority.includes(priority.value)}
                  onChange={() => toggleFilterPriority(priority.value)}
                  className="w-4 h-4 text-cyan-600 border-slate-300 rounded focus:ring-2 focus:ring-cyan-500"
                />
                <span className={`text-sm ${priority.color}`}>{priority.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Created Date Filter */}
        <div className="border-t border-slate-200 pt-4">
          <h4 className="text-xs font-medium text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            Created Date
          </h4>
          <div className="space-y-2">
            <div>
              <label className="text-xs text-slate-600 mb-1 block">From</label>
              <input
                type="date"
                value={filterCreatedDateFrom}
                onChange={(e) => setFilterCreatedDateFrom(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 mb-1 block">To</label>
              <input
                type="date"
                value={filterCreatedDateTo}
                onChange={(e) => setFilterCreatedDateTo(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Expiry Date Filter */}
        <div className="border-t border-slate-200 pt-4">
          <h4 className="text-xs font-medium text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            Expiry Date
          </h4>
          <div className="space-y-2">
            <div>
              <label className="text-xs text-slate-600 mb-1 block">From</label>
              <input
                type="date"
                value={filterExpiryDateFrom}
                onChange={(e) => setFilterExpiryDateFrom(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 mb-1 block">To</label>
              <input
                type="date"
                value={filterExpiryDateTo}
                onChange={(e) => setFilterExpiryDateTo(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
        <button
          onClick={clearAllFilters}
          disabled={!hasActiveFilters}
          className="text-sm text-slate-600 hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Clear all
        </button>
        <div className="text-xs text-slate-500">
          {hasActiveFilters && (
            <span>
              {activeFilterCount} filter(s) active
            </span>
          )}
        </div>
      </div>
    </div>
  );
}