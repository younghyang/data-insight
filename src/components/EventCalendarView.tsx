import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Clock, Calendar as CalendarIconLucide, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import { Calendar as CalendarPicker } from './ui/calendar';

interface EventData {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  labels: string[];
  type: 'campaign' | 'budget' | 'creative' | 'optimization' | 'other' | string;
}

interface EventCalendarViewProps {
  events: EventData[];
  onEventClick?: (event: EventData) => void;
  onEventDelete?: (eventId: string) => void;
}

export function EventCalendarView({ events, onEventClick, onEventDelete }: EventCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Get current month/year
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  // Navigate months
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Get month name
  const monthName = new Date(currentYear, currentMonth).toLocaleDateString('en-US', { 
    month: 'long', 
    year: 'numeric' 
  });

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday

    const days: Array<{
      date: number | null;
      isCurrentMonth: boolean;
      isToday: boolean;
      fullDate: Date | null;
      events: EventData[];
    }> = [];

    // Add previous month's trailing days
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: prevMonthLastDay - i,
        isCurrentMonth: false,
        isToday: false,
        fullDate: new Date(currentYear, currentMonth - 1, prevMonthLastDay - i),
        events: []
      });
    }

    // Add current month's days
    const today = new Date();
    for (let date = 1; date <= daysInMonth; date++) {
      const fullDate = new Date(currentYear, currentMonth, date);
      const isToday = 
        date === today.getDate() && 
        currentMonth === today.getMonth() && 
        currentYear === today.getFullYear();

      // Find events for this date
      const dayEvents = events.filter(event => {
        const eventDate = new Date(event.startDate);
        return (
          eventDate.getDate() === date &&
          eventDate.getMonth() === currentMonth &&
          eventDate.getFullYear() === currentYear
        );
      });

      days.push({
        date,
        isCurrentMonth: true,
        isToday,
        fullDate,
        events: dayEvents
      });
    }

    // Add next month's leading days to complete the grid
    const remainingDays = 42 - days.length; // 6 weeks * 7 days
    for (let date = 1; date <= remainingDays; date++) {
      days.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        fullDate: new Date(currentYear, currentMonth + 1, date),
        events: []
      });
    }

    return days;
  }, [currentMonth, currentYear, events]);

  // Categorize events
  const categorizedEvents = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const past: EventData[] = [];
    const ongoing: EventData[] = [];
    const upcoming: EventData[] = [];

    events.forEach(event => {
      const eventDate = new Date(event.startDate);
      eventDate.setHours(0, 0, 0, 0);

      if (eventDate < now) {
        past.push(event);
      } else if (eventDate.getTime() === now.getTime()) {
        ongoing.push(event);
      } else {
        upcoming.push(event);
      }
    });

    // Sort by date
    past.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
    ongoing.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    upcoming.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    return { past, ongoing, upcoming };
  }, [events]);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const handleEventDelete = (eventId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEventDelete) {
      if (confirm('Are you sure you want to delete this event?')) {
        onEventDelete(eventId);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Calendar Section */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {/* Calendar Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 hover:bg-slate-100"
                  title="Jump to date"
                >
                  <CalendarIconLucide className="h-4 w-4 text-slate-600" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarPicker
                  mode="single"
                  selected={currentDate}
                  onSelect={(date) => {
                    if (date) {
                      setCurrentDate(date);
                    }
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <h3 className="text-base font-semibold text-slate-900">{monthName}</h3>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
              className="h-8 px-3 text-xs"
            >
              Today
            </Button>
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={goToPreviousMonth}
                className="h-8 w-8 p-0 hover:bg-slate-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={goToNextMonth}
                className="h-8 w-8 p-0 hover:bg-slate-100"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="p-4">
          {/* Week Day Headers */}
          <div className="grid grid-cols-7 gap-px mb-2">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-medium text-slate-500 py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
            {calendarDays.map((day, index) => (
              <div
                key={index}
                className={`
                  bg-white min-h-[80px] p-2 relative
                  ${day.isCurrentMonth ? 'text-slate-900' : 'text-slate-400 bg-slate-50'}
                  ${day.isToday ? 'ring-2 ring-[#3B82F6] ring-inset' : ''}
                `}
              >
                {/* Date Number */}
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`
                      text-xs font-medium inline-flex items-center justify-center w-6 h-6 rounded-full
                      ${day.isToday ? 'bg-[#3B82F6] text-white' : ''}
                    `}
                  >
                    {day.date}
                  </span>
                </div>

                {/* Event Indicators */}
                <div className="space-y-1">
                  {day.events.slice(0, 2).map((event, idx) => (
                    <button
                      key={idx}
                      onClick={() => onEventClick?.(event)}
                      className="w-full text-left text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors truncate"
                      title={event.title}
                    >
                      {event.title}
                    </button>
                  ))}
                  {day.events.length > 2 && (
                    <div className="text-xs text-slate-500 px-1.5">
                      +{day.events.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Event Lists Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Completed Events */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            Completed
          </h4>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {categorizedEvents.past.length > 0 ? (
              categorizedEvents.past.map((event) => (
                <div
                  key={event.id}
                  className="relative group"
                >
                  <button
                    onClick={() => onEventClick?.(event)}
                    className="w-full text-left p-2 hover:bg-green-50 rounded-lg transition-colors"
                  >
                    <div className="flex items-start gap-2">
                      <div className="w-1 h-full bg-green-500 rounded-full mt-1"></div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 group-hover:text-slate-900">
                          {event.title}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <CalendarIconLucide className="w-3 h-3" />
                          {new Date(event.startDate).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>
                  </button>
                  {onEventDelete && (
                    <button
                      className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity bg-red-500 hover:bg-red-600 rounded-full w-5 h-5 flex items-center justify-center"
                      onClick={(e) => handleEventDelete(event.id, e)}
                    >
                      <Trash2 className="h-3 w-3 text-white" />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-4">No completed events</p>
            )}
          </div>
        </div>

        {/* Ongoing Events */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            Ongoing
          </h4>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {categorizedEvents.ongoing.length > 0 ? (
              categorizedEvents.ongoing.map((event) => (
                <div
                  key={event.id}
                  className="relative group"
                >
                  <button
                    onClick={() => onEventClick?.(event)}
                    className="w-full text-left p-2 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <div className="flex items-start gap-2">
                      <div className="w-1 h-full bg-blue-500 rounded-full mt-1"></div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 group-hover:text-slate-900">
                          {event.title}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <CalendarIconLucide className="w-3 h-3" />
                          {new Date(event.startDate).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>
                  </button>
                  {onEventDelete && (
                    <button
                      className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity bg-red-500 hover:bg-red-600 rounded-full w-5 h-5 flex items-center justify-center"
                      onClick={(e) => handleEventDelete(event.id, e)}
                    >
                      <Trash2 className="h-3 w-3 text-white" />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-4">No ongoing events</p>
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-orange-500"></div>
            Upcoming
          </h4>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {categorizedEvents.upcoming.length > 0 ? (
              categorizedEvents.upcoming.map((event) => (
                <div
                  key={event.id}
                  className="relative group"
                >
                  <button
                    onClick={() => onEventClick?.(event)}
                    className="w-full text-left p-2 hover:bg-orange-50 rounded-lg transition-colors"
                  >
                    <div className="flex items-start gap-2">
                      <div className="w-1 h-full bg-orange-500 rounded-full mt-1"></div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 group-hover:text-slate-900">
                          {event.title}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <CalendarIconLucide className="w-3 h-3" />
                          {new Date(event.startDate).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>
                  </button>
                  {onEventDelete && (
                    <button
                      className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity bg-red-500 hover:bg-red-600 rounded-full w-5 h-5 flex items-center justify-center"
                      onClick={(e) => handleEventDelete(event.id, e)}
                    >
                      <Trash2 className="h-3 w-3 text-white" />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-4">No upcoming events</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}