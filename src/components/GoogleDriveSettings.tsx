import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Separator } from './ui/separator';
import { Switch } from './ui/switch';
import { 
  Settings, 
  CheckCircle2, 
  XCircle, 
  ExternalLink,
  FileText,
  Calendar,
  RefreshCw,
  Link2,
  Unlink
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface GoogleDriveSettingsProps {
  analysisId: string;
  onSyncComplete?: () => void;
}

interface DriveConnection {
  connected: boolean;
  email?: string;
  documentId?: string;
  documentName?: string;
  lastSync?: string;
  autoSync: boolean;
}

export function GoogleDriveSettings({ analysisId, onSyncComplete }: GoogleDriveSettingsProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [connection, setConnection] = useState<DriveConnection>({
    connected: false,
    autoSync: true
  });

  // Load connection status on mount
  useEffect(() => {
    loadConnectionStatus();
  }, [analysisId]);

  const loadConnectionStatus = async () => {
    try {
      // In production, this would fetch from your backend
      const stored = localStorage.getItem(`gdrive_connection_${analysisId}`);
      if (stored) {
        setConnection(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load connection status:', error);
    }
  };

  const handleConnect = async () => {
    setLoading(true);
    try {
      // In production, this would initiate OAuth flow
      // For now, we'll simulate the connection
      
      // Step 1: Open OAuth popup (simulated)
      toast.info('Opening Google authorization...');
      
      // Simulate OAuth delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Step 2: Create or locate the Google Doc
      const newConnection: DriveConnection = {
        connected: true,
        email: 'user@example.com', // Would come from OAuth
        documentId: `doc_${Date.now()}`,
        documentName: 'DataInsight Meeting Notes',
        lastSync: new Date().toISOString(),
        autoSync: true
      };

      setConnection(newConnection);
      localStorage.setItem(`gdrive_connection_${analysisId}`, JSON.stringify(newConnection));
      
      toast.success('Connected to Google Drive successfully!');
    } catch (error) {
      console.error('Connection error:', error);
      toast.error('Failed to connect to Google Drive');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    setConnection({
      connected: false,
      autoSync: true
    });
    localStorage.removeItem(`gdrive_connection_${analysisId}`);
    toast.success('Disconnected from Google Drive');
  };

  const handleAutoSyncToggle = (enabled: boolean) => {
    const updated = { ...connection, autoSync: enabled };
    setConnection(updated);
    localStorage.setItem(`gdrive_connection_${analysisId}`, JSON.stringify(updated));
    toast.success(enabled ? 'Auto-sync enabled' : 'Auto-sync disabled');
  };

  const handleOpenDocument = () => {
    if (connection.documentId) {
      // In production, this would open the actual Google Doc
      const url = `https://docs.google.com/document/d/${connection.documentId}/edit`;
      window.open(url, '_blank');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 px-2">
          <Settings className="h-3.5 w-3.5 mr-1.5" />
          <span className="text-xs">Drive Settings</span>
          {connection.connected && (
            <CheckCircle2 className="h-3 w-3 ml-1.5 text-green-600" />
          )}
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded flex items-center justify-center">
              <FileText className="h-4 w-4 text-white" />
            </div>
            Google Drive Integration
          </DialogTitle>
          <DialogDescription>
            Automatically sync your meeting notes to Google Docs for long-term storage and team collaboration.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Connection Status */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-medium">Connection Status</h4>
                {connection.connected ? (
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Connected
                  </Badge>
                ) : (
                  <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200">
                    <XCircle className="h-3 w-3 mr-1" />
                    Not Connected
                  </Badge>
                )}
              </div>
            </div>

            {connection.connected ? (
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Google Account</p>
                    <p className="text-sm font-medium">{connection.email}</p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleDisconnect}
                    className="text-xs h-7"
                  >
                    <Unlink className="h-3 w-3 mr-1" />
                    Disconnect
                  </Button>
                </div>

                <Separator />

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Document</p>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{connection.documentName}</p>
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

                {connection.lastSync && (
                  <>
                    <Separator />
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Last Synced</p>
                      <p className="text-sm">{new Date(connection.lastSync).toLocaleString()}</p>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Connect your Google account to automatically save meeting notes to Google Docs.
                </p>
                <Button 
                  onClick={handleConnect}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4 mr-2" />
                      Connect to Google Drive
                    </>
                  )}
                </Button>
              </div>
            )}
          </Card>

          {/* Auto-sync Settings */}
          {connection.connected && (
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
                  checked={connection.autoSync}
                  onCheckedChange={handleAutoSyncToggle}
                />
              </div>
            </Card>
          )}

          {/* How it Works */}
          <Card className="p-4 bg-blue-50 border-blue-100">
            <h4 className="text-sm font-medium mb-2 text-blue-900">How it works</h4>
            <ul className="space-y-2 text-xs text-blue-700">
              <li className="flex items-start gap-2">
                <Calendar className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                <span>Each time you save notes, a new page is added to your Google Doc with the date</span>
              </li>
              <li className="flex items-start gap-2">
                <FileText className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                <span>All notes are stored in one document for easy quarterly/yearly review</span>
              </li>
              <li className="flex items-start gap-2">
                <RefreshCw className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                <span>Your entire team can access and collaborate on the shared document</span>
              </li>
            </ul>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Export helper function to check if Drive is connected
export function useGoogleDriveConnection(analysisId: string) {
  const [connection, setConnection] = useState<DriveConnection>({
    connected: false,
    autoSync: true
  });

  useEffect(() => {
    const loadConnection = () => {
      const stored = localStorage.getItem(`gdrive_connection_${analysisId}`);
      if (stored) {
        try {
          setConnection(JSON.parse(stored));
        } catch (error) {
          console.error('Failed to parse connection:', error);
        }
      }
    };

    loadConnection();

    // Listen for storage changes (when connection is updated)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === `gdrive_connection_${analysisId}`) {
        loadConnection();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom events for same-window updates
    const handleCustomUpdate = () => {
      loadConnection();
    };
    
    window.addEventListener('gdrive-connection-updated', handleCustomUpdate);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('gdrive-connection-updated', handleCustomUpdate);
    };
  }, [analysisId]);

  const updateConnection = (newConnection: DriveConnection) => {
    setConnection(newConnection);
    localStorage.setItem(`gdrive_connection_${analysisId}`, JSON.stringify(newConnection));
    // Dispatch custom event for same-window updates
    window.dispatchEvent(new Event('gdrive-connection-updated'));
  };

  return { connection, updateConnection };
}