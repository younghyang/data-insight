import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Calendar } from './ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { CalendarIcon, Plus, X, CalendarDays } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { format } from 'date-fns';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface EventDialogProps {
  trigger: React.ReactNode;
  onEventCreate: (event: EventData) => void;
  onEventUpdate?: (event: EventData) => void;
  onClose?: () => void;
  editingEvent?: EventData | null;
  selectedDate?: Date;
  chartDataDates?: string[]; // Available dates from chart data
  analysisId?: string; // Analysis ID to fetch campaigns from uploaded CSV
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

const defaultEventTypes = [
  { value: 'campaign', label: 'Campaign Optimization', color: 'bg-blue-500' },
  { value: 'promotion', label: 'Promotion', color: 'bg-pink-500' },
  { value: 'creative', label: 'Creative Update', color: 'bg-purple-500' }
];

const colorOptions = [
  { value: 'bg-blue-500', label: 'Blue' },
  { value: 'bg-green-500', label: 'Green' },
  { value: 'bg-purple-500', label: 'Purple' },
  { value: 'bg-orange-500', label: 'Orange' },
  { value: 'bg-pink-500', label: 'Pink' },
  { value: 'bg-yellow-500', label: 'Yellow' },
  { value: 'bg-red-500', label: 'Red' },
  { value: 'bg-indigo-500', label: 'Indigo' },
  { value: 'bg-teal-500', label: 'Teal' },
  { value: 'bg-gray-500', label: 'Gray' }
];

export function EventDialog({ trigger, onEventCreate, onEventUpdate, onClose, editingEvent, selectedDate, chartDataDates = [], analysisId }: EventDialogProps) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState<Date | undefined>(selectedDate || new Date());
  const [endDate, setEndDate] = useState<Date | undefined>(selectedDate || new Date());
  const [selectedType, setSelectedType] = useState<string>('campaign');
  const [labels, setLabels] = useState<string[]>([]);
  const [newLabel, setNewLabel] = useState('');
  const [showStartCalendar, setShowStartCalendar] = useState(false);
  const [showEndCalendar, setShowEndCalendar] = useState(false);
  const [campaignName, setCampaignName] = useState('');
  const [adGroup, setAdGroup] = useState('');
  const [budgetBefore, setBudgetBefore] = useState('');
  const [budgetAfter, setBudgetAfter] = useState('');
  const [dateMode, setDateMode] = useState<'single' | 'range'>('single');
  const [customEventTypes, setCustomEventTypes] = useState<Array<{ value: string; label: string; color: string }>>([]);
  const [showAddCustomType, setShowAddCustomType] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeColor, setNewTypeColor] = useState('bg-blue-500');
  const [previousCampaignNames, setPreviousCampaignNames] = useState<string[]>([]);
  const [showCampaignSuggestions, setShowCampaignSuggestions] = useState(false);
  const [budgetChangeMode, setBudgetChangeMode] = useState<'none' | 'change'>('none');
  
  // Creative Details state
  const [creativeUpdateTypes, setCreativeUpdateTypes] = useState<string[]>([]);
  const [affectedChannels, setAffectedChannels] = useState<string[]>([]);
  const [expectedImpact, setExpectedImpact] = useState('positive');
  
  // Custom creative options
  const [customUpdateTypes, setCustomUpdateTypes] = useState<string[]>([]);
  const [customChannels, setCustomChannels] = useState<string[]>([]);
  const [showAddUpdateType, setShowAddUpdateType] = useState(false);
  const [showAddChannel, setShowAddChannel] = useState(false);
  const [newUpdateType, setNewUpdateType] = useState('');
  const [newChannel, setNewChannel] = useState('');
  
  // Campaign name custom entry
  const [showAddNewCampaign, setShowAddNewCampaign] = useState(false);
  const [newCampaignName, setNewCampaignName] = useState('');

  const isEditing = !!editingEvent;

  // Load previous campaign names when dialog opens
  React.useEffect(() => {
    if (open) {
      fetchCampaignNames();
    }
  }, [open]);

  const fetchCampaignNames = async () => {
    try {
      // Fetch campaign names from KV store
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/campaign-names`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );
      
      let storedCampaigns: string[] = [];
      if (response.ok) {
        const data = await response.json();
        storedCampaigns = data.campaignNames || [];
      }
      
      // If analysisId is available, also fetch campaigns from uploaded CSV
      let csvCampaigns: string[] = [];
      if (analysisId) {
        try {
          const csvResponse = await fetch(
            `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/analysis/${analysisId}/campaigns`,
            {
              headers: {
                'Authorization': `Bearer ${publicAnonKey}`,
              },
            }
          );
          
          if (csvResponse.ok) {
            const csvData = await csvResponse.json();
            csvCampaigns = csvData.campaigns || [];
            console.log(`📊 Loaded ${csvCampaigns.length} campaigns from uploaded CSV`);
          }
        } catch (csvError) {
          console.error('Error fetching CSV campaigns:', csvError);
        }
      }
      
      // Merge both sources, removing duplicates
      const allCampaigns = [...new Set([...csvCampaigns, ...storedCampaigns])];
      setPreviousCampaignNames(allCampaigns);
      console.log(`💾 Total campaigns available: ${allCampaigns.length} (CSV: ${csvCampaigns.length}, Stored: ${storedCampaigns.length})`);
      
    } catch (error) {
      console.error('Error fetching campaign names:', error);
    }
  };

  const saveCampaignName = async (name: string) => {
    if (!name.trim()) return;
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/campaign-names`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ campaignName: name.trim() }),
        }
      );
    } catch (error) {
      console.error('Error saving campaign name:', error);
    }
  };

  // Populate fields when editing
  React.useEffect(() => {
    if (editingEvent) {
      setDescription(editingEvent.description);
      setStartDate(editingEvent.startDate);
      setEndDate(editingEvent.endDate);
      setSelectedType(editingEvent.type);
      setLabels(editingEvent.labels);
      // Determine if it's a range based on whether start and end dates are different
      const isSameDay = editingEvent.startDate.toDateString() === editingEvent.endDate.toDateString();
      setDateMode(isSameDay ? 'single' : 'range');
      
      // Extract campaign name from title
      const title = editingEvent.title;
      if (title.includes(' Campaign')) {
        const nameMatch = title.split(' Campaign')[0];
        setCampaignName(nameMatch);
      } else if (title.includes(' Promotion')) {
        const nameMatch = title.split(' Promotion')[0];
        setCampaignName(nameMatch);
      } else if (title.includes(' Creative Update')) {
        const nameMatch = title.split(' Creative Update')[0];
        setCampaignName(nameMatch);
      }
      
      // Extract budget information from labels
      const beforeLabel = editingEvent.labels.find(l => l.startsWith('before:'));
      const afterLabel = editingEvent.labels.find(l => l.startsWith('after:'));
      if (beforeLabel && afterLabel) {
        setBudgetBefore(beforeLabel.replace('before:', ''));
        setBudgetAfter(afterLabel.replace('after:', ''));
        setBudgetChangeMode('change');
      } else {
        setBudgetChangeMode('none');
      }
      
      setOpen(true);
    }
  }, [editingEvent]);

  // Reset form when dialog closes
  React.useEffect(() => {
    if (!open && !editingEvent) {
      setDescription('');
      setStartDate(selectedDate || new Date());
      setEndDate(selectedDate || new Date());
      setSelectedType('campaign');
      setLabels([]);
      setNewLabel('');
      setCampaignName('');
      setAdGroup('');
      setBudgetBefore('');
      setBudgetAfter('');
      setDateMode('single');
      setCustomEventTypes([]);
      setShowAddCustomType(false);
      setNewTypeName('');
      setNewTypeColor('bg-blue-500');
      setPreviousCampaignNames([]);
      setShowCampaignSuggestions(false);
      setBudgetChangeMode('none');
      
      // Reset creative details
      setCreativeUpdateTypes([]);
      setAffectedChannels([]);
      setExpectedImpact('positive');
      setCustomUpdateTypes([]);
      setCustomChannels([]);
      setShowAddUpdateType(false);
      setShowAddChannel(false);
      setNewUpdateType('');
      setNewChannel('');
      
      // Reset campaign name custom entry
      setShowAddNewCampaign(false);
      setNewCampaignName('');
    }
  }, [open, editingEvent, selectedDate]);

  const handleAddLabel = () => {
    if (newLabel.trim() && !labels.includes(newLabel.trim())) {
      setLabels([...labels, newLabel.trim()]);
      setNewLabel('');
    }
  };

  const handleRemoveLabel = (label: string) => {
    setLabels(labels.filter(l => l !== label));
  };

  // Auto-generate descriptive event title
  const generateEventTitle = () => {
    // Campaign Launch with budget info
    if (selectedType === 'campaign') {
      if (budgetBefore && budgetAfter) {
        const before = parseFloat(budgetBefore);
        const after = parseFloat(budgetAfter);
        const change = after - before;
        const changePercent = before > 0 ? ((change / before) * 100).toFixed(0) : '0';
        const direction = change >= 0 ? 'Increase' : 'Decrease';
        const budgetInfo = ` (Budget ${direction} ${change >= 0 ? '+' : ''}${changePercent}%)`;
        return campaignName ? `${campaignName} Campaign${budgetInfo}` : `Campaign Launch${budgetInfo}`;
      }
      return campaignName ? `${campaignName} Campaign` : 'Campaign Launch';
    }
    
    if (selectedType === 'promotion') {
      return campaignName ? `${campaignName} Promotion` : 'Promotion';
    }
    
    if (selectedType === 'creative') {
      return campaignName ? `${campaignName} Creative Update` : 'Creative Update';
    }
    
    // Default titles
    const typeLabels = {
      campaign: 'Campaign Launch',
      promotion: 'Promotion',
      creative: 'Creative Update',
      other: 'Marketing Event'
    };
    
    return typeLabels[selectedType as keyof typeof typeLabels] || 'Marketing Event';
  };

  const handleSubmit = () => {
    // Validate campaign name is required
    if (!campaignName.trim()) {
      toast.error('Please enter an event name');
      return;
    }

    // Use campaign name directly as title
    const finalTitle = campaignName.trim();
    
    if (!finalTitle || !startDate || !endDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (endDate < startDate) {
      toast.error('End date cannot be before start date');
      return;
    }

    // Save campaign name to backend
    if (campaignName.trim()) {
      saveCampaignName(campaignName.trim());
    }

    // For budget events or campaigns with budget, validate budget fields and include percentage change
    let finalDescription = description.trim();
    let finalLabels = [...labels];
    
    if ((selectedType === 'budget' || selectedType === 'campaign') && budgetBefore && budgetAfter) {
      // 🎯 CRITICAL FIX: Remove old budget labels before adding new ones to prevent duplicates
      finalLabels = finalLabels.filter(label => 
        !label.includes('%') && 
        !label.startsWith('before:') && 
        !label.startsWith('after:') &&
        !label.includes('+') &&
        !label.includes('-')
      );
      
      const before = parseFloat(budgetBefore);
      const after = parseFloat(budgetAfter);
      const change = after - before;
      const changePercent = before > 0 ? ((change / before) * 100).toFixed(1) : '0';
      
      // Add budget info to description if not already there
      const budgetInfo = `Budget: $${before.toLocaleString()} → $${after.toLocaleString()} (${change >= 0 ? '+' : ''}${changePercent}%)`;
      if (!finalDescription.includes(budgetInfo)) {
        finalDescription = finalDescription ? `${finalDescription}\n\n${budgetInfo}` : budgetInfo;
      }
      
      // Add budget change label with percentage
      const percentageLabel = `${change >= 0 ? '+' : ''}${changePercent}%`;
      finalLabels.push(percentageLabel);
      
      // Add before and after values as labels for easy access
      finalLabels.push(`before:${before}`);
      finalLabels.push(`after:${after}`);
    }

    const eventData: EventData = {
      id: isEditing ? editingEvent!.id : Math.random().toString(36).substr(2, 9),
      title: finalTitle,
      description: finalDescription,
      startDate,
      endDate,
      labels: finalLabels,
      type: selectedType as EventData['type']
    };

    if (isEditing && onEventUpdate) {
      onEventUpdate(eventData);
      toast.success('Event updated successfully!');
    } else {
      onEventCreate(eventData);
      toast.success('Event created successfully!');
    }
    
    // Reset form
    setDescription('');
    setStartDate(selectedDate || new Date());
    setEndDate(selectedDate || new Date());
    setSelectedType('campaign');
    setLabels([]);
    setNewLabel('');
    setCampaignName('');
    setAdGroup('');
    setBudgetBefore('');
    setBudgetAfter('');
    setDateMode('single');
    setOpen(false);
    if (onClose) {
      onClose();
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    // If closing the dialog, notify parent
    if (!newOpen && onClose) {
      onClose();
    }
  };

  const handleAddCustomEventType = () => {
    if (newTypeName.trim() && !customEventTypes.some(type => type.value === newTypeName.trim())) {
      const newType = { value: newTypeName.trim(), label: newTypeName.trim(), color: newTypeColor };
      setCustomEventTypes([...customEventTypes, newType]);
      setSelectedType(newTypeName.trim());
      setShowAddCustomType(false);
      setNewTypeName('');
      setNewTypeColor('bg-blue-500');
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="!max-w-4xl w-[90vw] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            {isEditing ? 'Edit Marketing Event' : 'Add Marketing Event'}
          </DialogTitle>
          <DialogDescription className="text-base">
            {isEditing ? 'Update your marketing event details' : 'Track important campaign milestones and changes'}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4 overflow-y-auto pr-1 flex-1">
          {/* Event Type - Quick Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">What happened?</Label>
            <div className="grid grid-cols-2 gap-2">
              {defaultEventTypes.map(type => (
                <Button
                  key={type.value}
                  variant={selectedType === type.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedType(type.value)}
                  className="justify-start h-auto py-3"
                >
                  <div className={`w-3 h-3 rounded-full mr-2 ${type.color}`}></div>
                  <span className="text-sm">{type.label}</span>
                </Button>
              ))}
              {customEventTypes.map(type => (
                <Button
                  key={type.value}
                  variant={selectedType === type.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedType(type.value)}
                  className="justify-start h-auto py-3"
                >
                  <div className={`w-3 h-3 rounded-full mr-2 ${type.color}`}></div>
                  <span className="text-sm">{type.label}</span>
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAddCustomType(true)}
                className="justify-start h-auto py-3 border-dashed border-2 hover:border-solid hover:bg-gray-50"
              >
                <Plus className="h-4 w-4 mr-2 text-gray-600" />
                <span className="text-sm text-gray-600">Add New</span>
              </Button>
            </div>
          </div>

          {/* Add Custom Event Type Form */}
          {showAddCustomType && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-gray-900">Create Custom Type</Label>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowAddCustomType(false)}
                  className="h-6 w-6 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2">
                <Input
                  id="newTypeName"
                  value={newTypeName}
                  onChange={(e) => setNewTypeName(e.target.value)}
                  placeholder="e.g., Product Launch, Partnership"
                  className="w-full"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddCustomEventType();
                    }
                  }}
                />
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs text-gray-600">Color:</Label>
                <div className="flex gap-1.5">
                  {colorOptions.slice(0, 8).map(color => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => setNewTypeColor(color.value)}
                      className={`w-6 h-6 rounded-full ${color.value} transition-all ${
                        newTypeColor === color.value 
                          ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' 
                          : 'hover:scale-105'
                      }`}
                      title={color.label}
                    />
                  ))}
                </div>
              </div>
              <Button
                onClick={handleAddCustomEventType}
                size="sm"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <Plus className="h-3 w-3 mr-1" />
                Add Custom Type
              </Button>
            </div>
          )}

          {/* Quick Details Based on Type */}
          {selectedType === 'campaign' && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="campaignName" className="text-base font-semibold">
                  Event Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="campaignName"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="Enter event name (e.g., Q4 Holiday Campaign)"
                  className="w-full"
                />
              </div>
              
              {/* Budget Section */}
              <div className="space-y-2">
                <Label htmlFor="budgetMode" className="text-base font-semibold">Budget</Label>
                <Select value={budgetChangeMode} onValueChange={(value: 'none' | 'change') => {
                  setBudgetChangeMode(value);
                  // Clear budget values when switching to "No Change"
                  if (value === 'none') {
                    setBudgetBefore('');
                    setBudgetAfter('');
                  }
                }}>
                  <SelectTrigger className="w-full bg-gradient-to-r from-blue-50 to-purple-50 border-blue-300 hover:border-blue-400 transition-colors">
                    <SelectValue placeholder="Select budget option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Change</SelectItem>
                    <SelectItem value="change">Budget Change</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {/* Budget fields - shown only when "Budget change" is selected */}
              {budgetChangeMode === 'change' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="budgetBefore" className="text-sm font-medium">Budget Before ($)</Label>
                      <Input
                        id="budgetBefore"
                        type="number"
                        value={budgetBefore}
                        onChange={(e) => setBudgetBefore(e.target.value)}
                        placeholder="1000"
                        className="w-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="budgetAfter" className="text-sm font-medium">Budget After ($)</Label>
                      <Input
                        id="budgetAfter"
                        type="number"
                        value={budgetAfter}
                        onChange={(e) => setBudgetAfter(e.target.value)}
                        placeholder="1200"
                        className="w-full"
                      />
                    </div>
                  </div>
                  
                  {/* Budget Impact Preview for Campaign */}
                  {budgetBefore && budgetAfter && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <div className="text-xs text-gray-600">
                        {(() => {
                          const before = parseFloat(budgetBefore);
                          const after = parseFloat(budgetAfter);
                          const change = after - before;
                          const changePercent = before > 0 ? ((change / before) * 100).toFixed(1) : 0;
                          return (
                            <div className="flex items-center justify-between">
                              <span>Impact:</span>
                              <span className="font-medium text-gray-700">
                                {change >= 0 ? '+' : ''}{changePercent}%
                              </span>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          
          {selectedType === 'creative' && (
            <div className="space-y-2">
              <Label htmlFor="campaignName" className="text-base font-semibold">
                Event Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="campaignName"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder="Enter event name (e.g., Creative Refresh)"
                className="w-full"
              />
            </div>
          )}
          
          {/* Creative Details - Conditional Block */}
          {selectedType === 'creative' && (
            <div className="space-y-4 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <div className="w-1 h-5 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full"></div>
                <Label className="text-sm font-semibold text-purple-900">Creative Details</Label>
              </div>
              
              {/* Type of Update */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">Type of Update</Label>
                <div className="grid grid-cols-2 gap-2">
                  {['New Creatives', 'Refreshed Existing', 'A/B Test Launched', 'Paused Underperformers', ...customUpdateTypes].map((type) => (
                    <Button
                      key={type}
                      type="button"
                      variant={creativeUpdateTypes.includes(type) ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        if (creativeUpdateTypes.includes(type)) {
                          setCreativeUpdateTypes(creativeUpdateTypes.filter(t => t !== type));
                        } else {
                          setCreativeUpdateTypes([...creativeUpdateTypes, type]);
                        }
                      }}
                      className={`h-auto py-2.5 text-xs ${
                        creativeUpdateTypes.includes(type)
                          ? 'bg-purple-600 hover:bg-purple-700'
                          : 'hover:bg-purple-50 hover:border-purple-300'
                      }`}
                    >
                      {creativeUpdateTypes.includes(type) && <span className="mr-1.5">✓</span>}
                      {type}
                    </Button>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddUpdateType(!showAddUpdateType)}
                    className="h-auto py-2.5 text-xs border-dashed border-2 hover:border-solid hover:bg-purple-50"
                  >
                    <Plus className="h-3 w-3 mr-1.5 text-purple-600" />
                    <span className="text-purple-600">Add New</span>
                  </Button>
                </div>
                
                {/* Add Custom Update Type Inline */}
                {showAddUpdateType && (
                  <div className="flex gap-2 items-center bg-white rounded-md p-2 border border-purple-200">
                    <Input
                      value={newUpdateType}
                      onChange={(e) => setNewUpdateType(e.target.value)}
                      placeholder="e.g., Video Ads, Static Images"
                      className="flex-1 h-8 text-xs"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newUpdateType.trim()) {
                          setCustomUpdateTypes([...customUpdateTypes, newUpdateType.trim()]);
                          setCreativeUpdateTypes([...creativeUpdateTypes, newUpdateType.trim()]);
                          setNewUpdateType('');
                          setShowAddUpdateType(false);
                        }
                      }}
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        if (newUpdateType.trim()) {
                          setCustomUpdateTypes([...customUpdateTypes, newUpdateType.trim()]);
                          setCreativeUpdateTypes([...creativeUpdateTypes, newUpdateType.trim()]);
                          setNewUpdateType('');
                          setShowAddUpdateType(false);
                        }
                      }}
                      className="h-8 px-3 text-xs bg-purple-600 hover:bg-purple-700"
                    >
                      Add
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowAddUpdateType(false);
                        setNewUpdateType('');
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
              
              {/* Affected Channels */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">Affected Channels</Label>
                <div className="grid grid-cols-2 gap-2">
                  {['Meta', 'TikTok', 'Google', 'LinkedIn', ...customChannels].map((channel) => (
                    <Button
                      key={channel}
                      type="button"
                      variant={affectedChannels.includes(channel) ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        if (affectedChannels.includes(channel)) {
                          setAffectedChannels(affectedChannels.filter(c => c !== channel));
                        } else {
                          setAffectedChannels([...affectedChannels, channel]);
                        }
                      }}
                      className={`h-auto py-2.5 text-xs ${
                        affectedChannels.includes(channel)
                          ? 'bg-purple-600 hover:bg-purple-700'
                          : 'hover:bg-purple-50 hover:border-purple-300'
                      }`}
                    >
                      {affectedChannels.includes(channel) && <span className="mr-1.5">✓</span>}
                      {channel}
                    </Button>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddChannel(!showAddChannel)}
                    className="h-auto py-2.5 text-xs border-dashed border-2 hover:border-solid hover:bg-purple-50"
                  >
                    <Plus className="h-3 w-3 mr-1.5 text-purple-600" />
                    <span className="text-purple-600">Add New</span>
                  </Button>
                </div>
                
                {/* Add Custom Channel Inline */}
                {showAddChannel && (
                  <div className="flex gap-2 items-center bg-white rounded-md p-2 border border-purple-200">
                    <Input
                      value={newChannel}
                      onChange={(e) => setNewChannel(e.target.value)}
                      placeholder="e.g., YouTube, Pinterest, Snapchat"
                      className="flex-1 h-8 text-xs"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newChannel.trim()) {
                          setCustomChannels([...customChannels, newChannel.trim()]);
                          setAffectedChannels([...affectedChannels, newChannel.trim()]);
                          setNewChannel('');
                          setShowAddChannel(false);
                        }
                      }}
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        if (newChannel.trim()) {
                          setCustomChannels([...customChannels, newChannel.trim()]);
                          setAffectedChannels([...affectedChannels, newChannel.trim()]);
                          setNewChannel('');
                          setShowAddChannel(false);
                        }
                      }}
                      className="h-8 px-3 text-xs bg-purple-600 hover:bg-purple-700"
                    >
                      Add
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowAddChannel(false);
                        setNewChannel('');
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
              
              {/* Expected Impact */}
              <div className="space-y-2">
                <Label htmlFor="expectedImpact" className="text-sm font-medium text-gray-700">Expected Impact</Label>
                <Select value={expectedImpact} onValueChange={setExpectedImpact}>
                  <SelectTrigger className="w-full bg-white border-purple-200 hover:border-purple-300 transition-colors">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="positive">Positive lift expected</SelectItem>
                    <SelectItem value="neutral">Neutral / Testing</SelectItem>
                    <SelectItem value="negative">Performance concerns</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          
          {selectedType === 'promotion' && (
            <div className="space-y-2">
              <Label htmlFor="campaignName" className="text-base font-semibold">
                Event Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="campaignName"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder="Enter event name (e.g., Summer Sale)"
                className="w-full"
              />
            </div>
          )}
          
          {/* Date Selection with Single/Range Toggle */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">When did this happen? *</Label>
              
              {/* Date Mode Toggle */}
              <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => {
                    setDateMode('single');
                    if (startDate) {
                      setEndDate(startDate); // Sync end date with start when switching to single
                    }
                  }}
                  className={`px-3 py-1 text-xs rounded-md transition-all ${
                    dateMode === 'single'
                      ? 'bg-white text-gray-900 shadow-sm font-medium'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <CalendarIcon className="inline-block h-3 w-3 mr-1" />
                  Single Date
                </button>
                <button
                  type="button"
                  onClick={() => setDateMode('range')}
                  className={`px-3 py-1 text-xs rounded-md transition-all ${
                    dateMode === 'range'
                      ? 'bg-white text-gray-900 shadow-sm font-medium'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <CalendarDays className="inline-block h-3 w-3 mr-1" />
                  Date Range
                </button>
              </div>
            </div>
            
            {/* Single Date Mode */}
            {dateMode === 'single' && (
              <div className="relative">
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                  onClick={() => setShowStartCalendar(!showStartCalendar)}
                >
                  <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                  {startDate ? format(startDate, 'MMM d, yyyy') : "Select date"}
                </Button>
                {showStartCalendar && (
                  <div className="absolute top-12 left-0 z-50 bg-white border rounded-md shadow-lg">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={(date) => {
                        setStartDate(date);
                        setEndDate(date); // Set end date same as start date for single mode
                        setShowStartCalendar(false);
                      }}
                      initialFocus
                    />
                  </div>
                )}
              </div>
            )}
            
            {/* Date Range Mode */}
            {dateMode === 'range' && (
              <div className="space-y-3">
                {/* Start Date */}
                <div>
                  <Label className="text-xs text-gray-600 mb-1.5 block">Start Date</Label>
                  <div className="relative">
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                      onClick={() => {
                        setShowStartCalendar(!showStartCalendar);
                        setShowEndCalendar(false);
                      }}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                      {startDate ? format(startDate, 'MMM d, yyyy') : "Select start date"}
                    </Button>
                    {showStartCalendar && (
                      <div className="absolute top-12 left-0 z-50 bg-white border rounded-md shadow-lg">
                        <Calendar
                          mode="single"
                          selected={startDate}
                          onSelect={(date) => {
                            setStartDate(date);
                            setShowStartCalendar(false);
                            // If end date is before start date, update it
                            if (date && endDate && date > endDate) {
                              setEndDate(date);
                            }
                          }}
                          initialFocus
                        />
                      </div>
                    )}
                  </div>
                </div>
                
                {/* End Date */}
                <div>
                  <Label className="text-xs text-gray-600 mb-1.5 block">End Date</Label>
                  <div className="relative">
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                      onClick={() => {
                        setShowEndCalendar(!showEndCalendar);
                        setShowStartCalendar(false);
                      }}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                      {endDate ? format(endDate, 'MMM d, yyyy') : "Select end date"}
                    </Button>
                    {showEndCalendar && (
                      <div className="absolute top-12 left-0 z-50 bg-white border rounded-md shadow-lg">
                        <Calendar
                          mode="single"
                          selected={endDate}
                          onSelect={(date) => {
                            setEndDate(date);
                            setShowEndCalendar(false);
                          }}
                          disabled={(date) => {
                            // Disable dates before the start date
                            return startDate ? date < startDate : false;
                          }}
                          initialFocus
                        />
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Duration Preview */}
                {startDate && endDate && startDate.toDateString() !== endDate.toDateString() && (
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-2.5">
                    <div className="text-xs text-gray-700 flex items-center justify-between">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-medium text-blue-700">
                        {Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1} days
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Optional Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-base font-semibold">Notes (optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add any additional details..."
              rows={5}
              className="w-full min-h-[120px] border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
          </div>
          
          {/* Live Preview Card */}
          {(campaignName || description || startDate) && (
            <div className="bg-gradient-to-br from-slate-50 to-blue-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Live Preview</div>
              </div>
              <div className="bg-white rounded-md p-3 shadow-sm border border-slate-100">
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-1.5 ${
                    selectedType === 'campaign' ? 'bg-blue-500' :
                    selectedType === 'promotion' ? 'bg-pink-500' :
                    selectedType === 'creative' ? 'bg-purple-500' :
                    'bg-gray-500'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-xs text-slate-500">
                        {startDate && format(startDate, 'MMM d')}
                        {dateMode === 'range' && endDate && startDate?.toDateString() !== endDate?.toDateString() && (
                          <span> - {format(endDate, 'MMM d')}</span>
                        )}:
                      </span>
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {campaignName || 'Untitled Event'}
                      </span>
                    </div>
                    
                    {/* Creative-specific preview */}
                    {selectedType === 'creative' && (affectedChannels.length > 0 || expectedImpact) && (
                      <div className="text-xs text-slate-600 mb-1">
                        {affectedChannels.length > 0 && (
                          <span className="text-purple-600 font-medium">
                            {affectedChannels.join(', ')}
                          </span>
                        )}
                      </div>
                    )}
                    
                    {expectedImpact && selectedType === 'creative' && (
                      <div className={`text-xs font-medium mb-1 ${
                        expectedImpact === 'positive' ? 'text-green-600' :
                        expectedImpact === 'negative' ? 'text-red-600' :
                        'text-gray-600'
                      }`}>
                        {expectedImpact === 'positive' && '↗ Positive lift expected'}
                        {expectedImpact === 'neutral' && '→ Neutral / Testing'}
                        {expectedImpact === 'negative' && '↘ Performance concerns'}
                      </div>
                    )}
                    
                    {description && (
                      <p className="text-xs text-slate-500 line-clamp-2 italic">
                        "{description}"
                      </p>
                    )}
                    
                    {/* Budget preview for campaigns */}
                    {selectedType === 'campaign' && budgetBefore && budgetAfter && (
                      <div className="mt-2 text-xs">
                        {(() => {
                          const before = parseFloat(budgetBefore);
                          const after = parseFloat(budgetAfter);
                          const change = after - before;
                          const changePercent = before > 0 ? ((change / before) * 100).toFixed(0) : '0';
                          return (
                            <span className={`font-medium ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              Budget {change >= 0 ? '+' : ''}{changePercent}%
                            </span>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-2 pt-4 border-t">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
          >
            {isEditing ? 'Update Event' : 'Create Event →'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}