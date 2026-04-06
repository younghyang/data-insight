import React, { useState } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { ChevronDown } from 'lucide-react';
import { Participant } from './ParticipantsSection';

interface ParticipantAvatarsProps {
  participants: Participant[];
}

export function ParticipantAvatars({ participants }: ParticipantAvatarsProps) {
  const [showDropdown, setShowDropdown] = useState(false);

  if (participants.length === 0) {
    return null;
  }

  const displayParticipants = participants.slice(0, 3);
  const hasMore = participants.length > 3;

  return (
    <div className="relative flex items-center gap-2">
      {/* Overlapping Avatars */}
      <div className="flex items-center">
        {displayParticipants.map((participant, index) => (
          <div 
            key={participant.id} 
            className="relative" 
            style={{ marginLeft: index > 0 ? '-8px' : '0' }}
          >
            <Avatar className="h-8 w-8 border-2 border-white shadow-sm">
              {participant.photoUrl ? (
                <AvatarImage src={participant.photoUrl} alt={participant.name} />
              ) : null}
              <AvatarFallback className="bg-[#3B82F6] text-white text-xs font-medium">
                {participant.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
              </AvatarFallback>
            </Avatar>
          </div>
        ))}
        {hasMore && (
          <div 
            className="relative h-8 w-8 rounded-full bg-slate-200 border-2 border-white shadow-sm flex items-center justify-center text-xs font-medium text-slate-600"
            style={{ marginLeft: '-8px' }}
          >
            +{participants.length - 3}
          </div>
        )}
      </div>

      {/* Participants Label with Dropdown */}
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 transition-colors"
      >
        <span>Participants:</span>
        <ChevronDown className="h-4 w-4" />
      </button>

      {/* Dropdown Menu */}
      {showDropdown && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setShowDropdown(false)}
          />
          <div className="absolute top-full right-0 mt-2 w-64 bg-white border border-slate-200 rounded-lg shadow-lg z-50 py-2">
            <div className="px-3 py-2 text-xs font-medium text-slate-500 border-b border-slate-100">
              {participants.length} Participant{participants.length !== 1 ? 's' : ''}
            </div>
            <div className="max-h-64 overflow-y-auto">
              {participants.map((participant) => (
                <div 
                  key={participant.id} 
                  className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50 transition-colors"
                >
                  <Avatar className="h-8 w-8 border border-slate-200">
                    {participant.photoUrl ? (
                      <AvatarImage src={participant.photoUrl} alt={participant.name} />
                    ) : null}
                    <AvatarFallback className="bg-[#3B82F6] text-white text-xs font-medium">
                      {participant.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {participant.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {participant.email}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
