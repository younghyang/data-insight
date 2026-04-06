import React from 'react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { CalendarIcon, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface EventData {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  labels: string[];
  type: 'campaign' | 'budget' | 'creative' | 'optimization' | 'other' | string;
}

interface EventsListSimplifiedProps {
  events: EventData[];
  title?: string;
  subtitle?: string;
  onEventEdit?: (event: EventData) => void;
  onEventDelete?: (eventId: string) => void;
  emptyMessage?: string;
  hideHeader?: boolean;
}

const eventTypeColors = {
  campaign: 'bg-blue-500 text-white',
  budget: 'bg-green-500 text-white',
  creative: 'bg-purple-500 text-white',
  optimization: 'bg-orange-500 text-white',
  promotion: 'bg-pink-500 text-white',
  other: 'bg-gray-500 text-white'
};

const getEventTypeColor = (type: string) => {
  return eventTypeColors[type as keyof typeof eventTypeColors] || eventTypeColors.other;
};

const getEventTypeLabel = (type: string) => {
  const labels = {
    campaign: 'Campaign',
    budget: 'Budget',
    creative: 'Creative',
    optimization: 'Optimization',
    promotion: 'Promotion',
    other: 'Other'
  };
  return labels[type as keyof typeof labels] || type;
};

export const EventsListSimplified = React.memo(function EventsListSimplified({
  events,
  title = 'Upcoming Events',
  subtitle = 'Next 30 days',
  onEventEdit,
  onEventDelete,
  emptyMessage = 'No events scheduled',
  hideHeader = false
}: EventsListSimplifiedProps) {
  
  // Extract budget info from labels
  const getBudgetInfo = (event: EventData) => {
    const beforeLabel = event.labels.find(l => l.startsWith('before:'));
    const afterLabel = event.labels.find(l => l.startsWith('after:'));
    
    if (beforeLabel && afterLabel) {
      const before = parseFloat(beforeLabel.replace('before:', ''));
      const after = parseFloat(afterLabel.replace('after:', ''));
      const change = after - before;
      const changePercent = before > 0 ? ((change / before) * 100).toFixed(1) : '0';
      
      return {
        before,
        after,
        change,
        changePercent,
        text: `Budget: $${before.toLocaleString()} → $${after.toLocaleString()} (${change >= 0 ? '+' : ''}${changePercent}%)`
      };
    }
    
    return null;
  };

  // Get visible labels (filter out internal labels)
  const getVisibleLabels = (event: EventData) => {
    return event.labels.filter(label => 
      !label.startsWith('before:') && 
      !label.startsWith('after:')
    );
  };

  if (events.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8">
        {!hideHeader && (
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
              <CalendarIcon className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">{title}</h3>
              <p className="text-xs text-gray-500">{subtitle}</p>
            </div>
          </div>
        )}
        <div className="text-center py-6 text-gray-500 text-sm">
          <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p>{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Header */}
      {!hideHeader && (
        <div className="flex items-center gap-3 p-4 border-b border-gray-100">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
            <CalendarIcon className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">{title}</h3>
            <p className="text-xs text-gray-500">{subtitle}</p>
          </div>
        </div>
      )}

      {/* Events List */}
      <div className="divide-y divide-gray-100">
        {events.map((event) => {
          const budgetInfo = getBudgetInfo(event);
          const visibleLabels = getVisibleLabels(event);
          
          return (
            <div
              key={event.id}
              className="group p-4 hover:bg-gray-50 transition-colors"
            >
              {/* Event Type Badge */}
              <div className="flex items-start justify-between gap-3 mb-2">
                <Badge className={`${getEventTypeColor(event.type)} text-xs px-2 py-0.5`}>
                  {getEventTypeLabel(event.type)}
                </Badge>
                
                {/* Action Buttons - Show on Hover */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {onEventEdit && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEventEdit(event)}
                      className="h-7 w-7 p-0 hover:bg-blue-100 hover:text-blue-600"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  {onEventDelete && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEventDelete(event.id)}
                      className="h-7 w-7 p-0 hover:bg-red-100 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Event Title */}
              <h4 className="text-sm font-medium text-gray-900 mb-1">
                {event.title}
              </h4>

              {/* Budget Info */}
              {budgetInfo && (
                <p className="text-xs text-gray-600 mb-2">
                  {budgetInfo.text}
                </p>
              )}

              {/* Date */}
              <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
                <CalendarIcon className="h-3 w-3" />
                <span>{format(event.startDate, 'MM/dd/yyyy')}</span>
              </div>

              {/* Labels */}
              {visibleLabels.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {visibleLabels.map((label, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});