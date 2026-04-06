import React, { useState, useEffect, useRef } from 'react';
import { Send, Trash2, Lock, Bell, AlertCircle, Info, CheckCircle, XCircle, MoreVertical, RefreshCw, Settings, Search, Filter, Calendar, Zap, Paperclip, Smile, ChevronLeft, ChevronRight, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, Eye, X, Pause, Clock, Play } from 'lucide-react';
import { Button } from './ui/button';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { NotificationFilter } from './NotificationFilter';
import { toast } from 'react-toastify';

interface SystemNotification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  createdAt: string;
  expiresAt: string | null;
  priority: 'high' | 'normal' | 'low';
  active: boolean;
}

export function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Form state
  const [type, setType] = useState<'success' | 'error' | 'info' | 'warning'>('info');
  const [message, setMessage] = useState('');
  const [expiryDays, setExpiryDays] = useState<number>(7);
  const [priority, setPriority] = useState<'high' | 'normal' | 'low'>('normal');
  const [sendError, setSendError] = useState('');
  const [sendSuccess, setSendSuccess] = useState('');
  
  // Rich text editor state
  const [fontSize, setFontSize] = useState('14');
  const [fontFamily, setFontFamily] = useState('Inter');
  const editorRef = useRef<HTMLDivElement>(null);
  
  // Preview modal state
  const [showPreview, setShowPreview] = useState(false);
  const [previewNotification, setPreviewNotification] = useState<SystemNotification | null>(null);
  
  // Dropdown menu state
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; right: number } | null>(null);
  
  // Filter state
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string[]>([]);
  const [filterType, setFilterType] = useState<string[]>([]);
  const [filterPriority, setFilterPriority] = useState<string[]>([]);
  const [filterCreatedDateFrom, setFilterCreatedDateFrom] = useState('');
  const [filterCreatedDateTo, setFilterCreatedDateTo] = useState('');
  const [filterExpiryDateFrom, setFilterExpiryDateFrom] = useState('');
  const [filterExpiryDateTo, setFilterExpiryDateTo] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const filterButtonRef = useRef<HTMLButtonElement>(null);

  const handleDropdownToggle = (notificationId: string, event: React.MouseEvent<HTMLButtonElement>) => {
    if (openDropdownId === notificationId) {
      setOpenDropdownId(null);
      setDropdownPosition(null);
    } else {
      const buttonRect = event.currentTarget.getBoundingClientRect();
      setDropdownPosition({
        top: buttonRect.bottom + window.scrollY + 4,
        right: window.innerWidth - buttonRect.right + window.scrollX
      });
      setOpenDropdownId(notificationId);
    }
  };

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/system-notifications`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (!response.ok) {
        console.error(`Failed to load notifications: ${response.status} ${response.statusText}`);
        toast.error(`Failed to load notifications: ${response.statusText}`);
        return;
      }

      const data = await response.json();
      setNotifications(data.notifications || []);
    } catch (error) {
      console.error('Failed to load notifications:', error);
      toast.error('Failed to load notifications. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadNotifications();
    }
  }, [isAuthenticated]);

  const handleLogin = () => {
    if (password) {
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Password is required');
    }
  };

  // Rich text formatting functions
  const applyFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleEditorInput = () => {
    if (editorRef.current) {
      setMessage(editorRef.current.innerHTML);
    }
  };

  const handlePreviewClick = () => {
    const content = editorRef.current?.innerHTML || message;
    if (!content.trim() || content === '<br>') {
      setSendError('Message is required');
      return;
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryDays);

    setPreviewNotification({
      id: 'preview',
      type,
      message: content,
      createdAt: new Date().toISOString(),
      expiresAt: expiresAt.toISOString(),
      priority,
      active: true
    });
    setShowPreview(true);
  };

  const handleConfirmSend = async () => {
    const content = editorRef.current?.innerHTML || message;
    
    setSendError('');
    setSendSuccess('');
    setLoading(true);

    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + expiryDays);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/admin/system-notification`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            adminPassword: password,
            type,
            message: content,
            expiresAt: expiresAt.toISOString(),
            priority
          })
        }
      );

      if (response.ok) {
        setSendSuccess('Notification sent successfully!');
        setMessage('');
        if (editorRef.current) {
          editorRef.current.innerHTML = '';
        }
        setShowPreview(false);
        await loadNotifications();
        setTimeout(() => setSendSuccess(''), 3000);
      } else {
        const error = await response.json();
        setSendError(error.error || 'Failed to send notification');
        
        if (response.status === 401) {
          setIsAuthenticated(false);
          setAuthError('Invalid password. Please log in again.');
        }
      }
    } catch (error) {
      setSendError('Network error. Please try again.');
      console.error('Send notification error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNotification = async (notificationId: string) => {
    if (!confirm('Are you sure you want to delete this notification?')) {
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/admin/system-notification/${notificationId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            adminPassword: password
          })
        }
      );

      if (response.ok) {
        await loadNotifications();
      } else {
        alert('Failed to delete notification');
      }
    } catch (error) {
      alert('Network error. Please try again.');
      console.error('Delete notification error:', error);
    }
  };

  const handlePauseNotification = async (notificationId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/admin/system-notification/${notificationId}/pause`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            adminPassword: password
          })
        }
      );

      if (response.ok) {
        await loadNotifications();
        setOpenDropdownId(null);
      } else {
        alert('Failed to pause notification');
      }
    } catch (error) {
      alert('Network error. Please try again.');
      console.error('Pause notification error:', error);
    }
  };

  const handleExpireNotification = async (notificationId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/admin/system-notification/${notificationId}/expire`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            adminPassword: password
          })
        }
      );

      if (response.ok) {
        await loadNotifications();
        setOpenDropdownId(null);
      } else {
        alert('Failed to expire notification');
      }
    } catch (error) {
      alert('Network error. Please try again.');
      console.error('Expire notification error:', error);
    }
  };

  const handleActivateNotification = async (notificationId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/admin/system-notification/${notificationId}/activate`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            adminPassword: password
          })
        }
      );

      if (response.ok) {
        await loadNotifications();
        setOpenDropdownId(null);
      } else {
        alert('Failed to activate notification');
      }
    } catch (error) {
      alert('Network error. Please try again.');
      console.error('Activate notification error:', error);
    }
  };

  // Filter toggle functions
  const toggleFilterStatus = (status: string) => {
    setFilterStatus(prev =>
      prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
    );
  };

  const toggleFilterType = (t: string) => {
    setFilterType(prev =>
      prev.includes(t) ? prev.filter(ty => ty !== t) : [...prev, t]
    );
  };

  const toggleFilterPriority = (p: string) => {
    setFilterPriority(prev =>
      prev.includes(p) ? prev.filter(pr => pr !== p) : [...prev, p]
    );
  };

  const clearAllFilters = () => {
    setFilterStatus([]);
    setFilterType([]);
    setFilterPriority([]);
    setFilterCreatedDateFrom('');
    setFilterCreatedDateTo('');
    setFilterExpiryDateFrom('');
    setFilterExpiryDateTo('');
    setSearchQuery('');
  };

  const getTypeConfig = (notifType: string) => {
    switch (notifType) {
      case 'success':
        return {
          icon: <CheckCircle className="h-4 w-4" />,
          label: 'Success',
          color: 'text-green-600',
          bgColor: 'bg-green-500/10',
          borderColor: 'border-green-500/50',
          activeBg: 'bg-green-500',
          activeBorder: 'border-green-500',
          activeText: 'text-white',
          inactiveBg: 'bg-green-100',
          inactiveBorder: 'border-green-200',
          inactiveText: 'text-green-700'
        };
      case 'error':
        return {
          icon: <XCircle className="h-4 w-4" />,
          label: 'Error',
          color: 'text-red-600',
          bgColor: 'bg-red-500/10',
          borderColor: 'border-red-500/50',
          activeBg: 'bg-red-500',
          activeBorder: 'border-red-500',
          activeText: 'text-white',
          inactiveBg: 'bg-red-100',
          inactiveBorder: 'border-red-200',
          inactiveText: 'text-red-700'
        };
      case 'warning':
        return {
          icon: <AlertCircle className="h-4 w-4" />,
          label: 'Warning',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-500/10',
          borderColor: 'border-yellow-500/50',
          activeBg: 'bg-yellow-500',
          activeBorder: 'border-yellow-500',
          activeText: 'text-white',
          inactiveBg: 'bg-yellow-100',
          inactiveBorder: 'border-yellow-200',
          inactiveText: 'text-yellow-700'
        };
      case 'info':
      default:
        return {
          icon: <Info className="h-4 w-4" />,
          label: 'Info',
          color: 'text-blue-600',
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-blue-500/50',
          activeBg: 'bg-blue-500',
          activeBorder: 'border-blue-500',
          activeText: 'text-white',
          inactiveBg: 'bg-blue-100',
          inactiveBorder: 'border-blue-200',
          inactiveText: 'text-blue-700'
        };
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full border border-slate-200">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-cyan-500 rounded-full p-4">
              <Lock className="h-8 w-8 text-white" />
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-center mb-2 text-slate-900">
            DataInsight Admin
          </h1>
          <p className="text-center text-slate-600 mb-6">
            System Notification Center
          </p>

          {authError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {authError}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Admin Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 placeholder-slate-400"
                placeholder="Enter admin password"
              />
            </div>

            <Button
              onClick={handleLogin}
              className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-medium py-6"
            >
              <Lock className="h-4 w-4 mr-2" />
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const activeNotifications = notifications; // Show ALL notifications in admin panel
  
  // Calculate count of truly active notifications (not paused, not expired)
  const activeCount = notifications.filter(notif => {
    const isExpired = notif.expiresAt && new Date(notif.expiresAt) < new Date();
    return notif.active && !isExpired;
  }).length;

  // Apply filters to notifications
  const filteredNotifications = activeNotifications.filter(notif => {
    const isExpired = notif.expiresAt && new Date(notif.expiresAt) < new Date();
    const notifStatus = isExpired ? 'expired' : !notif.active ? 'paused' : 'active';
    
    // Strip HTML for search
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = notif.message;
    const plainText = (tempDiv.textContent || tempDiv.innerText || '').toLowerCase();
    
    // Apply status filter
    if (filterStatus.length > 0 && !filterStatus.includes(notifStatus)) {
      return false;
    }
    
    // Apply type filter
    if (filterType.length > 0 && !filterType.includes(notif.type)) {
      return false;
    }
    
    // Apply priority filter
    if (filterPriority.length > 0 && !filterPriority.includes(notif.priority)) {
      return false;
    }
    
    // Apply created date filter
    if (filterCreatedDateFrom && new Date(notif.createdAt) < new Date(filterCreatedDateFrom)) {
      return false;
    }
    if (filterCreatedDateTo && new Date(notif.createdAt) > new Date(filterCreatedDateTo)) {
      return false;
    }
    
    // Apply expiry date filter
    if (filterExpiryDateFrom && new Date(notif.expiresAt || '9999-12-31') < new Date(filterExpiryDateFrom)) {
      return false;
    }
    if (filterExpiryDateTo && new Date(notif.expiresAt || '9999-12-31') > new Date(filterExpiryDateTo)) {
      return false;
    }
    
    // Apply search query
    if (searchQuery && !plainText.includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-cyan-500 rounded-full p-3">
              <Bell className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">
                System Notification Center
              </h1>
              <p className="text-slate-600 text-sm mt-0.5">
                Broadcast updates to all DataInsight users instantly
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
              <Settings className="h-5 w-5 text-slate-600" />
            </button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsAuthenticated(false);
                setPassword('');
              }}
              className="bg-white border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              Sign out
            </Button>
          </div>
        </div>

        {/* Create Notification Card */}
        <div className="bg-white rounded-xl p-6 mb-6 border border-slate-200 shadow-sm">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Create Notification</h2>
              <p className="text-slate-600 text-sm mt-0.5">Send a message to all users across the platform</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handlePreviewClick}
                disabled={loading}
                variant="outline"
                className="bg-white border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              <Button
                onClick={handlePreviewClick}
                disabled={loading}
                className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <Send className="h-4 w-4" />
                Send
              </Button>
            </div>
          </div>

          {sendSuccess && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              {sendSuccess}
            </div>
          )}

          {sendError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {sendError}
            </div>
          )}

          <div className="grid grid-cols-12 gap-4 mb-4">
            {/* Type */}
            <div className="col-span-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Type</label>
              <div className="grid grid-cols-4 gap-2">
                {(['info', 'success', 'warning', 'error'] as const).map((t) => {
                  const config = getTypeConfig(t);
                  return (
                    <button
                      key={t}
                      onClick={() => setType(t)}
                      className={`px-3 py-2.5 rounded-lg border transition-all flex items-center justify-center gap-2 text-sm font-medium ${
                        type === t
                          ? `${config.activeBg} ${config.activeBorder} ${config.activeText}`
                          : `${config.inactiveBg} ${config.inactiveBorder} ${config.inactiveText}`
                      }`}
                    >
                      {config.icon}
                      <span className="hidden xl:inline">{config.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Priority */}
            <div className="col-span-3">
              <label className="block text-sm font-medium text-slate-700 mb-2">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'high' | 'normal' | 'low')}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 appearance-none cursor-pointer"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
              </select>
            </div>

            {/* Expires In */}
            <div className="col-span-3">
              <label className="block text-sm font-medium text-slate-700 mb-2">Expires in</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <select
                  value={expiryDays}
                  onChange={(e) => setExpiryDays(parseInt(e.target.value))}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 appearance-none cursor-pointer"
                >
                  <option value={1}>1 day</option>
                  <option value={3}>3 days</option>
                  <option value={7}>7 days</option>
                  <option value={14}>14 days</option>
                  <option value={30}>30 days</option>
                </select>
              </div>
            </div>
          </div>

          {/* Message Editor */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Message</label>
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-500">
                  Example: Scheduled maintenance on March 15, 2026 at 2:00 PM EST
                </span>
                <button className="text-cyan-600 hover:text-cyan-700 text-sm flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  Quick templates
                </button>
              </div>
              
              {/* Formatting Toolbar */}
              <div className="bg-slate-50 border border-slate-300 rounded-t-lg p-2 flex items-center gap-2 flex-wrap">
                {/* Font Family */}
                <select
                  value={fontFamily}
                  onChange={(e) => {
                    setFontFamily(e.target.value);
                    applyFormat('fontName', e.target.value);
                  }}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-slate-900 text-sm cursor-pointer hover:bg-slate-50"
                >
                  <option value="Inter">Inter</option>
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Courier New">Courier New</option>
                  <option value="Verdana">Verdana</option>
                </select>

                {/* Font Size */}
                <select
                  value={fontSize}
                  onChange={(e) => {
                    setFontSize(e.target.value);
                    applyFormat('fontSize', e.target.value);
                  }}
                  className="px-2 py-1 bg-white border border-slate-300 rounded text-slate-900 text-sm cursor-pointer hover:bg-slate-50"
                >
                  <option value="1">Small</option>
                  <option value="3">Normal</option>
                  <option value="5">Large</option>
                  <option value="7">Extra Large</option>
                </select>

                <div className="w-px h-6 bg-slate-300"></div>

                {/* Text Formatting */}
                <button
                  onClick={() => applyFormat('bold')}
                  className="p-1.5 hover:bg-slate-200 rounded transition-colors text-slate-600 hover:text-slate-900"
                  title="Bold"
                >
                  <Bold className="h-4 w-4" />
                </button>
                <button
                  onClick={() => applyFormat('italic')}
                  className="p-1.5 hover:bg-slate-200 rounded transition-colors text-slate-600 hover:text-slate-900"
                  title="Italic"
                >
                  <Italic className="h-4 w-4" />
                </button>
                <button
                  onClick={() => applyFormat('underline')}
                  className="p-1.5 hover:bg-slate-200 rounded transition-colors text-slate-600 hover:text-slate-900"
                  title="Underline"
                >
                  <Underline className="h-4 w-4" />
                </button>

                <div className="w-px h-6 bg-slate-300"></div>

                {/* Alignment */}
                <button
                  onClick={() => applyFormat('justifyLeft')}
                  className="p-1.5 hover:bg-slate-200 rounded transition-colors text-slate-600 hover:text-slate-900"
                  title="Align Left"
                >
                  <AlignLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => applyFormat('justifyCenter')}
                  className="p-1.5 hover:bg-slate-200 rounded transition-colors text-slate-600 hover:text-slate-900"
                  title="Align Center"
                >
                  <AlignCenter className="h-4 w-4" />
                </button>
                <button
                  onClick={() => applyFormat('justifyRight')}
                  className="p-1.5 hover:bg-slate-200 rounded transition-colors text-slate-600 hover:text-slate-900"
                  title="Align Right"
                >
                  <AlignRight className="h-4 w-4" />
                </button>

                <div className="w-px h-6 bg-slate-300"></div>

                {/* Lists */}
                <button
                  onClick={() => applyFormat('insertUnorderedList')}
                  className="p-1.5 hover:bg-slate-200 rounded transition-colors text-slate-600 hover:text-slate-900"
                  title="Bullet List"
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  onClick={() => applyFormat('insertOrderedList')}
                  className="p-1.5 hover:bg-slate-200 rounded transition-colors text-slate-600 hover:text-slate-900"
                  title="Numbered List"
                >
                  <ListOrdered className="h-4 w-4" />
                </button>
              </div>

              {/* Rich Text Editor */}
              <div
                ref={editorRef}
                contentEditable
                onInput={handleEditorInput}
                className="w-full px-4 py-3 bg-white border border-slate-300 border-t-0 rounded-b-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-y text-slate-900 min-h-[180px] overflow-y-auto"
                style={{ fontFamily: fontFamily }}
                suppressContentEditableWarning
              />
              
              <div className="flex items-center justify-end gap-2">
                <button className="p-1.5 hover:bg-slate-200 rounded transition-colors">
                  <Paperclip className="h-4 w-4 text-slate-600" />
                </button>
                <button className="p-1.5 hover:bg-slate-200 rounded transition-colors">
                  <Smile className="h-4 w-4 text-slate-600" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Active Notifications */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-900">Notification Center</h2>
                <span className="bg-cyan-100 text-cyan-700 text-xs font-semibold px-2 py-0.5 rounded">
                  {activeCount}
                </span>
              </div>
              <p className="text-slate-600 text-sm mt-0.5">Manage all system notifications</p>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notifications..."
                  className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 text-sm w-64"
                />
              </div>
              <div className="relative">
                <Button
                  ref={filterButtonRef}
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  className="bg-white border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900 flex items-center gap-1.5"
                >
                  <Filter className="h-4 w-4" />
                  Filter
                  {(filterStatus.length + filterType.length + filterPriority.length > 0) && (
                    <span className="ml-1 bg-cyan-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {filterStatus.length + filterType.length + filterPriority.length}
                    </span>
                  )}
                </Button>
                {showFilterDropdown && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowFilterDropdown(false)}
                    />
                    <NotificationFilter
                      filterStatus={filterStatus}
                      filterType={filterType}
                      filterPriority={filterPriority}
                      filterCreatedDateFrom={filterCreatedDateFrom}
                      filterCreatedDateTo={filterCreatedDateTo}
                      filterExpiryDateFrom={filterExpiryDateFrom}
                      filterExpiryDateTo={filterExpiryDateTo}
                      toggleFilterStatus={toggleFilterStatus}
                      toggleFilterType={toggleFilterType}
                      toggleFilterPriority={toggleFilterPriority}
                      setFilterCreatedDateFrom={setFilterCreatedDateFrom}
                      setFilterCreatedDateTo={setFilterCreatedDateTo}
                      setFilterExpiryDateFrom={setFilterExpiryDateFrom}
                      setFilterExpiryDateTo={setFilterExpiryDateTo}
                      clearAllFilters={clearAllFilters}
                      onClose={() => setShowFilterDropdown(false)}
                    />
                  </>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={loadNotifications}
                disabled={loading}
                className="bg-white border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900 flex items-center gap-1.5"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto overflow-visible">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left text-xs font-medium text-slate-600 uppercase tracking-wider pb-3 pl-2">Message</th>
                  <th className="text-left text-xs font-medium text-slate-600 uppercase tracking-wider pb-3">Priority</th>
                  <th className="text-left text-xs font-medium text-slate-600 uppercase tracking-wider pb-3">Created</th>
                  <th className="text-left text-xs font-medium text-slate-600 uppercase tracking-wider pb-3">Expires</th>
                  <th className="text-left text-xs font-medium text-slate-600 uppercase tracking-wider pb-3">Status</th>
                  <th className="text-left text-xs font-medium text-slate-600 uppercase tracking-wider pb-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredNotifications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                      <Bell className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                      <p>No active notifications</p>
                    </td>
                  </tr>
                ) : (
                  filteredNotifications.map((notif) => {
                    const config = getTypeConfig(notif.type);
                    const isExpired = notif.expiresAt && new Date(notif.expiresAt) < new Date();
                    
                    // Strip HTML for preview
                    const tempDiv = document.createElement('div');
                    tempDiv.innerHTML = notif.message;
                    const plainText = tempDiv.textContent || tempDiv.innerText || '';
                    
                    return (
                      <tr key={notif.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-4 pl-2">
                          <div className="flex items-start gap-3">
                            <div className={`mt-0.5 ${config.color}`}>
                              {config.icon}
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-slate-900 line-clamp-2">{plainText}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className={`text-sm ${
                            notif.priority === 'high' ? 'text-red-600 font-medium' :
                            notif.priority === 'low' ? 'text-slate-500' :
                            'text-slate-700'
                          }`}>
                            {notif.priority.charAt(0).toUpperCase() + notif.priority.slice(1)}
                          </span>
                        </td>
                        <td className="py-4 text-sm text-slate-600">
                          {formatDate(notif.createdAt)}
                        </td>
                        <td className="py-4 text-sm text-slate-600">
                          {notif.expiresAt ? formatDate(notif.expiresAt) : 'Never'}
                        </td>
                        <td className="py-4">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                            isExpired
                              ? 'bg-slate-100 text-slate-600'
                              : !notif.active
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {isExpired ? 'Expired' : !notif.active ? 'Paused' : 'Active'}
                          </span>
                        </td>
                        <td className="py-4">
                          <div className="relative">
                            <button
                              onClick={(e) => handleDropdownToggle(notif.id, e)}
                              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                              <MoreVertical className="h-4 w-4 text-slate-600" />
                            </button>
                            
                            {/* Dropdown Menu */}
                            {openDropdownId === notif.id && dropdownPosition && (
                              <>
                                {/* Backdrop to close dropdown */}
                                <div 
                                  className="fixed inset-0 z-[9998]" 
                                  onClick={() => {
                                    setOpenDropdownId(null);
                                    setDropdownPosition(null);
                                  }}
                                />
                                
                                {/* Dropdown */}
                                <div 
                                  className="fixed w-48 bg-white rounded-lg shadow-xl border border-slate-200 py-1 z-[9999]"
                                  style={{ top: `${dropdownPosition.top}px`, right: `${dropdownPosition.right}px` }}
                                >
                                  {!notif.active && (
                                    <button
                                      onClick={() => handleActivateNotification(notif.id)}
                                      className="w-full px-4 py-2 text-left text-sm text-green-600 hover:bg-green-50 flex items-center gap-2 transition-colors"
                                    >
                                      <Play className="h-4 w-4" />
                                      <span>Activate</span>
                                    </button>
                                  )}
                                  {notif.active && (
                                    <button
                                      onClick={() => handlePauseNotification(notif.id)}
                                      className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
                                    >
                                      <Pause className="h-4 w-4 text-slate-500" />
                                      <span>Pause</span>
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleExpireNotification(notif.id)}
                                    className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
                                  >
                                    <Clock className="h-4 w-4 text-slate-500" />
                                    <span>Expire Now</span>
                                  </button>
                                  <div className="border-t border-slate-200 my-1"></div>
                                  <button
                                    onClick={() => {
                                      setOpenDropdownId(null);
                                      handleDeleteNotification(notif.id);
                                    }}
                                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Info className="h-3 w-3" />
              All changes are saved automatically
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span>Rows per page:</span>
                <select className="bg-slate-50 border border-slate-300 rounded px-2 py-1 text-slate-900">
                  <option>10</option>
                  <option>25</option>
                  <option>50</option>
                </select>
              </div>
              <div className="text-sm text-slate-600">
                1-{activeNotifications.length} of {activeNotifications.length}
              </div>
              <div className="flex items-center gap-1">
                <button className="p-1.5 hover:bg-slate-100 rounded transition-colors disabled:opacity-50" disabled>
                  <ChevronLeft className="h-4 w-4 text-slate-600" />
                </button>
                <button className="p-1.5 hover:bg-slate-100 rounded transition-colors disabled:opacity-50" disabled>
                  <ChevronRight className="h-4 w-4 text-slate-600" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && previewNotification && (
        <NotificationPreviewModal
          notification={previewNotification}
          onClose={() => setShowPreview(false)}
          onConfirm={handleConfirmSend}
          loading={loading}
        />
      )}
    </div>
  );
}

// Notification Preview Modal Component
function NotificationPreviewModal({ 
  notification, 
  onClose, 
  onConfirm,
  loading 
}: { 
  notification: SystemNotification;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
}) {
  const getTypeConfig = (notifType: string) => {
    switch (notifType) {
      case 'success':
        return {
          icon: <CheckCircle className="h-5 w-5" />,
          color: 'text-green-400',
          bgColor: 'bg-green-500/10',
          borderColor: 'border-green-500/30'
        };
      case 'error':
        return {
          icon: <XCircle className="h-5 w-5" />,
          color: 'text-red-400',
          bgColor: 'bg-red-500/10',
          borderColor: 'border-red-500/30'
        };
      case 'warning':
        return {
          icon: <AlertCircle className="h-5 w-5" />,
          color: 'text-yellow-400',
          bgColor: 'bg-yellow-500/10',
          borderColor: 'border-yellow-500/30'
        };
      case 'info':
      default:
        return {
          icon: <Info className="h-5 w-5" />,
          color: 'text-blue-400',
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-blue-500/30'
        };
    }
  };

  const config = getTypeConfig(notification.type);
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Eye className="h-5 w-5 text-cyan-600" />
            <h3 className="text-lg font-semibold text-slate-900">Preview Notification</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-slate-600" />
          </button>
        </div>

        {/* Preview Content */}
        <div className="p-6">
          <p className="text-sm text-slate-600 mb-4">
            This is how users will see your notification:
          </p>

          {/* Notification Card Preview */}
          <div className={`${config.bgColor} ${config.borderColor} border rounded-lg p-5 mb-6`}>
            <div className="flex items-start gap-4">
              <div className={config.color}>
                {config.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div 
                  className="text-slate-900 prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: notification.message }}
                  style={{
                    fontSize: '14px',
                    lineHeight: '1.6'
                  }}
                />
                <p className="text-xs text-slate-500 mt-3">
                  {formatDateTime(notification.createdAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Notification Details */}
          <div className="bg-slate-50 rounded-lg p-4 space-y-2 mb-6 border border-slate-200">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Type:</span>
              <span className={`font-medium ${config.color}`}>
                {notification.type.charAt(0).toUpperCase() + notification.type.slice(1)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Priority:</span>
              <span className={`font-medium ${
                notification.priority === 'high' ? 'text-red-600' :
                notification.priority === 'low' ? 'text-slate-500' :
                'text-slate-900'
              }`}>
                {notification.priority.charAt(0).toUpperCase() + notification.priority.slice(1)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Expires:</span>
              <span className="text-slate-900">
                {notification.expiresAt ? formatDateTime(notification.expiresAt) : 'Never'}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 bg-white border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              disabled={loading}
              className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}