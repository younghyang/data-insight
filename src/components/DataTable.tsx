import React from 'react';
import { Card } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { TrendingUp, TrendingDown } from 'lucide-react';

const sampleData = [
  {
    date: '2024-03-01',
    campaign: 'Search Ads Q1',
    impressions: 12500,
    clicks: 450,
    ctr: 3.6,
    cost: 425.50,
    conversions: 18,
    roas: 3.2,
    status: 'Active'
  },
  {
    date: '2024-03-01', 
    campaign: 'Display Network',
    impressions: 25000,
    clicks: 380,
    ctr: 1.5,
    cost: 320.00,
    conversions: 12,
    roas: 2.1,
    status: 'Active'
  },
  {
    date: '2024-03-01',
    campaign: 'Social Media Boost',
    impressions: 18500,
    clicks: 720,
    ctr: 3.9,
    cost: 280.75,
    conversions: 28,
    roas: 4.5,
    status: 'Active'
  },
  {
    date: '2024-03-01',
    campaign: 'Email Remarketing',
    impressions: 8200,
    clicks: 165,
    ctr: 2.0,
    cost: 125.00,
    conversions: 8,
    roas: 1.8,
    status: 'Paused'
  },
  {
    date: '2024-03-01',
    campaign: 'Video Campaign',
    impressions: 15600,
    clicks: 312,
    ctr: 2.0,
    cost: 390.25,
    conversions: 15,
    roas: 2.7,
    status: 'Active'
  }
];

export function DataTable() {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Paused': return 'bg-yellow-100 text-yellow-800';
      case 'Ended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoasIndicator = (roas: number) => {
    if (roas >= 3) {
      return <TrendingUp className="h-4 w-4 text-green-600" />;
    } else if (roas >= 2) {
      return <TrendingUp className="h-4 w-4 text-yellow-600" />;
    } else {
      return <TrendingDown className="h-4 w-4 text-red-600" />;
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium">Campaign Performance Data</h3>
        <Badge variant="outline">
          {sampleData.length} campaigns analyzed
        </Badge>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Campaign</TableHead>
              <TableHead className="text-right">Impressions</TableHead>
              <TableHead className="text-right">Clicks</TableHead>
              <TableHead className="text-right">CTR (%)</TableHead>
              <TableHead className="text-right">Cost</TableHead>
              <TableHead className="text-right">Conversions</TableHead>
              <TableHead className="text-right">ROAS</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sampleData.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">
                  <div>
                    <div>{row.campaign}</div>
                    <div className="text-sm text-muted-foreground">{row.date}</div>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  {formatNumber(row.impressions)}
                </TableCell>
                <TableCell className="text-right">
                  {formatNumber(row.clicks)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end space-x-1">
                    <span>{row.ctr.toFixed(1)}%</span>
                    {row.ctr >= 3 && <TrendingUp className="h-3 w-3 text-green-600" />}
                    {row.ctr < 2 && <TrendingDown className="h-3 w-3 text-red-600" />}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  {formatCurrency(row.cost)}
                </TableCell>
                <TableCell className="text-right">
                  {row.conversions}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end space-x-1">
                    <span>{row.roas.toFixed(1)}x</span>
                    {getRoasIndicator(row.roas)}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge 
                    variant="outline" 
                    className={getStatusColor(row.status)}
                  >
                    {row.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-6 p-4 bg-muted/30 rounded-lg">
        <h4 className="font-medium mb-2">Data Summary</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Total Impressions:</span>
            <div className="font-medium">{formatNumber(sampleData.reduce((sum, row) => sum + row.impressions, 0))}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Total Clicks:</span>
            <div className="font-medium">{formatNumber(sampleData.reduce((sum, row) => sum + row.clicks, 0))}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Total Cost:</span>
            <div className="font-medium">{formatCurrency(sampleData.reduce((sum, row) => sum + row.cost, 0))}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Total Conversions:</span>
            <div className="font-medium">{sampleData.reduce((sum, row) => sum + row.conversions, 0)}</div>
          </div>
        </div>
      </div>
    </Card>
  );
}