import React, { useState } from 'react';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { ChevronDown, X } from 'lucide-react';

interface MetricSelectorProps {
  availableMetrics: string[];
  selectedMetrics: string[];
  onSelectionChange: (metrics: string[]) => void;
  placeholder?: string;
  maxDisplayCount?: number;
  hideBadges?: boolean;
}

export function MetricSelector({ 
  availableMetrics, 
  selectedMetrics, 
  onSelectionChange,
  placeholder = "Select metrics",
  maxDisplayCount = 2,
  hideBadges = false
}: MetricSelectorProps) {
  const [open, setOpen] = useState(false);

  const handleMetricToggle = (metric: string) => {
    if (selectedMetrics.includes(metric)) {
      onSelectionChange(selectedMetrics.filter(m => m !== metric));
    } else {
      onSelectionChange([...selectedMetrics, metric]);
    }
  };

  const handleSelectAll = () => {
    if (selectedMetrics.length === availableMetrics.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange([...availableMetrics]);
    }
  };

  const handleClearAll = () => {
    onSelectionChange([]);
  };

  const removeMetric = (metric: string) => {
    onSelectionChange(selectedMetrics.filter(m => m !== metric));
  };

  const displayText = () => {
    if (selectedMetrics.length === 0) {
      return placeholder;
    }
    if (selectedMetrics.length === 1) {
      return selectedMetrics[0];
    }
    if (selectedMetrics.length <= maxDisplayCount) {
      return selectedMetrics.join(', ');
    }
    return `${selectedMetrics.slice(0, maxDisplayCount).join(', ')} +${selectedMetrics.length - maxDisplayCount} more`;
  };

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-64 justify-between text-left font-normal"
          >
            <span className="truncate">{displayText()}</span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0" align="start">
          <div className="p-4 space-y-3">
            {/* Header with Select/Clear All */}
            <div className="flex items-center justify-between border-b pb-3">
              <div className="text-sm font-medium">Select Metrics</div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSelectAll}
                  className="h-7 px-2 text-xs"
                >
                  {selectedMetrics.length === availableMetrics.length ? 'Clear' : 'All'}
                </Button>
                {selectedMetrics.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearAll}
                    className="h-7 px-2 text-xs"
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>

            {/* Metric List */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {availableMetrics.map((metric) => (
                <div key={metric} className="flex items-center space-x-3">
                  <Checkbox
                    id={metric}
                    checked={selectedMetrics.includes(metric)}
                    onCheckedChange={() => handleMetricToggle(metric)}
                  />
                  <label
                    htmlFor={metric}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                  >
                    {metric}
                  </label>
                </div>
              ))}
            </div>

            {/* Selected Count */}
            {selectedMetrics.length > 0 && (
              <div className="border-t pt-3">
                <div className="text-xs text-muted-foreground">
                  {selectedMetrics.length} of {availableMetrics.length} selected
                </div>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {/* Selected Metrics Badges */}
      {!hideBadges && selectedMetrics.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {selectedMetrics.map((metric) => (
            <Badge
              key={metric}
              variant="secondary"
              className="text-xs px-2 py-1 flex items-center space-x-1"
            >
              <span>{metric}</span>
              <button
                onClick={() => removeMetric(metric)}
                className="ml-1 hover:bg-muted-foreground/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}