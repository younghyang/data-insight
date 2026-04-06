import React from 'react';
import { Checkbox } from './ui/checkbox';
import { Plus, MoreVertical, Trash2, Repeat, ChevronRight, ChevronDown } from 'lucide-react';
import { useEffect, useRef } from 'react';

export interface TaskItemData {
  id: string;
  text: string;
  completed: boolean;
  status?: 'In Progress' | 'In Review' | 'Blocked';
  frequency?: 'none' | 'daily' | 'weekly' | 'monthly' | 'quarterly';
  subtasks?: TaskItemData[];
}

interface TaskItemProps {
  item: TaskItemData;
  depth?: number;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onSetStatus?: (id: string, status: 'In Progress' | 'In Review' | 'Blocked' | undefined) => void;
  onSetFrequency?: (id: string, frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | undefined) => void;
  onAddSubtask?: (parentId: string) => void;
  showExpand?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: (id: string) => void;
  statusMenuOpen?: string | null;
  frequencyMenuOpen?: string | null;
  onStatusMenuToggle?: (id: string | null) => void;
  onFrequencyMenuToggle?: (id: string | null) => void;
  readOnly?: boolean;
}

export function TaskItem({
  item,
  depth = 0,
  onToggle,
  onDelete,
  onSetStatus,
  onSetFrequency,
  onAddSubtask,
  showExpand = false,
  isExpanded = false,
  onToggleExpand,
  statusMenuOpen,
  frequencyMenuOpen,
  onStatusMenuToggle,
  onFrequencyMenuToggle,
  readOnly = false,
}: TaskItemProps) {
  const hasSubtasks = item.subtasks && item.subtasks.length > 0;
  const isStatusMenuOpen = statusMenuOpen === item.id;
  const isFrequencyMenuOpen = frequencyMenuOpen === item.id;

  const statusMenuRef = useRef<HTMLDivElement>(null);
  const statusButtonRefs = useRef<Set<HTMLElement>>(new Set());
  const frequencyMenuRef = useRef<HTMLDivElement>(null);
  const frequencyButtonRefs = useRef<Set<HTMLElement>>(new Set());

  // Helper to add button refs
  const addStatusButtonRef = (el: HTMLButtonElement | null) => {
    if (el) {
      statusButtonRefs.current.add(el);
    }
  };

  const addFrequencyButtonRef = (el: HTMLButtonElement | null) => {
    if (el) {
      frequencyButtonRefs.current.add(el);
    }
  };

  // Handle click outside for status menu
  useEffect(() => {
    if (!isStatusMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const clickedInsideMenu = statusMenuRef.current?.contains(target);
      const clickedButton = Array.from(statusButtonRefs.current).some(btn => btn.contains(target));
      
      if (!clickedInsideMenu && !clickedButton) {
        onStatusMenuToggle?.(null);
      }
    };

    // Small delay to prevent immediate closure on open
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 100);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isStatusMenuOpen, onStatusMenuToggle]);

  // Handle click outside for frequency menu
  useEffect(() => {
    if (!isFrequencyMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const clickedInsideMenu = frequencyMenuRef.current?.contains(target);
      const clickedButton = Array.from(frequencyButtonRefs.current).some(btn => btn.contains(target));
      
      if (!clickedInsideMenu && !clickedButton) {
        onFrequencyMenuToggle?.(null);
      }
    };

    // Small delay to prevent immediate closure on open
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 100);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isFrequencyMenuOpen, onFrequencyMenuToggle]);

  return (
    <div className="relative">
      <div
        className={`flex items-center gap-3 py-2.5 hover:bg-slate-50/50 -mx-2 px-2 rounded transition-colors group ${
          depth > 0 ? 'ml-8' : ''
        }`}
      >
        {/* Expand/Collapse Button */}
        {depth === 0 && showExpand && (
          <button
            onClick={() => onToggleExpand?.(item.id)}
            className={`shrink-0 transition-opacity ${
              hasSubtasks ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            {hasSubtasks && isExpanded ? (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400" />
            )}
          </button>
        )}

        {/* Checkbox */}
        <Checkbox
          checked={item.completed}
          onCheckedChange={() => onToggle(item.id)}
          className={`${depth > 0 ? 'w-4 h-4' : 'w-5 h-5'} !aspect-square border-slate-300 data-[state=checked]:bg-[#3B82F6] data-[state=checked]:border-[#3B82F6] shrink-0 rounded-sm`}
          disabled={readOnly}
        />

        {/* Task Text */}
        <div
          className={`flex-shrink min-w-0 ${depth > 0 ? 'text-sm' : 'text-base'} leading-relaxed break-words ${
            item.completed ? 'line-through text-slate-400' : 'text-slate-900'
          }`}
        >
          {item.text}
        </div>

        {/* Action buttons container */}
        <div className="flex items-center gap-2 shrink-0 ml-3">
          {/* Frequency Badge (if present) - clickable to open menu */}
          {!item.completed && item.frequency && item.frequency !== 'none' && (
            <button
              ref={addFrequencyButtonRef}
              onClick={() => onFrequencyMenuToggle?.(isFrequencyMenuOpen ? null : item.id)}
              className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded shrink-0 hover:bg-blue-100 transition-colors flex items-center gap-1"
              title="Recurring task"
              disabled={readOnly}
            >
              <Repeat className="h-3 w-3" />
              {item.frequency.charAt(0).toUpperCase() + item.frequency.slice(1)}
            </button>
          )}

          {/* Frequency Set Button (if not set) - always visible */}
          {!item.completed && (!item.frequency || item.frequency === 'none') && !readOnly && (
            <button
              ref={addFrequencyButtonRef}
              onClick={() => onFrequencyMenuToggle?.(isFrequencyMenuOpen ? null : item.id)}
              className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
              title="Set frequency"
            >
              <Repeat className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Status Tag (if present) - clickable to open menu */}
          {!item.completed && (
            <>
              {item.status && item.status !== 'To Do' ? (
                <button
                  ref={addStatusButtonRef}
                  onClick={() => onStatusMenuToggle?.(isStatusMenuOpen ? null : item.id)}
                  className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded shrink-0 hover:bg-slate-200 transition-colors"
                  disabled={readOnly}
                >
                  {item.status}
                </button>
              ) : (
                !readOnly && (
                  <button
                    ref={addStatusButtonRef}
                    onClick={() => onStatusMenuToggle?.(isStatusMenuOpen ? null : item.id)}
                    className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
                    title="Set status"
                  >
                    <MoreVertical className="h-3.5 w-3.5" />
                  </button>
                )
              )}
            </>
          )}

          {/* Add Subtask Button - always visible */}
          {depth === 0 && !item.completed && !readOnly && onAddSubtask && (
            <button
              onClick={() => onAddSubtask(item.id)}
              className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
              title="Add subtask"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Delete Button - always visible */}
          {!readOnly && (
            <button
              onClick={() => onDelete(item.id)}
              className="text-slate-400 hover:text-red-500 transition-colors shrink-0"
              title="Delete task"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Status Dropdown Menu */}
      {isStatusMenuOpen && !item.completed && !readOnly && onSetStatus && (
        <div
          ref={statusMenuRef}
          className="absolute right-2 top-full mt-1 z-50 bg-white border border-slate-200 rounded-md shadow-lg py-1 min-w-[140px] status-menu-container"
        >
          <button
            onClick={() => onSetStatus(item.id, 'In Progress')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            In Progress
          </button>
          <button
            onClick={() => onSetStatus(item.id, 'In Review')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            In Review
          </button>
          <button
            onClick={() => onSetStatus(item.id, 'Blocked')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Blocked
          </button>
          {item.status && (
            <>
              <div className="border-t border-slate-200 my-1" />
              <button
                onClick={() => onSetStatus(item.id, undefined)}
                className="w-full text-left px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-50 transition-colors"
              >
                Clear status
              </button>
            </>
          )}
        </div>
      )}

      {/* Frequency Dropdown Menu */}
      {isFrequencyMenuOpen && !item.completed && !readOnly && onSetFrequency && (
        <div
          ref={frequencyMenuRef}
          className="absolute right-2 top-full mt-1 z-50 bg-white border border-slate-200 rounded-md shadow-lg py-1 min-w-[140px] frequency-menu-container"
        >
          <button
            onClick={() => onSetFrequency(item.id, 'daily')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Daily
          </button>
          <button
            onClick={() => onSetFrequency(item.id, 'weekly')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Weekly
          </button>
          <button
            onClick={() => onSetFrequency(item.id, 'monthly')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Monthly
          </button>
          <button
            onClick={() => onSetFrequency(item.id, 'quarterly')}
            className="w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Quarterly
          </button>
          {item.frequency && (
            <>
              <div className="border-t border-slate-200 my-1" />
              <button
                onClick={() => onSetFrequency(item.id, undefined)}
                className="w-full text-left px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-50 transition-colors"
              >
                Clear frequency
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}