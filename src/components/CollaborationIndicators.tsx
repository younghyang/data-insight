import React, { useState, useEffect } from 'react';
import { useCollaboration } from '../contexts/CollaborationContext';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Plus, X, Mail, Copy, Check, UserPlus } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Button } from './ui/button';

interface RemoteCursorProps {
  collaborator: {
    id: string;
    name: string;
    color: string;
    cursor?: {
      x: number;
      y: number;
      section?: string;
    };
  };
  currentSection?: string;
}

function RemoteCursor({ collaborator, currentSection }: RemoteCursorProps) {
  // Only show cursor if it's in the current section
  if (!collaborator.cursor || (currentSection && collaborator.cursor.section !== currentSection)) {
    return null;
  }

  const firstName = collaborator.name.split(' ')[0];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.2 }}
      style={{
        position: 'fixed',
        left: collaborator.cursor.x,
        top: collaborator.cursor.y,
        pointerEvents: 'none',
        zIndex: 9999,
        transform: 'translate(-2px, -2px)'
      }}
    >
      {/* Cursor SVG */}
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}
      >
        <path
          d="M5.65376 12.3673H5.46026L5.31717 12.4976L0.500002 16.8829L0.500002 1.19841L11.7841 12.3673H5.65376Z"
          fill={collaborator.color}
          stroke="white"
          strokeWidth="1"
        />
      </svg>
      
      {/* Name label */}
      <div
        style={{
          position: 'absolute',
          left: '20px',
          top: '0px',
          backgroundColor: collaborator.color,
          color: 'white',
          padding: '4px 8px',
          borderRadius: '4px',
          fontSize: '12px',
          fontWeight: 500,
          whiteSpace: 'nowrap',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
        }}
      >
        {firstName}
      </div>
    </motion.div>
  );
}

interface ActiveCollaboratorsProps {
  section?: string; // Optional: filter by section
  className?: string;
  onInviteClick?: () => void; // Callback for invite button
}

export function ActiveCollaborators({ section, className = '', onInviteClick }: ActiveCollaboratorsProps) {
  const { collaborators, isConnected } = useCollaboration();
  const [isExpanded, setIsExpanded] = useState(false);

  // Filter out inactive users (no activity in last 30 seconds)
  const activeCollaborators = collaborators.filter(
    c => Date.now() - c.lastActive < 30000
  );

  if (!isConnected || activeCollaborators.length === 0) {
    return null;
  }

  return (
    <div className={`relative ${className}`}>
      {/* Compact view - Avatar stack with + button overlay */}
      <div className="flex items-center gap-1">
        <div 
          className="flex items-center px-2 py-2 bg-white border border-slate-200 rounded-lg shadow-sm cursor-pointer hover:shadow-md transition-all relative"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex -space-x-2">
            {activeCollaborators.slice(0, 3).map((collaborator, index) => {
              return (
                <div
                  key={collaborator.id}
                  className="relative w-7 h-7 rounded-full border-2 border-white overflow-hidden bg-slate-100 flex items-center justify-center"
                  style={{ borderColor: 'white' }}
                  title={collaborator.name}
                >
                  {collaborator.photoUrl ? (
                    <img 
                      src={collaborator.photoUrl} 
                      alt={collaborator.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div 
                      className="w-full h-full flex items-center justify-center"
                      style={{ backgroundColor: collaborator.color }}
                    >
                      <span className="text-xs font-semibold text-white">
                        {collaborator.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  
                  {/* Active indicator */}
                  <div 
                    className="absolute bottom-0 right-0 w-2 h-2 rounded-full border border-white z-10"
                    style={{ backgroundColor: collaborator.color }}
                  />
                </div>
              );
            })}
            
            {activeCollaborators.length > 3 && (
              <div className="relative w-7 h-7 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center">
                <span className="text-xs font-semibold text-slate-600">
                  +{activeCollaborators.length - 3}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expanded view - Full list */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full mt-2 right-0 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden min-w-[240px] z-50"
          >
            <div className="p-3 border-b border-slate-100 bg-slate-50">
              <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                Active Now
              </h4>
            </div>
            
            <div className="max-h-64 overflow-y-auto">
              {activeCollaborators.map((collaborator) => (
                <div
                  key={collaborator.id}
                  className="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 transition-colors"
                >
                  {/* Avatar */}
                  <div className="relative w-8 h-8 rounded-full overflow-hidden bg-slate-100 flex-shrink-0">
                    {collaborator.photoUrl ? (
                      <img 
                        src={collaborator.photoUrl} 
                        alt={collaborator.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div 
                        className="w-full h-full flex items-center justify-center"
                        style={{ backgroundColor: collaborator.color }}
                      >
                        <span className="text-sm font-semibold text-white">
                          {collaborator.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    
                    {/* Active pulse */}
                    <div 
                      className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white"
                      style={{ backgroundColor: collaborator.color }}
                    >
                      <div 
                        className="absolute inset-0 rounded-full animate-ping"
                        style={{ backgroundColor: collaborator.color, opacity: 0.75 }}
                      />
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {collaborator.name}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      {collaborator.isTyping ? (
                        <>
                          <span className="inline-flex gap-0.5">
                            <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                          </span>
                          <span>typing...</span>
                        </>
                      ) : collaborator.cursor?.section ? (
                        <span className="capitalize">Viewing {collaborator.cursor.section}</span>
                      ) : (
                        <span>Active</span>
                      )}
                    </div>
                  </div>

                  {/* Color indicator */}
                  <div 
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: collaborator.color }}
                  />
                </div>
              ))}
            </div>
            
            {/* Invite Members Button */}
            {onInviteClick && (
              <div className="border-t border-slate-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsExpanded(false);
                    onInviteClick();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-3 hover:bg-slate-50 transition-colors text-[#3B82F6] hover:text-[#2563EB]"
                >
                  <div className="w-8 h-8 rounded-full bg-[#3B82F6] hover:bg-[#2563EB] flex items-center justify-center transition-colors">
                    <UserPlus className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-medium">Invite members</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface CollaborativeCursorsProps {
  section?: string;
}

export function CollaborativeCursors({ section }: CollaborativeCursorsProps) {
  const { collaborators, myUserId } = useCollaboration();

  return (
    <AnimatePresence>
      {collaborators
        .filter(c => 
          c.id !== myUserId && // Don't show own cursor - use myUserId from context
          c.cursor && 
          Date.now() - c.lastActive < 10000 // Show cursors for last 10 seconds
        )
        .map(collaborator => (
          <RemoteCursor
            key={collaborator.id}
            collaborator={collaborator}
            currentSection={section}
          />
        ))}
    </AnimatePresence>
  );
}

interface TypingIndicatorProps {
  fieldId: string;
  className?: string;
}

export function TypingIndicator({ fieldId, className = '' }: TypingIndicatorProps) {
  const { collaborators } = useCollaboration();

  const typingUsers = collaborators.filter(
    c => c.isTyping && c.typingIn === fieldId && Date.now() - c.lastActive < 3000
  );

  if (typingUsers.length === 0) {
    return null;
  }

  const names = typingUsers.map(u => u.name.split(' ')[0]).join(', ');

  return (
    <motion.div
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      className={`flex items-center gap-2 text-xs text-slate-500 ${className}`}
    >
      <div className="flex gap-0.5">
        <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <span>
        {names} {typingUsers.length === 1 ? 'is' : 'are'} typing...
      </span>
    </motion.div>
  );
}