import React, { useState } from 'react';
import { Button } from './ui/button';
import { 
  Save, 
  Cloud, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  ChevronDown,
  Settings,
  Link2,
  Unlink,
  ExternalLink,
  FileText,
  Download,
  Sparkles, // New: For Summarize Notes button
  ClipboardList // New: For Extract Action Items button
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Separator } from './ui/separator';
import { useGoogleDriveConnection } from './GoogleDriveSettings';
import { initiateGoogleOAuth } from '../utils/google-oauth';
import { toast } from 'sonner@2.0.3';

interface NotesSaveButtonProps {
  analysisId: string;
  notesContent: string;
  onSave: () => Promise<void>;
}

export function NotesSaveButton({ analysisId, notesContent, onSave }: NotesSaveButtonProps) {
  const [saving, setSaving] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const { connection: driveConnection, updateConnection } = useGoogleDriveConnection(analysisId);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(false); // Used for Google OAuth connection loading

  // State for AI features
  const [summarizing, setSummarizing] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [aiResultsOpen, setAiResultsOpen] = useState(false);
  const [summaryResults, setSummaryResults] = useState<{ keyPoints: string[]; decisions: string[]; highlights: string[]; } | null>(null);
  const [actionItemsResults, setActionItemsResults] = useState<{ task: string; owner?: string; dueDate?: string; }[] | null>(null);
  const [aiResultType, setAiResultType] = useState<'summary' | 'actionItems' | null>(null);


  const handleSave = async () => {
    setSaving(true);
    // Reset AI related states if they were previously open
    setSummarizing(false);
    setExtracting(false);
    setAiResultsOpen(false);
    setSummaryResults(null);
    setActionItemsResults(null);
    setAiResultType(null);
    setSyncStatus('idle');

    try {
      // Step 1: Save to your backend
      await onSave();
      
      // Step 2: Sync to Google Drive if connected and auto-sync is enabled
      if (driveConnection.connected && driveConnection.autoSync) {
        setSyncStatus('syncing');
        await syncToGoogleDrive();
        setSyncStatus('success');
        
        // Update last sync time
        const updated = {
          ...driveConnection,
          lastSync: new Date().toISOString()
        };
        updateConnection(updated);
        
        toast.success('Notes saved and synced to Google Drive!', {
          description: 'Added new page to your team document'
        });
      } else {
        toast.success('Notes saved successfully!');
      }
    } catch (error) {
      console.error('Save error:', error);
      setSyncStatus('error');
      toast.error('Failed to save notes');
    } finally {
      setSaving(false);
      
      // Reset sync status after 3 seconds
      if (syncStatus === 'success' || syncStatus === 'error') {
        setTimeout(() => setSyncStatus('idle'), 3000);
      }
    }
  };

  const syncToGoogleDrive = async () => {
    // In production, this would call your backend endpoint
    // which would use Google Docs API to append content
    
    const response = await fetch(
      `https://${process.env.SUPABASE_URL || 'placeholder'}/functions/v1/make-server-0115f08a/sync-to-drive`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          analysisId,
          documentId: driveConnection.documentId,
          content: notesContent,
          date: new Date().toISOString()
        })
      }
    );

    if (!response.ok) {
      throw new Error('Failed to sync to Google Drive');
    }

    // Simulate API delay for demo
    await new Promise(resolve => setTimeout(resolve, 1500));
  };

  const handleSummarizeNotes = async () => {
    setSummarizing(true);
    setAiResultsOpen(true);
    setAiResultType('summary');
    setSummaryResults(null); // Clear previous results
    setActionItemsResults(null); // Clear previous results

    try {
      // Simulate API call to your backend/Gemini function
      const response = await fetch(
        `https://${process.env.SUPABASE_URL || 'placeholder'}/functions/v1/make-server-0115f08a/summarize-notes`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            analysisId,
            notesContent
          })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to summarize notes');
      }

      const data = await response.json();
      setSummaryResults(data);
      toast.success('Notes summarized successfully!');
    } catch (error) {
      console.error('Summarize error:', error);
      toast.error('Failed to summarize notes');
      setSummaryResults(null);
      setAiResultsOpen(false);
    } finally {
      setSummarizing(false);
    }
  };

  const handleExtractActionItems = async () => {
    setExtracting(true);
    setAiResultsOpen(true);
    setAiResultType('actionItems');
    setSummaryResults(null); // Clear previous results
    setActionItemsResults(null); // Clear previous results

    try {
      // Simulate API call to your backend/Gemini function
      const response = await fetch(
        `https://${process.env.SUPABASE_URL || 'placeholder'}/functions/v1/make-server-0115f08a/extract-action-items`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            analysisId,
            notesContent
          })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to extract action items');
      }

      const data = await response.json();
      setActionItemsResults(data);
      toast.success('Action items extracted successfully!');
    } catch (error) {
      console.error('Extract action items error:', error);
      toast.error('Failed to extract action items');
      setActionItemsResults(null);
      setAiResultsOpen(false);
    } finally {
      setExtracting(false);
    }
  };

  const handleConnect = async () => {
    setLoading(true); // Indicate loading for connection process
    try {
      // Check if OAuth is configured
      const clientId = localStorage.getItem('google_oauth_client_id');
      if (!clientId || clientId === 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com') {
        // Open setup dialog
        toast.info('Please configure Google OAuth first');
        window.dispatchEvent(new Event('open-oauth-setup'));
        return;
      }

      // Redirect to Google OAuth sign-in page
      toast.info('Redirecting to Google sign-in...');
      
      // Wait a moment for the toast to show
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Initiate real OAuth flow - this will redirect to Google
      initiateGoogleOAuth(analysisId);
    } catch (error) {
      console.error('Connection error:', error);
      toast.error('Failed to initiate Google sign-in');
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    updateConnection({ connected: false });
    toast.success('Disconnected from Google Drive');
    setSettingsOpen(false);
  };

  const handleAutoSyncToggle = (enabled: boolean) => {
    const updated = { ...driveConnection, autoSync: enabled };
    updateConnection(updated);
    toast.success(enabled ? 'Auto-sync enabled' : 'Auto-sync disabled');
  };

  const handleOpenDocument = () => {
    if (driveConnection.documentId) {
      // In production, this would open the actual Google Doc
      const url = `https://docs.google.com/document/d/${driveConnection.documentId}/edit`;
      window.open(url, '_blank');
    }
  };

  const handleDownloadPDF = async () => {
    try {
      toast.info('Generating PDF...');
      
      // Dynamically import jsPDF and html2canvas
      const { default: jsPDF } = await import('jspdf');
      const { default: html2canvas } = await import('html2canvas');
      
      // Create a temporary container with the notes content
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.padding = '40px';
      tempDiv.style.backgroundColor = 'white';
      tempDiv.style.width = '800px';
      tempDiv.style.fontFamily = 'Arial, sans-serif';
      tempDiv.innerHTML = notesContent;
      document.body.appendChild(tempDiv);
      
      // Convert to canvas
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        logging: false
      });
      
      // Remove temp div
      document.body.removeChild(tempDiv);
      
      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      
      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      // Add additional pages if content is long
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      // Download the PDF
      const fileName = `meeting-notes-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      
      toast.success('PDF downloaded successfully!');
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF');
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {/* AI Buttons */}
        <Button
          onClick={handleSummarizeNotes}
          disabled={summarizing || extracting || saving}
          size="sm"
          className="bg-purple-500 hover:bg-purple-600 text-white h-8 px-3 transition-all duration-200 shadow-sm"
        >
          {summarizing ? (
            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 mr-1.5" />
          )}
          Summarize Notes
        </Button>
        <Button
          onClick={handleExtractActionItems}
          disabled={summarizing || extracting || saving}
          size="sm"
          className="bg-emerald-500 hover:bg-emerald-600 text-white h-8 px-3 transition-all duration-200 shadow-sm"
        >
          {extracting ? (
            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
          ) : (
            <ClipboardList className="h-3.5 w-3.5 mr-1.5" />
          )}
          Extract Action Items
        </Button>

        {/* Existing Save Button Group */}
        <DropdownMenu>
          <div className="flex items-center gap-0">
            {/* Main Save Button */}
            <Button
              onClick={handleSave}
              disabled={saving || summarizing || extracting}
              size="sm"
              className="bg-[#3B82F6] hover:bg-[#2563EB] text-white h-8 px-3 transition-all duration-200 rounded-r-none shadow-sm"
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5 mr-1.5" />
                  Save {driveConnection.connected && driveConnection.autoSync ? '& Sync' : ''}
                </>
              )}
            </Button>

            {/* Dropdown Trigger */}
            <DropdownMenuTrigger asChild>
              <Button
                size="sm"
                className="bg-[#3B82F6] hover:bg-[#2563EB] text-white h-8 px-2 transition-all duration-200 rounded-l-none border-l border-blue-400/30 shadow-sm"
                disabled={saving || summarizing || extracting}
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
          </div>

          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Save Options</span>
              {driveConnection.connected && (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              )}
            </DropdownMenuLabel>
            
            <DropdownMenuSeparator />

            {/* Save Actions */}
            <DropdownMenuItem onClick={handleSave} disabled={saving || summarizing || extracting}>
              <Save className="h-4 w-4 mr-2" />
              Save Notes Locally
            </DropdownMenuItem>

          <DropdownMenuItem onClick={handleDownloadPDF} disabled={saving}>
            <Download className="h-4 w-4 mr-2" />
            Download as PDF
          </DropdownMenuItem>

          {driveConnection.connected && (
            <>
              <DropdownMenuItem 
                onClick={async () => {
                  setSaving(true);
                  try {
                    await onSave();
                    setSyncStatus('syncing');
                    await syncToGoogleDrive();
                    setSyncStatus('success');
                    const updated = {
                      ...driveConnection,
                      lastSync: new Date().toISOString()
                    };
                    updateConnection(updated);
                    toast.success('Synced to Google Drive!');
                  } catch (error) {
                    setSyncStatus('error');
                    toast.error('Failed to sync');
                  } finally {
                    setSaving(false);
                  }
                }}
                disabled={saving}
              >
                <Cloud className="h-4 w-4 mr-2" />
                Save & Sync to Drive
              </DropdownMenuItem>

              <DropdownMenuItem onClick={handleOpenDocument}>
                <ExternalLink className="h-4 w-4 mr-2" />
                Open Google Doc
              </DropdownMenuItem>
            </>
          )}

          <DropdownMenuSeparator />

          {/* Google Drive Settings */}
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
            Google Drive Integration
          </DropdownMenuLabel>

          {driveConnection.connected ? (
            <>
              <DropdownMenuItem onClick={() => setSettingsOpen(true)}>
                <Settings className="h-4 w-4 mr-2" />
                Drive Settings
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={handleDisconnect}
                className="text-red-600 focus:text-red-600"
              >
                <Unlink className="h-4 w-4 mr-2" />
                Disconnect Drive
              </DropdownMenuItem>
            </>
          ) : (
            <DropdownMenuItem onClick={handleConnect} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Link2 className="h-4 w-4 mr-2" />
                  Connect to Google Drive
                </>
              )}
            </DropdownMenuItem>
          )}

          {/* Sync Status Indicator */}
          {driveConnection.connected && (
            <>
              <DropdownMenuSeparator />
              <div className="px-2 py-2">
                <div className="flex items-center gap-2 text-xs">
                  {syncStatus === 'syncing' && (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
                      <span className="text-blue-600">Syncing...</span>
                    </>
                  )}
                  {syncStatus === 'success' && (
                    <>
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                      <span className="text-green-600">Synced successfully</span>
                    </>
                  )}
                  {syncStatus === 'error' && (
                    <>
                      <AlertCircle className="h-3 w-3 text-red-600" />
                      <span className="text-red-600">Sync failed</span>
                    </>
                  )}
                  {syncStatus === 'idle' && driveConnection.lastSync && (
                    <>
                      <Cloud className="h-3 w-3 text-slate-600" />
                      <span className="text-slate-600">
                        Last: {new Date(driveConnection.lastSync).toLocaleTimeString()}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </>
          </DropdownMenuContent>
        </DropdownMenu>
      </div> {/* End of main button container */}

      {/* AI Results Dialog */}
      <Dialog open={aiResultsOpen} onOpenChange={setAiResultsOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {aiResultType === 'summary' && <Sparkles className="h-5 w-5 text-purple-600" />}
              {aiResultType === 'actionItems' && <ClipboardList className="h-5 w-5 text-emerald-600" />}
              AI {aiResultType === 'summary' ? 'Summary' : 'Action Items'}
            </DialogTitle>
            <DialogDescription>
              AI-generated {aiResultType === 'summary' ? 'summary of your notes' : 'action items from your notes'}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {(summarizing || extracting) && (
              <div className="flex items-center justify-center space-x-2 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Generating {aiResultType === 'summary' ? 'summary' : 'action items'}...</span>
              </div>
            )}

            {aiResultType === 'summary' && summaryResults && (
              <div className="space-y-4">
                <Card className="p-4">
                  <h4 className="text-sm font-semibold mb-2">Key Points</h4>
                  {summaryResults.keyPoints.length > 0 ? (
                    <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                      {summaryResults.keyPoints.map((point, index) => (
                        <li key={index}>{point}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No key points identified.</p>
                  )}
                </Card>
                <Card className="p-4">
                  <h4 className="text-sm font-semibold mb-2">Decisions</h4>
                  {summaryResults.decisions.length > 0 ? (
                    <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                      {summaryResults.decisions.map((decision, index) => (
                        <li key={index}>{decision}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No decisions identified.</p>
                  )}
                </Card>
                <Card className="p-4">
                  <h4 className="text-sm font-semibold mb-2">Highlights</h4>
                  {summaryResults.highlights.length > 0 ? (
                    <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                      {summaryResults.highlights.map((highlight, index) => (
                        <li key={index}>{highlight}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No highlights identified.</p>
                  )}
                </Card>
              </div>
            )}

            {aiResultType === 'actionItems' && actionItemsResults && (
              <div className="space-y-4">
                {actionItemsResults.length > 0 ? (
                  actionItemsResults.map((item, index) => (
                    <Card key={index} className="p-4 flex items-start space-x-3">
                      <CheckCircle2 className="h-5 w-5 text-blue-500 mt-1 flex-shrink-0" />
                      <div className="flex-grow">
                        <p className="font-medium text-sm">{item.task}</p>
                        <div className="text-xs text-muted-foreground mt-1 flex flex-wrap gap-2">
                          {item.owner && (
                            <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                              Owner: {item.owner}
                            </Badge>
                          )}
                          {item.dueDate && (
                            <Badge variant="secondary" className="bg-purple-50 text-purple-700 border-purple-200">
                              Due: {item.dueDate}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center p-4">
                    No action items found in the notes.
                  </p>
                )}
              </div>
            )}

            {!summarizing && !extracting && !summaryResults && !actionItemsResults && (
              <p className="text-sm text-muted-foreground text-center p-4">
                No results to display. Click a button to generate AI insights.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Google Drive Settings Dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded flex items-center justify-center">
                <FileText className="h-4 w-4 text-white" />
              </div>
              Google Drive Settings
            </DialogTitle>
            <DialogDescription>
              Manage your Google Drive integration and sync preferences.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Connection Status */}
            <Card className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-medium">Connection Status</h4>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Connected
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Google Account</p>
                    <p className="text-sm font-medium">{driveConnection.email}</p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Document</p>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{driveConnection.documentName}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleOpenDocument}
                      className="text-xs h-7 text-blue-600"
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      Open
                    </Button>
                  </div>
                </div>

                {driveConnection.lastSync && (
                  <>
                    <Separator />
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Last Synced</p>
                      <p className="text-sm">{new Date(driveConnection.lastSync).toLocaleString()}</p>
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Auto-sync Settings */}
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="auto-sync" className="text-sm font-medium">
                    Auto-sync on Save
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically sync notes to Google Docs when you click Save
                  </p>
                </div>
                <Switch
                  id="auto-sync"
                  checked={driveConnection.autoSync}
                  onCheckedChange={handleAutoSyncToggle}
                />
              </div>
            </Card>

            {/* How it Works */}
            <Card className="p-4 bg-blue-50 border-blue-100">
              <h4 className="text-sm font-medium mb-2 text-blue-900">How it works</h4>
              <ul className="space-y-2 text-xs text-blue-700">
                <li className="flex items-start gap-2">
                  <FileText className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                  <span>Each save adds a new page to your Google Doc with the date</span>
                </li>
                <li className="flex items-start gap-2">
                  <Cloud className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                  <span>All notes stored in one document for easy review</span>
                </li>
                <li className="flex items-start gap-2">
                  <ExternalLink className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                  <span>Your team can access and collaborate on the shared document</span>
                </li>
              </ul>
            </Card>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
