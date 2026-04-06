import React, { useState } from 'react';
import { ChevronDown, ChevronUp, TrendingUp, DollarSign, Target, Sparkles } from 'lucide-react';
import { Card } from './ui/card';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

interface BudgetChangeAlertProps {
  spendIncrease?: number;
  spendAmount?: number;
  conversionIncrease?: number;
  conversionCount?: number;
  incrementalRoas?: number;
  confidence?: number;
  date?: string;
  isCollapsed?: boolean;
  className?: string;
}

export function BudgetChangeAlert({
  spendIncrease = 47,
  spendAmount = 18420,
  conversionIncrease = 92,
  conversionCount = 1847,
  incrementalRoas = 4.8,
  confidence = 98,
  date = 'Nov 12',
  isCollapsed: initialCollapsed = false,
  className = ''
}: BudgetChangeAlertProps) {
  const [isCollapsed, setIsCollapsed] = useState(initialCollapsed);

  // Sample sparkline data
  const sparklineData = [
    { value: 100 },
    { value: 120 },
    { value: 115 },
    { value: 140 },
    { value: 138 },
    { value: 147 }
  ];

  return (
    <Card 
      className={`relative overflow-hidden border border-blue-200/50 bg-gradient-to-br from-white/90 via-blue-50/60 to-purple-50/60 backdrop-blur-xl shadow-lg ${className}`}
      style={{
        boxShadow: '0 8px 32px rgba(59, 130, 246, 0.12), 0 2px 8px rgba(139, 92, 246, 0.08)'
      }}
    >
      {/* Glassmorphic overlay */}
      <div className="absolute inset-0 bg-white/40 backdrop-blur-sm pointer-events-none"></div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <div className="px-4 py-3 border-b border-blue-200/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 shadow-md">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900">Budget Change Alert</h3>
            </div>
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1 rounded-md hover:bg-white/60 transition-colors"
            >
              {isCollapsed ? (
                <ChevronDown className="h-4 w-4 text-gray-600" />
              ) : (
                <ChevronUp className="h-4 w-4 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        {/* Main Content */}
        {!isCollapsed && (
          <div className="p-4 space-y-4">
            {/* Alert Message */}
            <div className="space-y-2">
              <p className="text-sm leading-relaxed text-gray-800">
                You{' '}
                <span className="inline-flex items-center gap-0.5 font-semibold text-blue-600">
                  <TrendingUp className="h-3.5 w-3.5" />
                  spend {spendIncrease}%
                </span>{' '}
                <span className="font-medium text-gray-900">
                  (+${spendAmount.toLocaleString()})
                </span>{' '}
                on <span className="font-medium text-gray-900">{date}</span> →{' '}
                <span className="inline-flex items-center gap-0.5 font-semibold text-green-600">
                  +{conversionIncrease}% conversions
                </span>{' '}
                <span className="font-medium text-gray-900">
                  (+{conversionCount.toLocaleString()})
                </span>
              </p>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-3">
              {/* Incremental ROAS */}
              <div className="p-3 rounded-lg bg-white/70 border border-green-200/50 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign className="h-3.5 w-3.5 text-green-600" />
                  <span className="text-xs font-medium text-gray-600">Incr. ROAS</span>
                </div>
                <div className="text-xl font-bold text-green-700">
                  {incrementalRoas.toFixed(1)}×
                </div>
              </div>

              {/* Confidence */}
              <div className="p-3 rounded-lg bg-white/70 border border-purple-200/50 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="h-3.5 w-3.5 text-purple-600" />
                  <span className="text-xs font-medium text-gray-600">Confidence</span>
                </div>
                <div className="text-xl font-bold text-purple-700">
                  {confidence}%
                </div>
              </div>
            </div>

            {/* Sparkline */}
            <div className="pt-2">
              <div className="text-xs font-medium text-gray-600 mb-2">Spend Trend (6 days)</div>
              <div className="h-12 w-full rounded-md bg-white/50 border border-blue-200/30 p-1">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sparklineData}>
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={true}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Action Hint */}
            <div className="pt-2 border-t border-blue-200/30">
              <p className="text-xs text-gray-600">
                <span className="font-medium text-blue-600">💡 Insight:</span> This budget increase drove strong incremental returns. Consider scaling further.
              </p>
            </div>
          </div>
        )}

        {/* Collapsed Preview */}
        {isCollapsed && (
          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-blue-600">+{spendIncrease}% spend</span>
                <span className="text-gray-400">→</span>
                <span className="font-medium text-green-600">+{conversionIncrease}% conv</span>
              </div>
              <div className="text-xs font-semibold text-purple-600">
                {incrementalRoas.toFixed(1)}× ROAS
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom accent bar */}
      <div className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500"></div>
    </Card>
  );
}
