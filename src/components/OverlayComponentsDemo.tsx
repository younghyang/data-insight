import React, { useState } from 'react';
import { Card } from './ui/card';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, BarChart, Bar } from 'recharts';
import { ChartHoverPanel } from './ChartHoverPanel';
import { BudgetChangeAlert } from './BudgetChangeAlert';
import { TrendingUp, DollarSign, MousePointer, Target } from 'lucide-react';

/**
 * This component demonstrates the new overlay components:
 * 1. ChartHoverPanel - appears when hovering over chart data points
 * 2. BudgetChangeAlert - glassmorphic sidebar card
 * 
 * These are separate, movable layers designed to be placed on top of existing UI.
 */
export function OverlayComponentsDemo() {
  const [showHoverPanel, setShowHoverPanel] = useState(true);

  // Sample chart data
  const chartData = [
    { day: 'Mon', revenue: 2400, conversions: 120 },
    { day: 'Tue', revenue: 1398, conversions: 98 },
    { day: 'Wed', revenue: 9800, conversions: 340 },
    { day: 'Thu', revenue: 3908, conversions: 180 },
    { day: 'Fri', revenue: 4800, conversions: 220 },
    { day: 'Sat', revenue: 3800, conversions: 190 },
    { day: 'Sun', revenue: 4300, conversions: 210 }
  ];

  const kpiData = [
    {
      title: 'Total Revenue',
      value: '$29,408',
      change: '+12.5%',
      trend: 'up',
      icon: DollarSign
    },
    {
      title: 'Conversions',
      value: '1,358',
      change: '+18.2%',
      trend: 'up',
      icon: Target
    },
    {
      title: 'CTR',
      value: '3.24%',
      change: '+8.1%',
      trend: 'up',
      icon: MousePointer
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Overlay Components Demo
          </h1>
          <p className="text-gray-600">
            New components ready to layer on your existing dashboard
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area - Charts */}
          <div className="lg:col-span-2 space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {kpiData.map((kpi, index) => {
                const Icon = kpi.icon;
                const TrendIcon = TrendingUp;
                return (
                  <Card key={index} className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Icon className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex items-center gap-1 text-sm text-green-600">
                        <TrendIcon className="h-3 w-3" />
                        <span>{kpi.change}</span>
                      </div>
                    </div>
                    <div className="text-2xl font-semibold mb-1">{kpi.value}</div>
                    <div className="text-sm text-gray-600">{kpi.title}</div>
                  </Card>
                );
              })}
            </div>

            {/* Chart with Hover Panel */}
            <Card className="p-6 relative">
              <div className="mb-4">
                <h3 className="font-semibold text-gray-900 mb-1">Revenue Trend</h3>
                <p className="text-sm text-gray-600">
                  Hover over this chart to see the "Key Events & Comparisons" panel
                </p>
              </div>

              <div 
                className="h-64 w-full relative"
                onMouseEnter={() => setShowHoverPanel(true)}
                onMouseLeave={() => setShowHoverPanel(false)}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis 
                      dataKey="day" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#6b7280' }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#6b7280' }}
                      tickFormatter={(value) => `$${value / 1000}K`}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg">
                              <p className="text-xs mb-1">{payload[0].payload.day}</p>
                              <p className="font-semibold">${payload[0].value?.toLocaleString()}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#3B82F6"
                      strokeWidth={3}
                      dot={{ fill: '#3B82F6', r: 4 }}
                      activeDot={{ r: 6, fill: '#3B82F6', stroke: '#fff', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>

                {/* Hover Panel - This is the NEW component */}
                <ChartHoverPanel 
                  isVisible={showHoverPanel}
                  position="bottom-right"
                />
              </div>
            </Card>

            {/* Bar Chart Example */}
            <Card className="p-6">
              <div className="mb-4">
                <h3 className="font-semibold text-gray-900 mb-1">Conversions by Day</h3>
                <p className="text-sm text-gray-600">Another chart that could show the hover panel</p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis 
                      dataKey="day" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#6b7280' }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#6b7280' }}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg">
                              <p className="text-xs mb-1">{payload[0].payload.day}</p>
                              <p className="font-semibold">{payload[0].value} conversions</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="conversions" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Sidebar - Budget Change Alert */}
          <div className="lg:col-span-1 space-y-4">
            <div className="sticky top-8 space-y-4">
              {/* Budget Change Alert - This is the NEW component */}
              <BudgetChangeAlert />

              {/* Other sidebar cards for context */}
              <Card className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2">AI Insights</h3>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    Your top performing campaign has a 15% higher CTR than average.
                  </p>
                  <p className="text-sm text-gray-600">
                    Consider reallocating budget from Campaign B to Campaign A.
                  </p>
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Quick Actions</h3>
                <div className="space-y-2">
                  <button className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-blue-50 transition-colors">
                    Generate Report
                  </button>
                  <button className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-blue-50 transition-colors">
                    Export Data
                  </button>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <h3 className="font-semibold text-gray-900 mb-3">📦 Component Usage</h3>
          <div className="space-y-3 text-sm text-gray-700">
            <div>
              <strong className="text-blue-600">1. ChartHoverPanel:</strong>
              <pre className="mt-1 p-2 bg-white/70 rounded text-xs overflow-x-auto">
{`<ChartHoverPanel 
  isVisible={showOnHover}
  position="bottom-right" // or "below-legend"
  data={eventComparisonData} // optional custom data
/>`}
              </pre>
            </div>
            <div>
              <strong className="text-purple-600">2. BudgetChangeAlert:</strong>
              <pre className="mt-1 p-2 bg-white/70 rounded text-xs overflow-x-auto">
{`<BudgetChangeAlert 
  spendIncrease={47}
  spendAmount={18420}
  conversionIncrease={92}
  conversionCount={1847}
  incrementalRoas={4.8}
  confidence={98}
  date="Nov 12"
/>`}
              </pre>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
