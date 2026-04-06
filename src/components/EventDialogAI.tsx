import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';
import { Rocket, Calendar as CalendarIconLucide, ArrowRight, X, Zap, Pause, RefreshCw, DollarSign, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import { Calendar } from './ui/calendar';
import { InstagramIcon, MetaIcon, TikTokIcon, GoogleAdsIcon, LinkedInIcon, TwitterIcon } from './PlatformIcons';

interface EventDialogAIProps {
  trigger: React.ReactNode;
  onEventCreate: (event: EventData) => void;
  onEventUpdate?: (event: EventData) => void;
  onClose?: () => void;
  editingEvent?: EventData | null;
  selectedDate?: Date;
  analysisId?: string;
}

interface EventData {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  labels: string[];
  type: 'campaign' | 'budget' | 'creative' | 'other' | string;
}

export function EventDialogAI({ 
  trigger, 
  onEventCreate, 
  onEventUpdate, 
  onClose, 
  editingEvent,
  selectedDate,
  analysisId 
}: EventDialogAIProps) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [selectedEventType, setSelectedEventType] = useState('Launch');
  const [selectedPlatform, setSelectedPlatform] = useState('Instagram');
  const [eventDate, setEventDate] = useState<Date>(selectedDate || new Date());
  const [dateInputValue, setDateInputValue] = useState(format(selectedDate || new Date(), 'MM/dd/yyyy'));
  const [budgetImpact, setBudgetImpact] = useState('No Change');
  const [contextNotes, setContextNotes] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Open dialog when editingEvent is provided
  useEffect(() => {
    if (editingEvent) {
      setOpen(true);
      // Pre-populate form with event data
      setDescription(editingEvent.title || '');
      setCampaignName(editingEvent.title || '');
      setContextNotes(editingEvent.description || '');
      const editDate = new Date(editingEvent.startDate);
      setEventDate(editDate);
      setDateInputValue(format(editDate, 'MM/dd/yyyy'));
      
      // Extract data from labels
      if (editingEvent.labels && editingEvent.labels.length > 0) {
        const platform = editingEvent.labels[0];
        const eventType = editingEvent.labels[1];
        const budget = editingEvent.labels[2];
        
        if (platforms.includes(platform)) setSelectedPlatform(platform);
        if (eventTypes.includes(eventType)) setSelectedEventType(eventType);
        if (budgetOptions.includes(budget)) setBudgetImpact(budget);
      }
    }
  }, [editingEvent]);

  const eventTypes = ['Launch', 'Update', 'Optimization', 'Pause', 'Budget Change', 'Creative Refresh'];
  const platforms = ['Instagram', 'Facebook', 'TikTok', 'Google Ads', 'LinkedIn', 'Twitter'];
  const budgetOptions = ['No Change', 'Increase', 'Decrease'];

  // Icon mappings
  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'Launch':
        return <Rocket className="h-4 w-4 text-blue-600" />;
      case 'Update':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'Optimization':
        return <Zap className="h-4 w-4 text-amber-600" />;
      case 'Pause':
        return <Pause className="h-4 w-4 text-red-600" />;
      case 'Budget Change':
        return <DollarSign className="h-4 w-4 text-emerald-600" />;
      case 'Creative Refresh':
        return <RefreshCw className="h-4 w-4 text-purple-600" />;
      default:
        return <Rocket className="h-4 w-4 text-blue-600" />;
    }
  };

  const getPlatformIcon = (platform: string, size: string = "h-4 w-4") => {
    switch (platform) {
      case 'Instagram':
        return <InstagramIcon className={size} />;
      case 'Facebook':
        return <MetaIcon className={size} />;
      case 'TikTok':
        return <TikTokIcon className={size} />;
      case 'Google Ads':
        return <GoogleAdsIcon className={size} />;
      case 'LinkedIn':
        return <LinkedInIcon className={size} />;
      case 'Twitter':
        return <TwitterIcon className={size} />;
      default:
        return <InstagramIcon className={size} />;
    }
  };

  // Auto-interpret input
  useEffect(() => {
    if (description.length > 5) {
      interpretInput(description);
      // Auto-populate campaign name from description
      if (!campaignName) {
        setCampaignName(description);
      }
    }
  }, [description]);

  const interpretInput = (text: string) => {
    const lower = text.toLowerCase();
    
    // Platform detection
    if (lower.includes('instagram')) setSelectedPlatform('Instagram');
    else if (lower.includes('facebook') || lower.includes('meta')) setSelectedPlatform('Facebook');
    else if (lower.includes('tiktok')) setSelectedPlatform('TikTok');
    else if (lower.includes('google')) setSelectedPlatform('Google Ads');
    else if (lower.includes('linkedin')) setSelectedPlatform('LinkedIn');
    else if (lower.includes('twitter')) setSelectedPlatform('Twitter');
    
    // Event type detection
    if (lower.includes('launch') || lower.includes('started')) setSelectedEventType('Launch');
    else if (lower.includes('optimi')) setSelectedEventType('Optimization');
    else if (lower.includes('pause')) setSelectedEventType('Pause');
    else if (lower.includes('budget')) setSelectedEventType('Budget Change');
    else if (lower.includes('creative') || lower.includes('refresh')) setSelectedEventType('Creative Refresh');
    else if (lower.includes('update')) setSelectedEventType('Update');
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      toast.error('Please describe what happened');
      return;
    }

    const eventData: EventData = {
      id: editingEvent?.id || Math.random().toString(36).substr(2, 9),
      title: campaignName.trim() || description.trim(),
      description: contextNotes.trim(),
      startDate: eventDate,
      endDate: eventDate,
      labels: [selectedPlatform, selectedEventType, budgetImpact],
      type: selectedEventType.toLowerCase().replace(/\s+/g, '-')
    };

    if (editingEvent && onEventUpdate) {
      onEventUpdate(eventData);
      toast.success('Event updated successfully');
    } else {
      onEventCreate(eventData);
      toast.success('Event logged successfully');
    }

    // Reset form
    setDescription('');
    setCampaignName('');
    setContextNotes('');
    setSelectedEventType('Launch');
    setSelectedPlatform('Instagram');
    setBudgetImpact('No Change');
    setOpen(false);
    if (onClose) onClose();
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen && onClose) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="!max-w-2xl w-[90vw] bg-white/95 backdrop-blur-sm border-0 shadow-2xl p-0 gap-0">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 space-y-2">
          <DialogDescription className="sr-only">
            Track meaningful changes in your marketing performance
          </DialogDescription>
          <div className="space-y-1">
            <DialogTitle className="text-2xl font-semibold text-slate-900">
              Log Event
            </DialogTitle>
            <p className="text-sm text-slate-500 font-normal">
              Track meaningful changes in your marketing performance
            </p>
          </div>
        </DialogHeader>
        
        <div className="px-6 pb-6 space-y-5">
          {/* Main Input */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium text-slate-700">
              Describe what happened <span className="text-slate-400 font-normal">(optional)</span>
            </Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Launched Instagram campaign with new creatives"
              className="w-full h-11 text-base border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              autoFocus
            />
          </div>

          {/* Suggestions - removed for now as they were not functional */}
          {/* {description.length > 5 && (
            <div className="flex items-center gap-2 animate-in fade-in duration-200">
              <span className="text-xs text-slate-500">Suggestions:</span>
            </div>
          )} */}

          {/* Two Column Layout */}
          <div className="grid grid-cols-2 gap-4">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Event Details */}
              <div className="space-y-2">
                <Label htmlFor="eventType" className="text-sm font-medium text-slate-700">
                  Event Details
                </Label>
                <Select value={selectedEventType} onValueChange={setSelectedEventType}>
                  <SelectTrigger className="w-full h-11 border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {eventTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        <div className="flex items-center gap-2">
                          {getEventTypeIcon(type)}
                          {type}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Campaign Name */}
              <div className="space-y-2">
                <Label htmlFor="campaignName" className="text-sm font-medium text-slate-700">
                  Campaign Name
                </Label>
                <Input
                  id="campaignName"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="Launched Instagram campaign with new creatives"
                  className="w-full h-11 border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* Platform */}
              <div className="space-y-2">
                <Label htmlFor="platform" className="text-sm font-medium text-slate-700">
                  Platform
                </Label>
                <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
                  <SelectTrigger className="w-full h-11 border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {platforms.map((platform) => (
                      <SelectItem key={platform} value={platform}>
                        <div className="flex items-center gap-2">
                          {getPlatformIcon(platform)}
                          {platform}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date */}
              <div className="space-y-2">
                <Label htmlFor="date" className="text-sm font-medium text-slate-700">
                  Date
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="date"
                    type="text"
                    value={dateInputValue}
                    onChange={(e) => {
                      const value = e.target.value;
                      setDateInputValue(value);
                      // Try to parse the date as user types
                      const parsed = new Date(value);
                      if (!isNaN(parsed.getTime())) {
                        setEventDate(parsed);
                      }
                    }}
                    onBlur={(e) => {
                      // Validate and correct on blur
                      const value = e.target.value;
                      const parsed = new Date(value);
                      if (isNaN(parsed.getTime())) {
                        // Reset to formatted current date if invalid
                        setDateInputValue(format(eventDate, 'MM/dd/yyyy'));
                      } else {
                        // Format the valid date
                        setEventDate(parsed);
                        setDateInputValue(format(parsed, 'MM/dd/yyyy'));
                      }
                    }}
                    placeholder="MM/DD/YYYY"
                    className="flex-1 h-11 border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                  <Popover open={showDatePicker} onOpenChange={setShowDatePicker}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-11 px-3 border-slate-200 hover:border-blue-400 hover:bg-blue-50/50"
                        title="Open calendar"
                      >
                        <CalendarIconLucide className="h-4 w-4 text-slate-500" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={eventDate}
                        onSelect={(date) => {
                          if (date) {
                            setEventDate(date);
                            setDateInputValue(format(date, 'MM/dd/yyyy'));
                            setShowDatePicker(false);
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>
          </div>

          {/* Budget Impact */}
          <div className="space-y-2">
            <Label htmlFor="budgetImpact" className="text-sm font-medium text-slate-700">
              Budget Impact
            </Label>
            <Select value={budgetImpact} onValueChange={setBudgetImpact}>
              <SelectTrigger className="w-full h-11 border-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {budgetOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Context Notes */}
          <div className="space-y-2">
            <Textarea
              value={contextNotes}
              onChange={(e) => setContextNotes(e.target.value)}
              placeholder="Add context, reasoning, or changes..."
              className="w-full min-h-[80px] resize-none border-slate-200 bg-slate-50/50 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 text-sm"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50/50 border-t border-slate-100">
          <Button
            variant="ghost"
            onClick={() => handleOpenChange(false)}
            className="text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow transition-all"
          >
            Log Event
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}