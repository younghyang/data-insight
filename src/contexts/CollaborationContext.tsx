import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { getSupabaseClient } from '../utils/supabase/client';
import type { RealtimeChannel } from '@supabase/supabase-js';
import type { User } from '@supabase/supabase-js';

export interface Collaborator {
  id: string;
  name: string;
  email: string;
  photoUrl?: string;
  color: string; // Unique color for this user's cursor/presence
  lastActive: number;
  cursor?: {
    x: number;
    y: number;
    section?: string; // Which section they're in (e.g., 'notes', 'checklist', 'charts')
  };
  isTyping?: boolean;
  typingIn?: string; // Which field they're typing in
}

interface CollaborationContextType {
  collaborators: Collaborator[];
  isConnected: boolean;
  myUserId: string | null; // Add current user ID for filtering
  broadcastCursor: (x: number, y: number, section?: string) => void;
  broadcastTyping: (isTyping: boolean, fieldId?: string) => void;
  broadcastUpdate: (type: string, data: any) => void;
  onRemoteUpdate: (callback: (type: string, data: any, userId: string) => void) => void;
}

const CollaborationContext = createContext<CollaborationContextType | null>(null);

const USER_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F97316', // Orange
];

interface CollaborationProviderProps {
  children: React.ReactNode;
  analysisId: string | null;
  user: User | null;
}

export function CollaborationProvider({ children, analysisId, user }: CollaborationProviderProps) {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const updateCallbacksRef = useRef<Array<(type: string, data: any, userId: string) => void>>([]);
  const cursorTimeoutRef = useRef<NodeJS.Timeout>();
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const myColorRef = useRef<string>('');

  // Assign a consistent color to current user based on their ID
  useEffect(() => {
    if (user?.id) {
      const colorIndex = user.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % USER_COLORS.length;
      myColorRef.current = USER_COLORS[colorIndex];
    }
  }, [user?.id]);

  // Setup Supabase Realtime channel
  useEffect(() => {
    if (!analysisId || !user || analysisId === 'sample') {
      setIsConnected(false);
      setCollaborators([]);
      return;
    }

    console.log('🔄 [Collaboration] Setting up realtime channel for analysis:', analysisId);

    const supabase = getSupabaseClient();
    const channelName = `analysis:${analysisId}`;
    
    // Create channel for this analysis
    const channel = supabase.channel(channelName, {
      config: {
        broadcast: { self: true },
        presence: { key: user.id }
      }
    });

    // Track presence (who's online)
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        console.log('👥 [Collaboration] Presence sync:', state);
        
        const activeUsers: Collaborator[] = [];
        Object.keys(state).forEach((userId) => {
          const presenceData = state[userId][0] as any;
          if (presenceData) {
            activeUsers.push({
              id: userId,
              name: presenceData.name || 'Unknown',
              email: presenceData.email || '',
              photoUrl: presenceData.photoUrl,
              color: presenceData.color || '#64748B',
              lastActive: presenceData.lastActive || Date.now(),
              cursor: presenceData.cursor,
              isTyping: presenceData.isTyping,
              typingIn: presenceData.typingIn
            });
          }
        });

        setCollaborators(activeUsers);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('✅ [Collaboration] User joined:', key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('👋 [Collaboration] User left:', key, leftPresences);
      });

    // Listen for broadcast updates
    channel.on('broadcast', { event: 'update' }, ({ payload }) => {
      console.log('📡 [Collaboration] Received update:', payload);
      
      // Don't process our own updates (we already have them)
      if (payload.userId === user.id) {
        return;
      }

      // Call registered callbacks
      updateCallbacksRef.current.forEach(callback => {
        callback(payload.type, payload.data, payload.userId);
      });
    });

    // Subscribe and track presence
    channel.subscribe(async (status) => {
      console.log('🔌 [Collaboration] Channel status:', status);
      
      if (status === 'SUBSCRIBED') {
        setIsConnected(true);
        
        // Send initial presence
        const presenceData = {
          name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          email: user.email || '',
          photoUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture,
          color: myColorRef.current,
          lastActive: Date.now()
        };
        
        await channel.track(presenceData);
        console.log('✅ [Collaboration] Tracking presence:', presenceData);
      }
    });

    channelRef.current = channel;

    // Cleanup
    return () => {
      console.log('🔌 [Collaboration] Cleaning up channel');
      channel.unsubscribe();
      setIsConnected(false);
      setCollaborators([]);
    };
  }, [analysisId, user]);

  // Broadcast cursor position
  const broadcastCursor = useCallback((x: number, y: number, section?: string) => {
    if (!channelRef.current || !user) return;

    // Clear previous timeout
    if (cursorTimeoutRef.current) {
      clearTimeout(cursorTimeoutRef.current);
    }

    // Update presence with cursor position
    channelRef.current.track({
      name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
      email: user.email || '',
      photoUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture,
      color: myColorRef.current,
      lastActive: Date.now(),
      cursor: { x, y, section }
    });

    // Reset cursor after 5 seconds of inactivity
    cursorTimeoutRef.current = setTimeout(() => {
      if (channelRef.current) {
        channelRef.current.track({
          name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          email: user.email || '',
          photoUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture,
          color: myColorRef.current,
          lastActive: Date.now(),
          cursor: undefined
        });
      }
    }, 5000);
  }, [user]);

  // Broadcast typing status
  const broadcastTyping = useCallback((isTyping: boolean, fieldId?: string) => {
    if (!channelRef.current || !user) return;

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Update presence with typing status
    channelRef.current.track({
      name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
      email: user.email || '',
      photoUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture,
      color: myColorRef.current,
      lastActive: Date.now(),
      isTyping,
      typingIn: fieldId
    });

    // Auto-stop typing indicator after 2 seconds
    if (isTyping) {
      typingTimeoutRef.current = setTimeout(() => {
        if (channelRef.current) {
          channelRef.current.track({
            name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
            email: user.email || '',
            photoUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture,
            color: myColorRef.current,
            lastActive: Date.now(),
            isTyping: false
          });
        }
      }, 2000);
    }
  }, [user]);

  // Broadcast general updates (notes, checklist, events, etc.)
  const broadcastUpdate = useCallback((type: string, data: any) => {
    if (!channelRef.current || !user) return;

    console.log('📤 [Collaboration] Broadcasting update:', { type, data });

    channelRef.current.send({
      type: 'broadcast',
      event: 'update',
      payload: {
        type,
        data,
        userId: user.id,
        userName: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        timestamp: Date.now()
      }
    });
  }, [user]);

  // Register callback for remote updates
  const onRemoteUpdate = useCallback((callback: (type: string, data: any, userId: string) => void) => {
    updateCallbacksRef.current.push(callback);
    
    // Return cleanup function
    return () => {
      updateCallbacksRef.current = updateCallbacksRef.current.filter(cb => cb !== callback);
    };
  }, []);

  const value: CollaborationContextType = {
    collaborators,
    isConnected,
    myUserId: user?.id || null,
    broadcastCursor,
    broadcastTyping,
    broadcastUpdate,
    onRemoteUpdate
  };

  return (
    <CollaborationContext.Provider value={value}>
      {children}
    </CollaborationContext.Provider>
  );
}

export function useCollaboration() {
  const context = useContext(CollaborationContext);
  if (!context) {
    throw new Error('useCollaboration must be used within CollaborationProvider');
  }
  return context;
}