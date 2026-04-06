import React, { useState, useEffect } from 'react';
import { Calendar, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar as CalendarComponent } from './ui/calendar';
import { format, subDays, subWeeks, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';
import { Switch } from './ui/switch';

interface DateRangePickerProps {
  dateRange: { from: Date | undefined; to: Date | undefined };
  onDateRangeChange: (range: { from: Date | undefined; to: Date | undefined }, comparison?: { primary: { from: Date | undefined; to: Date | undefined }; comparison?: { from: Date | undefined; to: Date | undefined } }) => void;
  className?: string;
  dataStartDate?: Date;
  disabled?: boolean; // 🌍 NEW: Disable picker when global filter is active
}

export function DateRangePicker({ dateRange, onDateRangeChange, className = "", dataStartDate, disabled = false }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tempRange, setTempRange] = useState<{ from: Date | undefined; to: Date | undefined }>({ from: undefined, to: undefined });
  const [enableComparison, setEnableComparison] = useState(false);
  const [comparisonRange, setComparisonRange] = useState<{ from: Date | undefined; to: Date | undefined }>({ from: undefined, to: undefined });
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [selectingComparison, setSelectingComparison] = useState(false);
  const [customDaysToday, setCustomDaysToday] = useState<string>('');
  const [customDaysYesterday, setCustomDaysYesterday] = useState<string>('');
  const [isMobile, setIsMobile] = useState(false);
  
  // 🎯 NEW: Manual date input states
  const [manualStartDate, setManualStartDate] = useState<string>('');
  const [manualEndDate, setManualEndDate] = useState<string>('');
  
  const safeeDateRange = dateRange || { from: undefined, to: undefined };

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      if (typeof window !== 'undefined') {
        setIsMobile(window.innerWidth < 768);
      }
    };
    
    checkMobile();
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', checkMobile);
      return () => window.removeEventListener('resize', checkMobile);
    }
  }, []);

  // 📅 Google Ads style preset ranges
  const presetRanges = [
    {
      label: 'This week (Sun – Today)',
      value: 'thisWeek',
      range: {
        from: startOfWeek(new Date()),
        to: new Date()
      }
    },
    {
      label: 'Last 7 days',
      value: 'last7',
      range: {
        from: subDays(new Date(), 6),
        to: new Date()
      }
    },
    {
      label: 'Last week (Sun – Sat)',
      value: 'lastWeek',
      range: {
        from: startOfWeek(subWeeks(new Date(), 1)),
        to: endOfWeek(subWeeks(new Date(), 1))
      }
    },
    {
      label: 'Last 14 days',
      value: 'last14',
      range: {
        from: subDays(new Date(), 13),
        to: new Date()
      }
    },
    {
      label: 'This month',
      value: 'thisMonth',
      range: {
        from: startOfMonth(new Date()),
        to: new Date()
      }
    },
    {
      label: 'Last 30 days',
      value: 'last30',
      range: {
        from: subDays(new Date(), 29),
        to: new Date()
      }
    },
    {
      label: 'Last month',
      value: 'lastMonth',
      range: {
        from: startOfMonth(subMonths(new Date(), 1)),
        to: endOfMonth(subMonths(new Date(), 1))
      }
    },
    {
      label: 'All time',
      value: 'all',
      range: { from: dataStartDate || subDays(new Date(), 365), to: new Date() }
    }
  ];

  const handlePresetSelect = (preset: typeof presetRanges[0]) => {
    if (selectingComparison) {
      // Apply preset to comparison range
      setComparisonRange(preset.range);
    } else {
      // Apply preset to primary range
      setTempRange(preset.range);
      setSelectedPreset(preset.value);
    }
  };

  const handleDateSelect = (range: { from: Date | undefined; to: Date | undefined } | undefined) => {
    if (!range) return;
    
    // Clear manual inputs when using calendar
    setManualStartDate('');
    setManualEndDate('');
    
    if (selectingComparison) {
      // Selecting comparison dates
      if (comparisonRange.from && comparisonRange.to && range.from && !range.to) {
        setComparisonRange({ from: range.from, to: undefined });
        return;
      }
      setComparisonRange({ from: range?.from, to: range?.to });
    } else {
      // Selecting primary dates
      if (tempRange.from && tempRange.to && range.from && !range.to) {
        setTempRange({ from: range.from, to: undefined });
        return;
      }
      setTempRange({ from: range?.from, to: range?.to });
      setSelectedPreset(null);
    }
  };

  const handleCustomDaysToday = () => {
    const days = parseInt(customDaysToday);
    if (days && days > 0) {
      const range = {
        from: subDays(new Date(), days - 1),
        to: new Date()
      };
      if (selectingComparison) {
        setComparisonRange(range);
      } else {
        setTempRange(range);
        setSelectedPreset(null);
      }
    }
  };

  const handleCustomDaysYesterday = () => {
    const days = parseInt(customDaysYesterday);
    if (days && days > 0) {
      const yesterday = subDays(new Date(), 1);
      const range = {
        from: subDays(yesterday, days - 1),
        to: yesterday
      };
      if (selectingComparison) {
        setComparisonRange(range);
      } else {
        setTempRange(range);
        setSelectedPreset(null);
      }
    }
  };

  // 🎯 NEW: Handle manual date input (format: MM/DD/YYYY or M/D/YYYY)
  const handleManualDateInput = () => {
    if (!manualStartDate) return;
    
    // Parse start date
    const startParts = manualStartDate.split('/');
    if (startParts.length !== 3) return;
    
    const [startMonth, startDay, startYear] = startParts.map(p => parseInt(p));
    if (!startMonth || !startDay || !startYear) return;
    
    const startDate = new Date(startYear, startMonth - 1, startDay);
    if (isNaN(startDate.getTime())) return;
    
    // Parse end date if provided
    let endDate = startDate;
    if (manualEndDate) {
      const endParts = manualEndDate.split('/');
      if (endParts.length === 3) {
        const [endMonth, endDay, endYear] = endParts.map(p => parseInt(p));
        if (endMonth && endDay && endYear) {
          endDate = new Date(endYear, endMonth - 1, endDay);
          if (isNaN(endDate.getTime())) {
            endDate = startDate;
          }
        }
      }
    }
    
    const range = { from: startDate, to: endDate };
    
    if (selectingComparison) {
      setComparisonRange(range);
    } else {
      setTempRange(range);
      setSelectedPreset(null);
    }
  };

  const handleApply = () => {
    if (tempRange.from) {
      onDateRangeChange(
        { from: tempRange.from, to: tempRange.to || tempRange.from }, 
        { 
          primary: { from: tempRange.from, to: tempRange.to || tempRange.from }, 
          comparison: enableComparison && comparisonRange.from && comparisonRange.to ? comparisonRange : undefined 
        }
      );
      setIsOpen(false);
    }
  };

  const handleCancel = () => {
    setIsOpen(false);
    setTempRange(safeeDateRange);
    setEnableComparison(false);
    setComparisonRange({ from: undefined, to: undefined });
    setSelectingComparison(false);
    setCustomDaysToday('');
    setCustomDaysYesterday('');
    setManualStartDate('');
    setManualEndDate('');
  };

  const getCurrentLabel = () => {
    if (!safeeDateRange.from && !safeeDateRange.to) {
      return 'All time';
    }
    
    if (safeeDateRange.from && safeeDateRange.to) {
      const matchingPreset = presetRanges.find(preset => {
        if (!preset.range.from || !preset.range.to) return false;
        return (
          preset.range.from.toDateString() === safeeDateRange.from?.toDateString() &&
          preset.range.to.toDateString() === safeeDateRange.to?.toDateString()
        );
      });
      
      if (matchingPreset) {
        return matchingPreset.label;
      }
      
      return `${format(safeeDateRange.from, "MMM d, yyyy")} - ${format(safeeDateRange.to, "MMM d, yyyy")}`;
    }
    
    if (safeeDateRange.from) {
      return `From ${format(safeeDateRange.from, "MMM d, yyyy")}`;
    }
    
    return 'Select date range';
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Popover open={isOpen} onOpenChange={(open) => {
        if (open) {
          // 🎯 Initialize tempRange with current dateRange when opening
          setTempRange(safeeDateRange);
        }
        setIsOpen(open);
      }}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={`justify-between text-left font-normal min-w-[200px] h-9 ${disabled ? 'opacity-60 cursor-not-allowed bg-gray-50' : ''}`}
            disabled={disabled} // 🌍 NEW: Disable button when global filter is active
          >
            <div className="flex items-center">
              <Calendar className="mr-2 h-4 w-4" />
              <span className="text-sm">{getCurrentLabel()}</span>
            </div>
            <ChevronDown className="h-4 w-4 opacity-50 ml-2" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[95vw] md:w-auto md:max-w-[520px] p-0 max-h-[90vh] overflow-hidden" align="start" side="bottom" sideOffset={4} alignOffset={-10}>
          {/* Google Ads Style Layout: Presets on Left, Calendar on Right */}
          <div className="flex flex-col md:flex-row h-full">
            {/* Left Side: Preset Options - Horizontal scroll on mobile, sidebar on desktop */}
            <div className="w-full md:w-[180px] border-b md:border-b-0 md:border-r bg-gray-50 p-2 md:p-3 flex-shrink-0 overflow-x-auto md:overflow-y-auto">
              <div className="flex md:flex-col gap-1 md:space-y-1 min-w-max md:min-w-0">
                {presetRanges.map((preset) => (
                  <button
                    key={preset.value}
                    onClick={() => handlePresetSelect(preset)}
                    className={`w-auto md:w-full text-left px-3 py-2 text-xs md:text-sm rounded hover:bg-gray-100 transition-colors flex items-center justify-between whitespace-nowrap ${
                      selectedPreset === preset.value && !selectingComparison ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700'
                    }`}
                  >
                    <span>{preset.label}</span>
                    {preset.value !== 'all' && selectedPreset === preset.value && !selectingComparison && (
                      <ChevronRight className="h-4 w-4 hidden md:inline" />
                    )}
                  </button>
                ))}
                
                {/* Custom Days Inputs - Hidden on mobile for simplicity */}
                <div className="hidden md:block pt-2 mt-2 border-t space-y-3">
                  <div className="px-1.5">
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Last</label>
                    <div className="flex items-center justify-between gap-1.5">
                      <Input
                        type="number"
                        placeholder="7"
                        value={customDaysToday}
                        onChange={(e) => setCustomDaysToday(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleCustomDaysToday()}
                        className="h-8 text-sm w-12 text-center px-2"
                        min="1"
                      />
                      <span className="text-xs text-slate-600 font-medium">days</span>
                      <Button
                        size="sm"
                        onClick={handleCustomDaysToday}
                        disabled={!customDaysToday || parseInt(customDaysToday) <= 0}
                        className="h-8 px-3 text-xs bg-blue-600 hover:bg-blue-700 flex-1"
                      >
                        Go
                      </Button>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 italic">up to today</div>
                  </div>
                  
                  <div className="px-1.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <Input
                        type="number"
                        placeholder="7"
                        value={customDaysYesterday}
                        onChange={(e) => setCustomDaysYesterday(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleCustomDaysYesterday()}
                        className="h-8 text-sm w-12 text-center px-2"
                        min="1"
                      />
                      <span className="text-xs text-slate-600 font-medium">days</span>
                      <Button
                        size="sm"
                        onClick={handleCustomDaysYesterday}
                        disabled={!customDaysYesterday || parseInt(customDaysYesterday) <= 0}
                        className="h-8 px-3 text-xs bg-blue-600 hover:bg-blue-700 flex-1"
                      >
                        Go
                      </Button>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 italic">up to yesterday</div>
                  </div>
                </div>

                {/* Compare Toggle */}
                <div className="pt-3 mt-3 border-t border-slate-200 hidden md:block">
                  <div className="flex items-center justify-between px-2 py-2">
                    <label htmlFor="compare-toggle" className="text-sm font-medium text-slate-700 cursor-pointer">
                      Compare Periods
                    </label>
                    <Switch
                      id="compare-toggle"
                      checked={enableComparison}
                      onCheckedChange={(checked) => {
                        setEnableComparison(checked);
                        if (!checked) {
                          setComparisonRange({ from: undefined, to: undefined });
                          setSelectingComparison(false);
                        }
                      }}
                    />
                  </div>
                  
                  {enableComparison && (
                    <div className="space-y-1 pb-2">
                      <button
                        onClick={() => setSelectingComparison(!selectingComparison)}
                        className={`w-full text-left px-2 py-1.5 text-xs rounded transition-colors ${
                          selectingComparison 
                            ? 'bg-purple-100 text-purple-700 font-medium' 
                            : 'bg-white border hover:bg-gray-50 text-gray-700'
                        }`}
                      >
                        {selectingComparison ? '📅 Selecting comparison dates' : 'Click to select comparison'}
                      </button>
                      
                      {comparisonRange.from && comparisonRange.to && (
                        <div className="text-xs text-gray-600 px-2 py-1 bg-purple-50 rounded">
                          {format(comparisonRange.from, "M/d/yy")} – {format(comparisonRange.to, "M/d/yy")}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Side: Calendar */}
            <div className="flex-1">
              {/* Date Range Display - Fixed height to prevent shifting */}
              <div className="px-4 py-3 border-b bg-white min-h-[72px]">
                {!selectingComparison ? (
                  <>
                    <div className="text-xs text-gray-600 mb-1">Primary date range</div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="text"
                        placeholder="MM/DD/YYYY"
                        value={manualStartDate || (tempRange.from ? format(tempRange.from, "M/d/yyyy") : '')}
                        onChange={(e) => setManualStartDate(e.target.value)}
                        onBlur={() => {
                          if (manualStartDate) handleManualDateInput();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleManualDateInput();
                            (e.target as HTMLInputElement).blur();
                          }
                        }}
                        className="h-8 text-sm font-medium text-blue-700 border-blue-200 focus:border-blue-500"
                      />
                      <span className="text-gray-500">–</span>
                      <Input
                        type="text"
                        placeholder="MM/DD/YYYY"
                        value={manualEndDate || (tempRange.to ? format(tempRange.to, "M/d/yyyy") : '')}
                        onChange={(e) => setManualEndDate(e.target.value)}
                        onBlur={() => {
                          if (manualEndDate) handleManualDateInput();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleManualDateInput();
                            (e.target as HTMLInputElement).blur();
                          }
                        }}
                        className="h-8 text-sm font-medium text-blue-700 border-blue-200 focus:border-blue-500"
                      />
                    </div>
                    {/* Show comparison range when available and not selecting it */}
                    {enableComparison && comparisonRange.from && comparisonRange.to && (
                      <div className="text-xs text-purple-600 mt-1">
                        Comparison: {format(comparisonRange.from, "M/d/yyyy")} – {format(comparisonRange.to, "M/d/yyyy")}
                      </div>
                    )}
                    {/* Placeholder to maintain height when no comparison */}
                    {enableComparison && (!comparisonRange.from || !comparisonRange.to) && (
                      <div className="text-xs text-gray-400 mt-1">
                        Click "Click to select comparison" to add comparison range
                      </div>
                    )}
                    {/* Placeholder when comparison is off */}
                    {!enableComparison && <div className="h-4 mt-1"></div>}
                  </>
                ) : (
                  <>
                    <div className="text-xs text-gray-600 mb-1">Comparison date range</div>
                    <div className="text-sm font-medium text-gray-900">
                      {comparisonRange.from && comparisonRange.to ? (
                        <span className="text-purple-700">
                          {format(comparisonRange.from, "M/d/yyyy")} – {format(comparisonRange.to, "M/d/yyyy")}
                        </span>
                      ) : comparisonRange.from ? (
                        <span className="text-purple-700">{format(comparisonRange.from, "M/d/yyyy")} – Select end date</span>
                      ) : (
                        <span className="text-gray-500">Select comparison range</span>
                      )}
                    </div>
                    {/* Always show primary range when selecting comparison */}
                    {tempRange.from && tempRange.to && (
                      <div className="text-xs text-blue-600 mt-1">
                        Primary: {format(tempRange.from, "M/d/yyyy")} – {format(tempRange.to, "M/d/yyyy")}
                      </div>
                    )}
                    {/* Placeholder to maintain height */}
                    {(!tempRange.from || !tempRange.to) && <div className="h-4 mt-1"></div>}
                  </>
                )}
              </div>

              {/* Calendar - Two Months Stacked Vertically */}
              <div className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 180px)' }}>
                <style>{`
                  /* Custom styling for primary range (blue) */
                  .rdp-day_selected:not(.rdp-day_range_middle) {
                    background-color: ${selectingComparison ? '#A855F7' : '#3B82F6'} !important;
                    color: white !important;
                  }
                  
                  .rdp-day_range_middle {
                    background-color: ${selectingComparison ? '#F3E8FF' : '#DBEAFE'} !important;
                    color: ${selectingComparison ? '#7C3AED' : '#1E40AF'} !important;
                  }
                  
                  /* Hover state */
                  .rdp-day:hover:not(.rdp-day_selected) {
                    background-color: ${selectingComparison ? '#FAF5FF' : '#EFF6FF'} !important;
                  }
                  
                  /* Vertical stacking for months - no horizontal scroll */
                  .rdp-months {
                    display: flex !important;
                    flex-direction: column !important;
                    gap: 2rem !important;
                    padding: 0.75rem !important;
                  }
                  
                  @media (min-width: 768px) {
                    .rdp-months {
                      padding: 1rem !important;
                    }
                  }
                  
                  /* Remove horizontal scrolling */
                  .rdp {
                    overflow-x: hidden !important;
                  }
                  
                  /* Better month spacing */
                  .rdp-month {
                    width: 100% !important;
                  }
                  
                  /* Improve calendar cell sizing - smaller on mobile */
                  .rdp-day {
                    width: 32px !important;
                    height: 32px !important;
                    font-size: 0.8125rem !important;
                  }
                  
                  @media (min-width: 768px) {
                    .rdp-day {
                      width: 36px !important;
                      height: 36px !important;
                      font-size: 0.875rem !important;
                    }
                  }
                  
                  /* Month navigation buttons */
                  .rdp-nav_button {
                    width: 28px !important;
                    height: 28px !important;
                  }
                  
                  @media (min-width: 768px) {
                    .rdp-nav_button {
                      width: 32px !important;
                      height: 32px !important;
                    }
                  }
                  
                  /* Caption styling */
                  .rdp-caption {
                    margin-bottom: 0.75rem !important;
                  }
                  
                  @media (min-width: 768px) {
                    .rdp-caption {
                      margin-bottom: 1rem !important;
                    }
                  }
                  
                  /* Weekday labels - smaller on mobile */
                  .rdp-head_cell {
                    font-size: 0.75rem !important;
                  }
                  
                  @media (min-width: 768px) {
                    .rdp-head_cell {
                      font-size: 0.8125rem !important;
                    }
                  }
                `}</style>
                
                <CalendarComponent
                  mode="range"
                  defaultMonth={tempRange?.from || dataStartDate || new Date()}
                  selected={selectingComparison 
                    ? { from: comparisonRange?.from, to: comparisonRange?.to }
                    : { from: tempRange?.from, to: tempRange?.to }
                  }
                  onSelect={handleDateSelect}
                  numberOfMonths={isMobile ? 1 : 2}
                  className="rounded-md"
                />
              </div>

              {/* Action Buttons */}
              <div className="px-4 py-3 border-t flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancel}
                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-medium"
                >
                  CANCEL
                </Button>
                <Button
                  size="sm"
                  onClick={handleApply}
                  disabled={!tempRange.from}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
                >
                  APPLY
                </Button>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}