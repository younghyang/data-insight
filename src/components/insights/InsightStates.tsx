// Empty, Loading, and Error states for Insight Engine

import React from 'react';
import { Lightbulb, Loader2, AlertCircle, TrendingUp } from 'lucide-react';

export function InsightEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="bg-slate-100 rounded-full p-4 mb-4">
        <Lightbulb className="h-8 w-8 text-slate-400" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 mb-2">
        No significant changes detected
      </h3>
      <p className="text-sm text-slate-600 text-center max-w-md">
        Your metrics are stable. We'll notify you when we detect meaningful patterns or trends.
      </p>
    </div>
  );
}

export function InsightLoadingState() {
  return (
    <div className="px-4 pb-4 pt-2 bg-slate-50/30 space-y-4">
      {/* Skeleton for primary card */}
      <div className="bg-white rounded-lg border border-slate-200 p-6 animate-pulse">
        <div className="h-5 w-32 bg-slate-200 rounded mb-4" />
        <div className="h-6 w-3/4 bg-slate-200 rounded mb-4" />
        <div className="h-12 w-40 bg-slate-200 rounded mb-2" />
        <div className="h-4 w-full bg-slate-200 rounded mb-2" />
        <div className="h-4 w-2/3 bg-slate-200 rounded mb-6" />
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="h-3 w-24 bg-slate-200 rounded" />
            <div className="h-3 w-full bg-slate-200 rounded" />
            <div className="h-3 w-full bg-slate-200 rounded" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-24 bg-slate-200 rounded" />
            <div className="h-3 w-full bg-slate-200 rounded" />
            <div className="h-3 w-full bg-slate-200 rounded" />
          </div>
        </div>
      </div>

      {/* Skeleton for grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-lg border border-slate-200 p-4 animate-pulse">
            <div className="h-4 w-24 bg-slate-200 rounded mb-3" />
            <div className="h-5 w-3/4 bg-slate-200 rounded mb-3" />
            <div className="h-10 w-32 bg-slate-200 rounded mb-3" />
            <div className="h-3 w-full bg-slate-200 rounded mb-2" />
            <div className="h-3 w-2/3 bg-slate-200 rounded" />
          </div>
        ))}
      </div>

      {/* Loading indicator */}
      <div className="flex items-center justify-center gap-2 py-4">
        <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
        <span className="text-sm text-slate-600">Analyzing data...</span>
      </div>
    </div>
  );
}

export function InsightErrorState({ error, onRetry }: { error: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="bg-rose-100 rounded-full p-4 mb-4">
        <AlertCircle className="h-8 w-8 text-rose-600" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 mb-2">
        Unable to load insights
      </h3>
      <p className="text-sm text-slate-600 text-center max-w-md mb-4">
        {error || 'An error occurred while generating insights. Please try again.'}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  );
}

// Pattern Detection Component
export function PatternDetection({ patterns }: { patterns: string[] }) {
  if (patterns.length === 0) return null;
  
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4">
      <div className="flex items-start gap-3">
        <TrendingUp className="h-5 w-5 text-cyan-600 mt-0.5 shrink-0" />
        <div className="flex-1">
          <h4 className="text-xs font-bold text-slate-900 mb-2 uppercase tracking-wide">
            Pattern Detection
          </h4>
          <div className="space-y-2">
            {patterns.map((pattern, idx) => {
              // Parse pattern if it has title — description format
              const [title, ...descParts] = pattern.split('—');
              const description = descParts.join('—').trim();

              return (
                <div key={idx} className="last:mb-0">
                  {description ? (
                    <>
                      <p className="text-sm font-semibold text-slate-900">{title.trim()}</p>
                      <p className="text-xs text-slate-600 leading-relaxed">{description}</p>
                    </>
                  ) : (
                    <p className="text-xs text-slate-600 leading-relaxed">{pattern}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// Executive Summary Component
export function ExecutiveSummary({ summary }: { summary: string }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4">
      <h4 className="text-xs font-bold text-slate-900 mb-2 uppercase tracking-wide">
        Executive Summary
      </h4>
      <p className="text-sm text-slate-700 leading-relaxed">
        {summary}
      </p>
    </div>
  );
}