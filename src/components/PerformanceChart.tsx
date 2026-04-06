import React from 'react';
import { Card } from './ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const performanceData = [
  { date: 'Jan 1', revenue: 1200, clicks: 850, conversions: 32 },
  { date: 'Jan 8', revenue: 1350, clicks: 920, conversions: 38 },
  { date: 'Jan 15', revenue: 1150, clicks: 780, conversions: 28 },
  { date: 'Jan 22', revenue: 1600, clicks: 1100, conversions: 45 },
  { date: 'Jan 29', revenue: 1800, clicks: 1250, conversions: 52 },
  { date: 'Feb 5', revenue: 1450, clicks: 980, conversions: 41 },
  { date: 'Feb 12', revenue: 1750, clicks: 1180, conversions: 48 },
  { date: 'Feb 19', revenue: 2100, clicks: 1400, conversions: 58 },
  { date: 'Feb 26', revenue: 1950, clicks: 1320, conversions: 55 },
  { date: 'Mar 5', revenue: 2250, clicks: 1500, conversions: 62 }
];

const campaignData = [
  { name: 'Search Ads', performance: 85, budget: 5000, roi: 340 },
  { name: 'Display Ads', performance: 72, budget: 3000, roi: 280 },
  { name: 'Social Media', performance: 91, budget: 4500, roi: 420 },
  { name: 'Email Campaign', performance: 68, budget: 1500, roi: 250 },
  { name: 'Video Ads', performance: 79, budget: 2800, roi: 310 }
];

export function PerformanceChart() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Revenue Trend Chart */}
      <Card className="p-6">
        <h3 className="text-lg font-medium mb-4">Revenue Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={performanceData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="date" 
              className="text-muted-foreground"
              fontSize={12}
            />
            <YAxis 
              className="text-muted-foreground"
              fontSize={12}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke="hsl(var(--primary))" 
              strokeWidth={3}
              dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Campaign Performance */}
      <Card className="p-6">
        <h3 className="text-lg font-medium mb-4">Campaign Performance</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={campaignData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="name" 
              className="text-muted-foreground"
              fontSize={12}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              className="text-muted-foreground"
              fontSize={12}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
            />
            <Bar 
              dataKey="performance" 
              fill="hsl(var(--primary))"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}