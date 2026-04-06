import React, { useRef, useState } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { Card } from './ui/card';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, BarChart, Bar, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, GripVertical, ChevronDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Button } from './ui/button';
import { Tooltip as UITooltip, TooltipTrigger, TooltipContent } from './ui/tooltip';

const ITEM_TYPE = 'KPI_CARD';

interface DraggableKPICardProps {
  kpi: any;
  index: number;
  moveCard: (dragIndex: number, hoverIndex: number) => void;
  metrics?: any;
  onMetricChange?: (index: number, newMetric: string) => void;
  availableMetrics?: string[];
  removeCard?: (index: number) => void;
}

export function DraggableKPICard({ kpi, index, moveCard, metrics, onMetricChange, availableMetrics, removeCard }: DraggableKPICardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Custom tooltip formatter function
  const formatTooltipValue = (value: number) => {
    const metricKey = kpi.title;
    
    // If we have metrics metadata, use it for formatting
    if (metrics && metrics[metricKey]) {
      const metric = metrics[metricKey];
      
      if (metric.dataType) {
        const decimalPlaces = metric.decimalPlaces || 2;
        const symbol = metric.symbol || '';
        
        switch (metric.dataType) {
          case 'currency':
            return new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              minimumFractionDigits: decimalPlaces,
              maximumFractionDigits: decimalPlaces
            }).format(value);
            
          case 'percentage':
            const displayValue = value <= 1 ? value * 100 : value;
            return `${displayValue.toFixed(decimalPlaces)}%`;
            
          case 'integer':
            if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
            if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
            return Math.round(value).toLocaleString();
            
          case 'decimal':
            if (symbol === ':1') {
              return `${value.toFixed(decimalPlaces)}:1`;
            }
            return value.toFixed(decimalPlaces) + symbol;
            
          default:
            return value.toFixed(decimalPlaces);
        }
      }
    }
    
    // Fallback formatting
    if (value >= 1000000) return `${(value / 1000000).toFixed(2)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(2)}K`;
    return value.toFixed(2);
  };

  const [{ handlerId }, drop] = useDrop({
    accept: ITEM_TYPE,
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

      // Don't replace items with themselves
      if (dragIndex === hoverIndex) {
        return;
      }

      // Determine rectangle on screen
      const hoverBoundingRect = ref.current?.getBoundingClientRect();

      // Get vertical middle
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;

      // Determine mouse position
      const clientOffset = monitor.getClientOffset();

      // Get pixels to the top
      const hoverClientY = clientOffset!.y - hoverBoundingRect.top;

      // Only perform the move when the mouse has crossed half of the items height
      // When dragging downwards, only move when the cursor is below 50%
      // When dragging upwards, only move when the cursor is above 50%

      // Dragging downwards
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }

      // Dragging upwards
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }

      // Time to actually perform the action
      moveCard(dragIndex, hoverIndex);

      // Note: we're mutating the monitor item here!
      // Generally it's better to avoid mutations,
      // but it's good here for the sake of performance
      // to avoid expensive index searches.
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag, preview] = useDrag({
    type: ITEM_TYPE,
    item: () => {
      return { index };
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const opacity = isDragging ? 0.4 : 1;
  drag(drop(ref));

  const Icon = kpi.icon;
  const TrendIcon = kpi.trend === 'up' ? TrendingUp : kpi.trend === 'down' ? TrendingDown : null;

  return (
    <div 
      ref={ref} 
      data-handler-id={handlerId}
      style={{ opacity }}
    >
      <Card className="p-6 cursor-move hover:shadow-lg transition-shadow relative group">
        {/* Remove Button - Top Left */}
        {removeCard && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeCard(index);
            }}
            className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 p-1 rounded-full hover:bg-red-100 text-red-500 hover:text-red-700"
            title="Remove card"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
        
        {/* Drag Handle */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <GripVertical className="h-5 w-5 text-muted-foreground" />
        </div>

        <div className="flex items-center justify-between mb-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div className={`flex items-center space-x-1 text-sm ${
            kpi.trend === 'up' ? 'text-green-600' : 
            kpi.trend === 'down' ? 'text-red-600' : 
            'text-gray-500'
          }`}>
            {TrendIcon && <TrendIcon className="h-4 w-4" />}
            <span>{kpi.change}</span>
          </div>
        </div>
        
        <div className="mb-3">
          {/* 🎯 Tooltip for ALL KPI values (both total and avg) */}
          {kpi.rawValue !== undefined ? (
            <UITooltip>
              <TooltipTrigger asChild>
                <div className="text-2xl font-semibold mb-1 cursor-help">
                  {kpi.value}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs font-mono">{kpi.rawValue.toLocaleString()}</p>
              </TooltipContent>
            </UITooltip>
          ) : (
            <div className="text-2xl font-semibold mb-1">{kpi.value}</div>
          )}
          
          {/* Clickable Metric Name with Dropdown */}
          {onMetricChange && availableMetrics && availableMetrics.length > 0 ? (
            <Popover open={isOpen} onOpenChange={setIsOpen}>
              <PopoverTrigger asChild>
                <button 
                  className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen(true);
                  }}
                >
                  {kpi.title}
                  <ChevronDown className="h-3 w-3" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-2" align="start">
                <div className="text-xs font-medium text-muted-foreground mb-1.5 px-2">Switch Metric</div>
                <div className="space-y-0.5 max-h-64 overflow-y-auto">
                  {availableMetrics.map((metric) => (
                    <button
                      key={metric}
                      onClick={() => {
                        onMetricChange(index, metric);
                        setIsOpen(false);
                      }}
                      className={`w-full text-left px-2 py-1 text-xs rounded hover:bg-accent transition-colors ${
                        metric === kpi.title ? 'bg-accent font-medium' : ''
                      }`}
                    >
                      {metric}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          ) : (
            <div className="text-sm text-muted-foreground">{kpi.title}</div>
          )}
          
          <div className="text-xs text-muted-foreground mt-1">{kpi.description}</div>
        </div>

        {/* Mini Line Chart with Axes */}
        <div className="h-24 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={kpi.miniChartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <XAxis 
                key={`xaxis-${kpi.id}`}
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#94a3b8' }}
              />
              <YAxis 
                key={`yaxis-${kpi.id}`}
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                width={35}
                tickFormatter={(value) => {
                  if (value >= 1000000) return `${(value / 1000000).toFixed(0)}M`;
                  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                  return value.toFixed(0);
                }}
              />
              <Tooltip
                key={`tooltip-${kpi.id}`}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0];
                    const rawValue = data.value as number;
                    const dateLabel = data.payload.date;
                    const formattedValue = formatTooltipValue(rawValue);
                    
                    return (
                      <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white px-3 py-2 rounded-lg shadow-xl border border-gray-700">
                        <p className="text-xs font-medium text-gray-300 mb-1">{dateLabel}</p>
                        <p className="font-semibold text-base">{formattedValue}</p>
                      </div>
                    );
                  }
                  return null;
                }}
                cursor={{ stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '3 3' }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={
                  kpi.trend === 'up' ? '#10b981' : 
                  kpi.trend === 'down' ? '#ef4444' : 
                  '#94a3b8'
                } 
                strokeWidth={2}
                dot={{ 
                  fill: kpi.trend === 'up' ? '#10b981' : 
                        kpi.trend === 'down' ? '#ef4444' : 
                        '#94a3b8', 
                  strokeWidth: 1, 
                  r: 2 
                }}
                activeDot={{ 
                  r: 4, 
                  fill: kpi.trend === 'up' ? '#10b981' : 
                        kpi.trend === 'down' ? '#ef4444' : 
                        '#94a3b8',
                  stroke: '#fff',
                  strokeWidth: 2 
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

// Draggable Bar Chart Card Component
interface DraggableBarCardProps {
  kpi: any;
  index: number;
  moveCard: (dragIndex: number, hoverIndex: number) => void;
  metrics?: any;
  formatValue: (value: number, metricName: string, metric: any) => string;
  onMetricChange?: (index: number, newMetric: string) => void;
  availableMetrics?: string[];
  removeCard?: (index: number) => void;
}

export function DraggableBarCard({ kpi, index, moveCard, metrics, formatValue, onMetricChange, availableMetrics, removeCard }: DraggableBarCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const [{ handlerId }, drop] = useDrop({
    accept: ITEM_TYPE,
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

      moveCard(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: ITEM_TYPE,
    item: () => {
      return { index };
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const opacity = isDragging ? 0.4 : 1;
  drag(drop(ref));

  const Icon = kpi.icon;
  const TrendIcon = kpi.trend === 'up' ? TrendingUp : kpi.trend === 'down' ? TrendingDown : null;
  
  // Create individual chart data for this metric - use actual dates if available
  const individualChartData = kpi.miniChartData.map((item: any) => ({
    name: item.date || `D${item.index + 1}`,
    value: item.value
  }));

  return (
    <div 
      ref={ref} 
      data-handler-id={handlerId}
      style={{ opacity }}
    >
      <Card className="p-6 bg-white cursor-move hover:shadow-lg transition-shadow relative group">
        {/* Remove Button - Top Left */}
        {removeCard && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeCard(index);
            }}
            className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 p-1 rounded-full hover:bg-red-100 text-red-500 hover:text-red-700"
            title="Remove card"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
        
        {/* Drag Handle */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <GripVertical className="h-5 w-5 text-gray-400" />
        </div>

        {/* Header with icon and title */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gray-100 rounded-lg">
            <Icon className="h-5 w-5 text-gray-700" />
          </div>
          <div className="flex-1">
            {/* Clickable Metric Name with Dropdown */}
            {onMetricChange && availableMetrics && availableMetrics.length > 0 ? (
              <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                  <button 
                    className="text-sm font-medium text-gray-700 hover:text-primary flex items-center gap-1 transition-colors cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsOpen(true);
                    }}
                  >
                    {kpi.title}
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-56 p-2" align="start">
                  <div className="text-xs font-medium text-muted-foreground mb-1.5 px-2">Switch Metric</div>
                  <div className="space-y-0.5 max-h-64 overflow-y-auto">
                    {availableMetrics.map((metric) => (
                      <button
                        key={metric}
                        onClick={() => {
                          onMetricChange(index, metric);
                          setIsOpen(false);
                        }}
                        className={`w-full text-left px-2 py-1 text-xs rounded hover:bg-accent transition-colors ${
                          metric === kpi.title ? 'bg-accent font-medium' : ''
                        }`}
                      >
                        {metric}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            ) : (
              <div className="text-sm font-medium text-gray-700">{kpi.title}</div>
            )}
            <div className="text-xs text-gray-500">{kpi.description}</div>
          </div>
          <div className={`flex items-center gap-1 text-sm ${
            kpi.trend === 'up' ? 'text-green-600' : 
            kpi.trend === 'down' ? 'text-red-600' : 
            'text-gray-500'
          }`}>
            {TrendIcon && <TrendIcon className="h-4 h-4" />}
            <span className="font-medium">{kpi.change}</span>
          </div>
        </div>

        {/* Current Value - Large and centered */}
        <div className="text-center mb-6">
          {/* 🎯 Tooltip for ALL KPI values (both total and avg) */}
          {kpi.rawValue !== undefined ? (
            <UITooltip>
              <TooltipTrigger asChild>
                <div className="text-3xl font-semibold text-gray-900 cursor-help">
                  {kpi.value}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs font-mono">{kpi.rawValue.toLocaleString()}</p>
              </TooltipContent>
            </UITooltip>
          ) : (
            <div className="text-3xl font-semibold text-gray-900">{kpi.value}</div>
          )}
        </div>

        {/* Individual Black Bar Chart - Clean Elon Style */}
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={individualChartData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
              <XAxis 
                key={`bar-xaxis-${kpi.id}`}
                dataKey="name" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#6b7280' }}
              />
              <YAxis 
                key={`bar-yaxis-${kpi.id}`}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#6b7280' }}
                width={40}
                tickFormatter={(value) => {
                  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
                  return value.toFixed(0);
                }}
              />
              <Tooltip
                key={`bar-tooltip-${kpi.id}`}
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0];
                    const rawValue = data.value as number;
                    const metricKey = kpi.title;
                    const metricData = metrics ? metrics[metricKey] : null;
                    const formattedValue = metricData 
                      ? formatValue(rawValue, metricKey, metricData) 
                      : rawValue.toLocaleString();
                    
                    return (
                      <div className="bg-gray-900 text-white p-3 rounded-lg shadow-lg border">
                        <p className="font-medium">{`${label}`}</p>
                        <p className="text-sm text-gray-300">{kpi.title}</p>
                        <p className="font-semibold text-lg">{formattedValue}</p>
                      </div>
                    );
                  }
                  return null;
                }}
                cursor={{ fill: 'rgba(0, 0, 0, 0.1)' }}
              />
              <Bar 
                dataKey="value" 
                fill="#3B82F6"
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}