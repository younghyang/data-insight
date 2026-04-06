// Action bar for insight cards - dismiss, save, helpful

import React from 'react';
import { ThumbsUp, ThumbsDown, Bookmark, X } from 'lucide-react';
import { InsightState } from './types';

interface InsightCardActionsProps {
  insightId: string;
  state: InsightState;
  onDismiss: () => void;
  onSave: () => void;
  onHelpful: (value: boolean) => void;
  compact?: boolean;
}

export function InsightCardActions({
  insightId,
  state,
  onDismiss,
  onSave,
  onHelpful,
  compact = false
}: InsightCardActionsProps) {
  
  const buttonSize = compact ? 'h-7 w-7' : 'h-8 w-8';
  const iconSize = compact ? 'h-3.5 w-3.5' : 'h-4 w-4';
  
  return (
    <div className="flex items-center gap-1">
      {/* Helpful */}
      <button
        type="button"
        onClick={() => onHelpful(true)}
        className={`
          ${buttonSize} rounded-md flex items-center justify-center
          transition-all hover:bg-slate-100
          ${state.helpful === true ? 'bg-emerald-50 text-emerald-600' : 'text-slate-400 hover:text-slate-600'}
        `}
        title="Mark as helpful"
        aria-label="Mark insight as helpful"
      >
        <ThumbsUp className={iconSize} />
      </button>
      
      {/* Not helpful */}
      <button
        type="button"
        onClick={() => onHelpful(false)}
        className={`
          ${buttonSize} rounded-md flex items-center justify-center
          transition-all hover:bg-slate-100
          ${state.helpful === false ? 'bg-rose-50 text-rose-600' : 'text-slate-400 hover:text-slate-600'}
        `}
        title="Not helpful"
        aria-label="Mark insight as not helpful"
      >
        <ThumbsDown className={iconSize} />
      </button>
      
      {/* Save */}
      <button
        type="button"
        onClick={onSave}
        className={`
          ${buttonSize} rounded-md flex items-center justify-center
          transition-all hover:bg-slate-100
          ${state.saved ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:text-slate-600'}
        `}
        title={state.saved ? 'Saved' : 'Save insight'}
        aria-label={state.saved ? 'Unsave insight' : 'Save insight'}
      >
        <Bookmark className={`${iconSize} ${state.saved ? 'fill-current' : ''}`} />
      </button>
      
      {/* Dismiss */}
      <button
        type="button"
        onClick={onDismiss}
        className={`
          ${buttonSize} rounded-md flex items-center justify-center
          text-slate-400 hover:text-rose-600 hover:bg-rose-50
          transition-all
        `}
        title="Dismiss insight"
        aria-label="Dismiss insight"
      >
        <X className={iconSize} />
      </button>
    </div>
  );
}
