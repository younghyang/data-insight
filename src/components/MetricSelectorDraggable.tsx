import React, { useState, useRef, useCallback } from 'react';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { ChevronDown, X, GripVertical } from 'lucide-react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

const METRIC_ITEM_TYPE = 'METRIC_ITEM';

interface DraggableMetricItemProps {
  metric: string;
  index: number;
  isSelected: boolean;
  onToggle: (metric: string) => void;
  moveMetric: (dragIndex: number, hoverIndex: number) => void;
}

function DraggableMetricItem({ metric, index, isSelected, onToggle, moveMetric }: DraggableMetricItemProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [{ handlerId }, drop] = useDrop({
    accept: METRIC_ITEM_TYPE,
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item: any, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }

      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = clientOffset!.y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }

      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }

      moveMetric(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: METRIC_ITEM_TYPE,
    item: () => {
      return { index, metric };
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const opacity = isDragging ? 0.4 : 1;
  drag(drop(ref));

  return (
    <div
      ref={ref}
      data-handler-id={handlerId}
      className="flex items-center space-x-3 p-2 rounded hover:bg-muted/50 cursor-move group"
      style={{ opacity }}
    >
      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>
      <Checkbox
        id={`metric-${index}`}
        checked={isSelected}
        onCheckedChange={() => onToggle(metric)}
      />
      <label
        htmlFor={`metric-${index}`}
        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
      >
        {metric}
      </label>
    </div>
  );
}

interface MetricSelectorDraggableProps {
  availableMetrics: string[];
  selectedMetrics: string[];
  onSelectionChange: (metrics: string[]) => void;
  placeholder?: string;
  maxDisplayCount?: number;
  hideBadges?: boolean;
}

export function MetricSelectorDraggable({ 
  availableMetrics, 
  selectedMetrics, 
  onSelectionChange,
  placeholder = "Select metrics",
  maxDisplayCount = 2,
  hideBadges = false
}: MetricSelectorDraggableProps) {
  const [open, setOpen] = useState(false);
  const [orderedMetrics, setOrderedMetrics] = useState<string[]>(availableMetrics);

  // Update ordered metrics when availableMetrics changes
  React.useEffect(() => {
    console.log('🔄 MetricSelectorDraggable: availableMetrics changed');
    console.log('  - Previous orderedMetrics:', orderedMetrics);
    console.log('  - New availableMetrics:', availableMetrics);
    setOrderedMetrics(availableMetrics);
  }, [JSON.stringify(availableMetrics)]);

  // 🎯 CRITICAL: Wrapper function to ensure NO DUPLICATES ever get through
  const safeOnSelectionChange = useCallback((newSelection: string[]) => {
    // Remove duplicates using Set
    const uniqueSelection = Array.from(new Set(newSelection));
    
    // Log if duplicates were detected
    if (uniqueSelection.length !== newSelection.length) {
      console.warn('⚠️ MetricSelectorDraggable: Duplicates detected and removed!');
      console.warn('  - Original selection:', newSelection);
      console.warn('  - Deduplicated selection:', uniqueSelection);
    }
    
    onSelectionChange(uniqueSelection);
  }, [onSelectionChange]);

  const moveMetric = useCallback((dragIndex: number, hoverIndex: number) => {
    setOrderedMetrics((prevMetrics) => {
      const newMetrics = [...prevMetrics];
      const dragMetric = newMetrics[dragIndex];
      newMetrics.splice(dragIndex, 1);
      newMetrics.splice(hoverIndex, 0, dragMetric);
      
      // Update the selection order to match the new metric order
      const reorderedSelection = selectedMetrics
        .map(metric => ({ metric, order: newMetrics.indexOf(metric) }))
        .sort((a, b) => a.order - b.order)
        .map(item => item.metric);
      
      if (JSON.stringify(reorderedSelection) !== JSON.stringify(selectedMetrics)) {
        safeOnSelectionChange(reorderedSelection);
      }
      
      return newMetrics;
    });
  }, [selectedMetrics, safeOnSelectionChange]);

  const handleMetricToggle = (metric: string) => {
    if (selectedMetrics.includes(metric)) {
      safeOnSelectionChange(selectedMetrics.filter(m => m !== metric));
    } else {
      safeOnSelectionChange([...selectedMetrics, metric]);
    }
  };

  const handleSelectAll = () => {
    if (selectedMetrics.length === orderedMetrics.length) {
      // All metrics are selected, so clear all
      safeOnSelectionChange([]);
    } else {
      // 🎯 FIXED: Only add metrics that are NOT already selected (prevent duplicates)
      const newMetrics = orderedMetrics.filter(metric => !selectedMetrics.includes(metric));
      safeOnSelectionChange([...selectedMetrics, ...newMetrics]);
      
      console.log('📊 MetricSelectorDraggable: Select All clicked');
      console.log('  - Already selected:', selectedMetrics);
      console.log('  - Adding new metrics:', newMetrics);
      console.log('  - Final selection:', [...selectedMetrics, ...newMetrics]);
    }
  };

  const handleClearAll = () => {
    onSelectionChange([]);
  };

  const removeMetric = (metric: string) => {
    safeOnSelectionChange(selectedMetrics.filter(m => m !== metric));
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
    <DndProvider backend={HTML5Backend}>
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
                <div className="text-sm font-medium">Select & Reorder Metrics</div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSelectAll}
                    className="h-7 px-2 text-xs"
                  >
                    {selectedMetrics.length === orderedMetrics.length ? 'Clear' : 'All'}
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

              {/* Draggable Metric List */}
              <div className="space-y-1 max-h-64 overflow-y-auto">
                {orderedMetrics.map((metric, index) => (
                  <DraggableMetricItem
                    key={metric}
                    metric={metric}
                    index={index}
                    isSelected={selectedMetrics.includes(metric)}
                    onToggle={handleMetricToggle}
                    moveMetric={moveMetric}
                  />
                ))}
              </div>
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
    </DndProvider>
  );
}