import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect, useRef } from 'react';
import { Notification, NotificationType } from '../components/NotificationCenter';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (type: NotificationType, message: string) => void;
  markAsRead: (id: string) => void;
  clearAll: () => void;
  remove: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
}

interface NotificationProviderProps {
  children: ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const seenSystemNotificationIds = useRef<Set<string>>(new Set());

  // 📢 Fetch system notifications from server
  const fetchSystemNotifications = useCallback(async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/system-notifications`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (!response.ok) {
        console.warn(`System notifications fetch failed with status: ${response.status}`);
        return;
      }

      const data = await response.json();
      const systemNotifications = data.notifications || [];

      // Filter to only show active, non-expired notifications to users
      const now = new Date();
      const activeNotifications = systemNotifications.filter((serverNotif: any) => {
        // Must be active (not paused)
        if (!serverNotif.active) return false;
        
        // Must not be expired
        if (serverNotif.expiresAt && new Date(serverNotif.expiresAt) < now) return false;
        
        return true;
      });

      // Get IDs of currently active notifications
      const activeNotificationIds = new Set(activeNotifications.map((n: any) => n.id));

      // Remove any system notifications that are no longer active or have expired
      setNotifications(prev => 
        prev.filter(notif => {
          // Keep user-generated notifications (they don't start with system_notification_)
          if (!notif.id.startsWith('system_notification_')) return true;
          
          // Remove system notifications that are no longer active
          return activeNotificationIds.has(notif.id);
        })
      );

      // Convert server notifications to our Notification format
      // Only add notifications we haven't seen before
      activeNotifications.forEach((serverNotif: any) => {
        if (!seenSystemNotificationIds.current.has(serverNotif.id)) {
          const notification: Notification = {
            id: serverNotif.id,
            type: serverNotif.type,
            message: serverNotif.message,
            timestamp: new Date(serverNotif.createdAt),
            read: false,
          };
          
          setNotifications(prev => [notification, ...prev]);
          seenSystemNotificationIds.current.add(serverNotif.id);
        }
      });

      // Clean up seenSystemNotificationIds - remove IDs that are no longer active
      const currentSeenIds = Array.from(seenSystemNotificationIds.current);
      currentSeenIds.forEach(id => {
        if (!activeNotificationIds.has(id)) {
          seenSystemNotificationIds.current.delete(id);
        }
      });
    } catch (error) {
      // Silently handle fetch errors - don't spam console with errors if server is unavailable
      // This is expected during development or if notifications aren't set up yet
      if (error instanceof Error && error.message !== 'Failed to fetch') {
        console.error('Failed to fetch system notifications:', error);
      }
    }
  }, []);

  // Poll for system notifications every 60 seconds
  useEffect(() => {
    // Fetch immediately on mount
    fetchSystemNotifications();

    // Then poll every 60 seconds
    const interval = setInterval(fetchSystemNotifications, 60000);

    return () => clearInterval(interval);
  }, [fetchSystemNotifications]);

  const addNotification = useCallback((type: NotificationType, message: string) => {
    const notification: Notification = {
      id: `notif-${Date.now()}-${Math.random()}`,
      type,
      message,
      timestamp: new Date(),
      read: false,
    };
    setNotifications(prev => [notification, ...prev]);
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const remove = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, markAsRead, clearAll, remove }}>
      {children}
    </NotificationContext.Provider>
  );
}