import React from 'react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Users } from 'lucide-react';

export interface Participant {
  id: string;
  name: string;
  email: string;
  photoUrl?: string;
}

interface ParticipantsSectionProps {
  participants: Participant[];
}

export function ParticipantsSection({ participants }: ParticipantsSectionProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex items-center gap-1.5 text-slate-600">
        <Users className="h-4 w-4" />
        <span className="text-xs font-medium">Participants</span>
      </div>
      <div className="flex flex-wrap gap-3">
        {participants.length > 0 ? (
          participants.map((participant) => (
            <div key={participant.id} className="flex flex-col items-center gap-1.5">
              <Avatar className="h-8 w-8 border-2 border-white shadow-sm">
                {participant.photoUrl ? (
                  <AvatarImage src={participant.photoUrl} alt={participant.name} />
                ) : null}
                <AvatarFallback className="bg-[#3B82F6] text-white text-xs font-medium">
                  {participant.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-slate-600 max-w-[60px] truncate text-center">
                {participant.name.split(' ')[0]}
              </span>
            </div>
          ))
        ) : (
          <span className="text-xs text-slate-400 italic">No participants yet</span>
        )}
      </div>
    </div>
  );
}