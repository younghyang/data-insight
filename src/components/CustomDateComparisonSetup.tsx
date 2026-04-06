import React, { useState } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Calendar as CalendarComponent } from './ui/calendar';
import { format, subDays, subWeeks, subMonths } from 'date-fns';
import { Calendar, ArrowUpDown, RotateCcw } from 'lucide-react';
import { Separator } from './ui/separator';

interface CustomDateComparisonSetupProps {
  onComparisonChange: (comparison: { primary: { from: Date | undefined; to: Date | undefined }; comparison?: { from: Date | undefined; to: Date | undefined } }) => void;
  currentComparison: { primary: { from: Date | undefined; to: Date | undefined }; comparison?: { from: Date | undefined; to: Date | undefined } } | null;
}

export function CustomDateComparisonSetup({ 
  onComparisonChange, 
  currentComparison 
}: CustomDateComparisonSetupProps) {
  const [primaryRange, setPrimaryRange] = useState<{ from: Date | undefined; to: Date | undefined }>(
    currentComparison?.primary || { from: undefined, to: undefined }
  );
  const [comparisonRange, setComparisonRange] = useState<{ from: Date | undefined; to: Date | undefined }>(
    currentComparison?.comparison || { from: undefined, to: undefined }
  );
  const [activeCalendar, setActiveCalendar] = useState<'primary' | 'comparison'>('primary');

  // Quick preset comparisons
  const comparisonPresets = [
    {
      label: 'Last 7 vs Previous 7',
      primary: {
        from: subDays(new Date(), 6),
        to: new Date()
      },
      comparison: {
        from: subDays(new Date(), 13),
        to: subDays(new Date(), 7)
      }
    },
    {
      label: 'Last 30 vs Previous 30',
      primary: {
        from: subDays(new Date(), 29),
        to: new Date()
      },
      comparison: {
        from: subDays(new Date(), 59),
        to: subDays(new Date(), 30)
      }
    },
    {
      label: 'This Month vs Last Month',
      primary: {
        from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        to: new Date()
      },
      comparison: {
        from: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
        to: new Date(new Date().getFullYear(), new Date().getMonth(), 0)
      }
    }
  ];

  const handlePresetSelect = (preset: typeof comparisonPresets[0]) => {
    setPrimaryRange(preset.primary);
    setComparisonRange(preset.comparison);
    onComparisonChange({
      primary: preset.primary,
      comparison: preset.comparison
    });
  };

  const handleCalendarSelect = (range: { from: Date | undefined; to: Date | undefined } | undefined) => {
    if (!range) return;
    
    if (activeCalendar === 'primary') {
      setPrimaryRange(range);
      if (range.from && range.to && comparisonRange.from && comparisonRange.to) {
        onComparisonChange({
          primary: range,
          comparison: comparisonRange
        });
      }
    } else {
      setComparisonRange(range);
      if (primaryRange.from && primaryRange.to && range.from && range.to) {
        onComparisonChange({
          primary: primaryRange,
          comparison: range
        });
      }
    }
  };

  const clearComparison = () => {
    setPrimaryRange({ from: undefined, to: undefined });
    setComparisonRange({ from: undefined, to: undefined });
    onComparisonChange({ primary: { from: undefined, to: undefined } });
  };

  const canCompare = primaryRange.from && primaryRange.to && comparisonRange.from && comparisonRange.to;

  return (
    <div className="space-y-4">
      <div>
        <h4 className="font-medium text-sm text-gray-900 mb-3">Date Range Comparison</h4>
        <p className="text-xs text-gray-500 mb-4">
          Compare performance between two time periods to identify trends and changes.
        </p>
      </div>

      {/* Quick Presets */}
      <div className="space-y-2">
        <h5 className="text-xs font-medium text-gray-700">Quick Comparisons</h5>
        {comparisonPresets.map((preset, index) => (
          <Button
            key={index}
            variant="ghost"
            size="sm"
            onClick={() => handlePresetSelect(preset)}
            className="w-full justify-start text-left h-auto py-2"
          >
            <div>
              <div className="font-medium text-xs">{preset.label}</div>
              <div className="text-xs text-gray-500">
                {format(preset.primary.from, "MMM d")} - {format(preset.primary.to, "MMM d")} vs{" "}
                {format(preset.comparison.from, "MMM d")} - {format(preset.comparison.to, "MMM d")}
              </div>
            </div>
          </Button>
        ))}
      </div>

      <Separator />

      {/* Custom Date Selection */}
      <div className="space-y-3">
        <h5 className="text-xs font-medium text-gray-700">Custom Comparison</h5>
        
        {/* Period Selection Tabs */}
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={activeCalendar === 'primary' ? 'default' : 'outline'}
            onClick={() => setActiveCalendar('primary')}
            className="flex-1"
          >
            <Badge variant="secondary" className="mr-2 bg-blue-50 text-blue-700 border-blue-200">
              Primary
            </Badge>
            {primaryRange.from && primaryRange.to ? (
              <span className="text-xs">
                {format(primaryRange.from, "MMM d")} - {format(primaryRange.to, "MMM d")}
              </span>
            ) : (
              <span className="text-xs text-gray-500">Select primary period</span>
            )}
          </Button>
          
          <Button
            size="sm"
            variant={activeCalendar === 'comparison' ? 'default' : 'outline'}
            onClick={() => setActiveCalendar('comparison')}
            className="flex-1"
          >
            <Badge variant="secondary" className="mr-2 bg-purple-50 text-purple-700 border-purple-200">
              Compare
            </Badge>
            {comparisonRange.from && comparisonRange.to ? (
              <span className="text-xs">
                {format(comparisonRange.from, "MMM d")} - {format(comparisonRange.to, "MMM d")}
              </span>
            ) : (
              <span className="text-xs text-gray-500">Select comparison period</span>
            )}
          </Button>
        </div>

        {/* Calendar */}
        <CalendarComponent
          mode="range"
          defaultMonth={(activeCalendar === 'primary' ? primaryRange.from : comparisonRange.from) || new Date()}
          selected={activeCalendar === 'primary' ? 
            { from: primaryRange.from, to: primaryRange.to } : 
            { from: comparisonRange.from, to: comparisonRange.to }
          }
          onSelect={handleCalendarSelect}
          numberOfMonths={1}
          className="rounded-md border"
        />
      </div>

      {/* Status and Actions */}
      <div className="flex items-center justify-between pt-2 border-t">
        {canCompare ? (
          <div className="flex items-center text-xs text-green-700">
            <ArrowUpDown className="h-3 w-3 mr-1" />
            Comparison ready
          </div>
        ) : (
          <div className="text-xs text-gray-500">
            Select both periods to compare
          </div>
        )}

        <Button
          size="sm"
          variant="ghost"
          onClick={clearComparison}
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <RotateCcw className="h-3 w-3 mr-1" />
          Clear
        </Button>
      </div>
    </div>
  );
}